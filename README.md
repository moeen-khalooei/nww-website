# NWW Intelligence

Digital reporting and operational monitoring for rural drinking-water safety in Iran.

**[Project website and interactive demonstration](https://moeen-khalooei.github.io/nww-website/)** · [Public metrics and evidence notes](PUBLIC_METRICS.md)

## Why this project exists

Routine water quality monitoring is particularly challenging when small water supplies serve many geographically dispersed communities. Field staff already collect important observations, but bringing those reports together, identifying gaps and following up consistently can require substantial manual work.

NWW Intelligence was developed within the Office of Water and Wastewater Health Surveillance of Iran's National Water and Wastewater Engineering Company (NWWEC) to address this problem. It supports existing reporting practices rather than requiring operators to adopt a separate field application.

## How it works

Water operators submit routine reports through authorised groups on the Bale messaging platform. The operational software extracts candidate residual chlorine readings and reported locations, identifies incomplete or ambiguous entries for review, and provides structured information for local supervisors, utilities and national teams.

The system supports daily follow-up, weekly reporting, comparison of reporting continuity and recognition of potential joint checks with health-sector colleagues. Independent public health surveillance and laboratory testing remain essential.

## Documented operating scale

| Indicator | Recorded value | Period |
| --- | ---: | --- |
| Reporting groups | 501 | 12–18 December 2026 |
| Reporting water and wastewater companies | 36 | 12–18 December 2026 |
| Group memberships (non-unique, including administrators) | 10,380 | 12–18 December 2026 |
| Extracted numerical chlorine entries | 39,709 | 12–18 December 2026 |
| Stored human-generated messages | 1,098,852 | 11 June–21 December 2026 |

These are dated internal operational records. Group memberships are not unique personnel counts, extracted readings are not independently validated tests, and reporting activity does not establish water quality compliance or health impact. See [PUBLIC_METRICS.md](PUBLIC_METRICS.md) and the evidence notes on the project website for definitions and limitations.

## About this repository

This repository contains the public website in English, Persian and Arabic. The Kurdistan dashboard in [Persian](https://moeen-khalooei.github.io/nww-website/fa/#demo), [Arabic](https://moeen-khalooei.github.io/nww-website/ar/#demo) and [English](https://moeen-khalooei.github.io/nww-website/en/#demo) displays the public reporting summary for ten districts and a separate closed-week comparison. The [metrics notes](PUBLIC_METRICS.md) describe the sources, publication times and definitions. The guided reporting walkthrough uses an illustrative example.

The operational software and confidential field records are not published as part of this repository. No international endorsement is implied.

## International collaboration and open-source plans

Our aim is to make the experience gained in Iran useful to other countries, particularly where rural water supplies have limited technical and financial resources. We welcome discussions with water utilities, public health institutions, researchers and international WASH partners about adapting and evaluating the approach in other settings.

Subject to institutional authorisation, agreement with relevant partners and intellectual property and data protection requirements, we intend to prepare eligible software components for open-source release, with deployment documentation and practical training resources. The aim is to allow local teams to adapt the software to their own languages, communication channels, reporting rules and institutional arrangements.

Priorities include independent evaluation of extraction accuracy, configurable communication adapters, localisation, privacy and security review, and documented pilot deployments. These are development objectives, not claims of completed international deployments.

## Running the public website locally

The website uses static HTML and JavaScript. From the repository root, run:

```bash
python3 -m http.server 8000
```

Open <http://localhost:8000/>. No production credentials or operational database are required.

## Licence and contact

Public visibility of this repository does not constitute an open-source licence. Any future release of operational software or other reusable resources will require an explicit licence and the necessary approvals.

For technical questions or collaboration proposals, please use the [repository issues](https://github.com/moeen-khalooei/nww-website/issues) or contact Moein Khalooei through the [GitHub profile](https://github.com/moeen-khalooei). Please do not post personal identifiers, operational credentials or confidential water quality records in public issues.
