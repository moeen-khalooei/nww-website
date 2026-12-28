"""Mirror only the validated, public aggregate feed; never publish private fields."""
import datetime as dt
import json
import math
import os
import pathlib
import tempfile
import urllib.request
from zoneinfo import ZoneInfo

ROOT = pathlib.Path(__file__).resolve().parents[1]
LATEST = ROOT / "assets/data/live-metrics-fallback.json"
HISTORY = ROOT / "assets/data/metrics-history"
ENDPOINT = "https://nww-public-metrics.khalooei-nww.workers.dev/v1/metrics"
TEHRAN = ZoneInfo("Asia/Tehran")
DISTRICTS = {"بانه","بیجار","دهگلان","دیواندره","سروآباد","سقز","سنندج","قروه","مریوان","کامیاران"}
MEASURES = ("groups","comparable","expected_person_days","overall_person_days","overall")
WINDOW = MEASURES + ("start","end","elapsed","method","provisional")
METHODS = {"cached_verified_census","latest_active_roster"}

def require(ok, message):
    if not ok:
        raise ValueError(message)

def count(x):
    return type(x) is int and 0 <= x <= 9007199254740991

def date(x):
    require(isinstance(x,str), "invalid date")
    d = dt.date.fromisoformat(x)
    require(d.isoformat() == x, "invalid calendar date")
    return d

def stamp(x):
    require(isinstance(x,str) and x.endswith("Z"), "invalid UTC timestamp")
    return dt.datetime.fromisoformat(x[:-1] + "+00:00")

def pick(x, keys):
    return {k:x[k] for k in keys}

def measures(x):
    g,c,e,o,r = (x[k] for k in MEASURES)
    require(all(count(n) for n in (g,c,e,o)) and c<=g and o<=e, "invalid totals")
    if e==0:
        require(c==0 and r is None, "invalid empty rate")
    else:
        require(c>0 and type(r) in (float,int) and math.isfinite(r)
                and abs(r-100*o/e)<=0.00501, "rate mismatch")

def window(x, published):
    measures(x)
    a,b = date(x["start"]),date(x["end"])
    n=x["elapsed"]
    require(type(n) is int and 1<=n<=7 and a.weekday()==5 and
            (b-a).days==n-1 and b<=published, "invalid reporting window")
    require(x["method"] in METHODS and x["provisional"] is True, "unknown method")
    return pick(x, WINDOW)

def validate(x, now=None):
    now=now or dt.datetime.now(dt.timezone.utc)
    require(type(x["version"]) is int and x["version"]==1, "unsupported version")
    t=stamp(x["updated"])
    require(t<=now+dt.timedelta(minutes=1), "future publication")
    published=t.astimezone(TEHRAN).date()
    m,r=x["messages"],x["report"]
    require(count(m["count"]) and date(m["start"])<=date(m["end"])<=published,"invalid messages")
    require(count(r["groups"]) and count(r["companies"]) and r["companies"]<=r["groups"] and
            (date(r["end"])-date(r["start"])).days==6 and date(r["end"])<=published,"invalid weekly report")
    # Require both national and regional data so a partial response never erases a full mirror.
    c=window(x["current"],published)
    k=x["regions"]["kurdistan"]
    region=window(k,published)
    require(k["groups"]==10 and count(k["messages"]) and all(k[f]==c[f] for f in WINDOW[5:]),"regional window mismatch")
    rows=k["districts"]
    require(isinstance(rows,list) and len(rows)==10 and {d["name"] for d in rows}==DISTRICTS,"district names mismatch")
    for d in rows:
        measures(d)
        require(d["groups"]==1 and (d["messages"] is None or count(d["messages"])),"invalid district")
    for f in MEASURES[:4]+("messages",):
        require(k[f]==sum(d[f] or 0 for d in rows),"regional sum mismatch")
    region["messages"]=k["messages"]
    region["districts"]=[pick(d,MEASURES+("name","messages")) for d in rows]
    return {"version":1,"updated":x["updated"],"messages":pick(m,("count","start","end")),
            "report":pick(r,("start","end","groups","companies")),
            "current":c,"regions":{"kurdistan":region}}

def atomic_write(path, data):
    path.parent.mkdir(parents=True,exist_ok=True)
    fd,tmp=tempfile.mkstemp(dir=path.parent,prefix=".metrics-")
    try:
        with os.fdopen(fd,"w",encoding="utf-8") as f:
            json.dump(data,f,ensure_ascii=False,indent=2,allow_nan=False)
            f.write("\n")
        os.replace(tmp,path)
    finally:
        if os.path.exists(tmp): os.unlink(tmp)

def main():
    request=urllib.request.Request(ENDPOINT,headers={"Accept":"application/json","Cache-Control":"no-cache","User-Agent":"NWW-public-mirror/1"})
    with urllib.request.urlopen(request,timeout=30) as response:
        require(response.geturl()==ENDPOINT,"unexpected redirect")
        raw=response.read(65537)
        require(len(raw)<=65536,"oversize feed")
    data=validate(json.loads(raw))
    old=json.loads(LATEST.read_text(encoding="utf-8"))
    t=stamp(data["updated"])
    if t<=stamp(old["updated"]):
        print("No newer publication; existing mirror preserved.")
        return
    if dt.datetime.now(dt.timezone.utc)-t>dt.timedelta(minutes=60):
        raise ValueError("Upstream publication is older than one hour; preserving mirror")
    # A dated immutable public snapshot per successful refresh; no duplicate timestamps.
    name=t.strftime("%Y%m%dT%H%M%S%fZ")+".json"
    archived=HISTORY/t.strftime("%Y-%m-%d")/name
    if archived.exists():
        require(json.loads(archived.read_text(encoding="utf-8"))==data,"archive timestamp conflict")
    else:
        atomic_write(archived,data)
    atomic_write(LATEST,data)
    print("Mirrored",data["updated"],"messages",data["messages"]["count"])

if __name__=="__main__":
    main()
