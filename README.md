# JMeter Performance Testing

Three self-directed projects built with Apache JMeter 5.6.3, all against public practice targets.

| Project | What it shows |
|---|---|
| [01-rest-api-load-test](01-rest-api-load-test/) | Baseline, load, stress and spike runs (1 to 50 users) against a public REST API. Percentile analysis and a traced 9.6 s outlier. |
| [02-blazedemo-booking-flow](02-blazedemo-booking-flow/) | A recorded four-step booking flow (1 to 100 users): Transaction Controllers, think-time timers, timeouts, a response assertion, non-GUI mode and an HTML dashboard report. |
| [03-rest-api-crud](03-rest-api-crud/) | A full CRUD flow (GET, POST, PUT, PATCH, DELETE) against a public REST API with 3 users: CSV Data Set Config for test data, a Response Assertion on every request, JSON Extractor and ForEach Controllers to pass the created ID to later requests. |

Each folder has its own README with the test plan, load profiles, results tables, findings, limitations and steps to reproduce.

Skills used: JMeter test plans, thread groups and ramp-up, HTTP samplers, assertions, timers, listeners, CSV parameterization, JSON extraction and correlation, percentile and throughput analysis, command line execution, HTML dashboard reports.

Targets are shared public sites, so results reflect those services and my own network. Load was kept modest on purpose.
