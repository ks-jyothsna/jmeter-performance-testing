# API Performance Testing with Apache JMeter

A set of load tests against a public REST API, built with Apache JMeter 5.6.3. I ran five load profiles from 1 to 50 virtual users and compared response times, error rate and throughput.

## Target

| Item | Value |
|---|---|
| API | JSONPlaceholder (free public practice API) |
| Request | `GET https://jsonplaceholder.typicode.com/posts` |
| Response | JSON list of 100 sample posts, about 28 KB |
| Tool | Apache JMeter 5.6.3, GUI mode |
| Run date | 2026-12-08 |

The API is shared and public, so I kept the load at or below 50 users and stopped if errors appeared.

## Test plan

One Thread Group (`Test1`) with one HTTP Request sampler and four listeners: View Results Tree, Summary Report, Aggregate Report and View Results in Table. The plan is in [`test-plan/api_load_test.jmx`](test-plan/api_load_test.jmx). It is saved with the 50 user settings; change Threads, Ramp-up and Loop Count to reproduce the other runs.

## Load profiles

| # | Profile | Users | Ramp-up (s) | Loops | Samples | Purpose |
|---|---|---|---|---|---|---|
| 1 | Baseline | 1 | 1 | 5 | 5 | Response time with no load, the reference point |
| 2 | Load | 10 | 10 | 5 | 50 | Normal expected traffic |
| 3 | Stress 1 | 25 | 25 | 5 | 125 | Higher load with a gradual build-up |
| 4 | Spike | 30 | 2 | 3 | 90 | A sudden burst of users |
| 5 | Stress 2 | 50 | 5 | 5 | 250 | Highest load, fast build-up |

## Results

All times are in milliseconds. Every run had 0% errors and every response was HTTP 200.

| Profile | Users | Samples | Average | Median | 90% | 95% | 99% | Min | Max | Std. Dev. | Error % | Throughput |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 Baseline | 1 | 5 | 93 | 86 | 123 | 125 | 125 | 66 | 125 | 25.99 | 0.00% | 10.6/s |
| 2 Load | 10 | 50 | 244 | 120 | 371 | 1190 | 1833 | 49 | 1833 | 350.61 | 0.00% | 4.6/s |
| 3 Stress 1 | 25 | 125 | 184 | 124 | 316 | 516 | 1152 | 48 | 1198 | 213.61 | 0.00% | 5.1/s |
| 4 Spike | 30 | 90 | 166 | 115 | 174 | 398 | 1143 | 49 | 1425 | 251.25 | 0.00% | 29.2/s |
| 5 Stress 2 | 50 | 250 | 161 | 116 | 161 | 292 | 1081 | 44 | 9632 | 613.69 | 0.00% | 17.8/s |

The same table is in [`results/results_summary.csv`](results/results_summary.csv). Screenshots of each run's settings, Summary Report and Aggregate Report are in [`results/screenshots/`](results/screenshots/). The raw results file for the 50 user run is [`results/run5_stress_50users_raw.jtl`](results/run5_stress_50users_raw.jtl).

## Findings

1. **No errors and no clear degradation up to 50 users.** The median stayed between 86 and 124 ms in every run, and the 90% line was 123 to 371 ms. No breaking point was reached at this load.
2. **A small number of slow requests appeared in every multi-user run.** The 99% line was 1.1 to 1.8 s in each of them. They did not grow with the number of users.
3. **Throughput in runs 2 and 3 was set by the ramp-up, not by the server.** With the ramp-up equal to the number of users, only one new user started per second, so concurrency stayed low. Throughput only shows real capacity in the runs with a short ramp-up (runs 4 and 5).
4. **The spike run handled about 29 requests per second** with a median of 115 ms and a 90% line of 174 ms.

### The 9.6 second outlier (run 5)

The raw file for the 50 user run shows 4 requests slower than 1 second out of 250:

| Elapsed (ms) | Latency (ms) | Connect (ms) | What it suggests |
|---|---|---|---|
| 9632 | 9630 | 35 | Connection was fast, the server took about 9.6 s to start replying |
| 1169 | 1165 | 1118 | Slow connection setup |
| 1081 | 1078 | 1031 | Slow connection setup |
| 1058 | 1056 | 1029 | Slow connection setup |

Run 5 throughput was 17.8/s over a 14.06 s test. Without the single 9.6 s request the test would have finished in about 6.6 s, which is roughly 37 requests per second. One slow request lowered the throughput figure by half. I did not investigate the cause further. It could be the shared public server or my network, and I only have the raw file for run 5.

## Limitations

- The target is a free shared API, so the numbers reflect that service and my home internet connection, not a production system.
- The maximum load was 50 users. I did not find a breaking point.
- Tests ran in JMeter GUI mode, which uses more resources than command line mode. For larger tests, command line mode is the better choice.
- Runs 1 to 4 have screenshots only. The raw results file was overwritten by each later run, so only run 5 has raw data.
- With 5 samples, the baseline percentiles are not meaningful. They equal the maximum.
- No assertions were added, so a request counts as a pass when the HTTP status is 200, without checking the response body.

## How to reproduce

1. Install Java and Apache JMeter 5.6.3.
2. Open `test-plan/api_load_test.jmx` in JMeter.
3. Click `Test1` and set Threads, Ramp-up and Loop Count for the run you want (see the load profiles table).
4. Click Clear All, then Start. Read the Summary Report and Aggregate Report.
5. To save results, type a file path ending in `.jtl` in the Filename box of one listener.

## Folder structure

```
01-rest-api-load-test/
  README.md
  test-plan/
    api_load_test.jmx
  results/
    results_summary.csv
    run5_stress_50users_raw.jtl
    screenshots/
```

## What I would add next

- A Response Assertion to check the response body, not only the status code.
- Several endpoints in one scenario (for example GET a list, GET one item, POST a new item).
- An HTML dashboard report generated from the raw results with `jmeter -g results.jtl -o report`.
- Running in command line mode for the higher load runs.
