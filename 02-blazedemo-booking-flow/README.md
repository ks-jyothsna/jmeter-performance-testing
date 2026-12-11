# Load Testing a Multi-Step Booking Flow with Apache JMeter

A load test of a four-step web booking flow on BlazeDemo (a public demo flight booking site), built with Apache JMeter 5.6.3. I recorded the flow with the BlazeMeter Chrome extension, turned it into a realistic test plan, ran four load profiles in GUI mode, then re-ran the normal load profile in non-GUI (command line) mode and generated an HTML dashboard report.

## Target and flow

| Item | Value |
|---|---|
| Site | BlazeDemo (public demo site made for practice) |
| Tool | Apache JMeter 5.6.3 on Windows |
| Recording | BlazeMeter Chrome extension, exported as `.jmx` |
| Run date | 2026-12-08 |

The flow is one user journey, split into four Transaction Controllers so each step gets its own timing:

| Step | What the user does | Requests inside |
|---|---|---|
| Open Website | Opens the home page | `GET /` plus embedded CSS and JS files |
| Choose Cities | Picks Boston to New York and searches | `POST /reserve.php` |
| Choose Specific flight | Picks one flight | `POST /purchase.php` |
| Make Payment | Fills the form and buys | `POST /confirmation.php` |

The site is shared and public, so I kept the load at or below 100 virtual users.

## What I changed after recording

The recording gives a working but unrealistic plan. I added:

- **Transaction Controllers** with "Generate parent sample" ticked, so each step is reported as one row instead of one row per file.
- **Uniform Random Timers** to imitate people reading the page. Constant delay offset and random delay maximum, in ms: Open Website 0 / 0, Choose Cities 1000 / 2000, Choose Specific flight 1000 / 3000, Make Payment 2000 / 4000.
- **HTTP Request Defaults** with a 5 s connect timeout and a 30 s response timeout, so a hung request fails instead of blocking a user forever.
- **Response Assertion** on `confirmation.php`: the response text must contain `Thank you for your purchase today!`. A 200 status alone does not prove the purchase worked.
- **HTTP Cookie Manager and Cache Manager** so each virtual user behaves like a browser.

The plan is [`test-plan/blazedemo_booking_flow.jmx`](test-plan/blazedemo_booking_flow.jmx). Screenshots of these settings are in [`results/screenshots/test-plan-setup/`](results/screenshots/test-plan-setup/). The credit card number in the form is a dummy value (`0000000000000000`).

## Load profiles (GUI mode)

| # | Profile | Users | Ramp-up (s) | Loops | Samples per step | Peak users | Purpose |
|---|---|---|---|---|---|---|---|
| 1 | Baseline | 1 | 1 | 3 | 3 | 1 | Best-case reference |
| 2 | Load | 20 | 20 | 2 | 40 | 20 | Normal expected traffic |
| 3 | Stress | 50 | 50 | 1 | 50 | 14 | Higher load |
| 4 | Spike | 100 | 10 | 1 | 100 | 93 | Sudden burst of users |

"Peak users" is how many were active at the same moment, taken from the raw results. In the stress run the 50 second ramp-up started one user per second and each finished quickly, so real concurrency was only 14.

## Results (GUI mode)

All times in milliseconds. Every run had 0% errors and every assertion passed.

**1 Baseline (1 user, 3 samples per step)**

| Step | Average | Median | 90% | 95% | 99% | Min | Max | Std. Dev. |
|---|---|---|---|---|---|---|---|---|
| Open Website | 1271 | 512 | 3079 | 3079 | 3079 | 222 | 3079 | 1283.92 |
| Choose Cities | 253 | 248 | 267 | 267 | 267 | 244 | 267 | 10.03 |
| Choose Specific flight | 260 | 234 | 313 | 313 | 313 | 233 | 313 | 37.48 |
| Make Payment | 235 | 223 | 267 | 267 | 267 | 215 | 267 | 22.86 |

**2 Load (20 users, 40 samples per step, 40.3 s)**

| Step | Average | Median | 90% | 95% | 99% | Min | Max | Std. Dev. |
|---|---|---|---|---|---|---|---|---|
| Open Website | 444 | 370 | 590 | 856 | 2089 | 237 | 2089 | 333.73 |
| Choose Cities | 299 | 227 | 362 | 772 | 1586 | 185 | 1586 | 242.38 |
| Choose Specific flight | 252 | 225 | 333 | 464 | 509 | 190 | 509 | 74.10 |
| Make Payment | 291 | 230 | 399 | 452 | 1404 | 191 | 1404 | 194.19 |

**3 Stress (50 users, 50 samples per step)**

| Step | Average | Median | 90% | 95% | 99% | Min | Max | Std. Dev. |
|---|---|---|---|---|---|---|---|---|
| Open Website | 973 | 483 | 2372 | 3018 | 5363 | 373 | 5363 | 1028.31 |
| Choose Cities | 409 | 269 | 538 | 668 | 4019 | 186 | 4019 | 536.42 |
| Choose Specific flight | 338 | 235 | 643 | 732 | 1400 | 186 | 1400 | 241.41 |
| Make Payment | 315 | 236 | 506 | 725 | 1387 | 200 | 1387 | 207.22 |

**4 Spike (100 users in 10 s, 100 samples per step, 21.9 s)**

| Step | Average | Median | 90% | 95% | 99% | Min | Max | Std. Dev. |
|---|---|---|---|---|---|---|---|---|
| Open Website | 710 | 591 | 1355 | 1433 | 1811 | 340 | 2112 | 368.20 |
| Choose Cities | 359 | 248 | 572 | 782 | 1366 | 185 | 1380 | 228.58 |
| Choose Specific flight | 387 | 263 | 701 | 832 | 1347 | 179 | 1375 | 261.64 |
| Make Payment | 362 | 251 | 696 | 783 | 1041 | 191 | 1377 | 213.52 |

The same numbers, plus the command line run, are in [`results/results_summary.csv`](results/results_summary.csv). Screenshots of each run's settings, Summary Report and Aggregate Report are in [`results/screenshots/gui-runs/`](results/screenshots/gui-runs/). Raw results files are in [`results/raw/`](results/raw/).

## Command line (non-GUI) run

GUI mode is for building and debugging. It uses CPU and memory that can distort timings, so I re-ran the 20 user load profile from the command line and generated the HTML dashboard from it:

```
jmeter -n -t blazedemo_booking_flow.jmx -l results.jtl -e -o report
```

The folder for `-o` must already exist or JMeter stops with "folder does not exist and parent folder is not writable". To rebuild a report from an existing results file: `jmeter -g results.jtl -o report`.

| Step | Samples | Average | Median | 90% | 95% | 99% | Max | Errors |
|---|---|---|---|---|---|---|---|---|
| Open Website | 40 | 553 | 458 | 836 | 1628 | 1762 | 1762 | 0.00% |
| Choose Cities | 40 | 338 | 238 | 641 | 679 | 755 | 755 | 0.00% |
| Choose Specific flight | 40 | 359 | 248 | 698 | 838 | 1352 | 1352 | 0.00% |
| Make Payment | 40 | 332 | 238 | 510 | 812 | 1363 | 1363 | 0.00% |

The run took 37.1 s with up to 19 users active. The full dashboard is in [`results/cli-report/`](results/cli-report/) (open `index.html` in a browser). Screenshots are in [`results/screenshots/cli-run/`](results/screenshots/cli-run/).

Two things in this run that are easy to misread:

- **The console printed `summary = 0 in 00:00:00`.** With Generate parent sample ticked, JMeter's console summariser ignores the Transaction Controller rows by default. The results file is complete (1280 rows, 160 step samples, 0 failures). Running with `-Jsummariser.ignore_transaction_controller_sample_result=false` shows the real counts on the console.
- **The dashboard "Total" row (1120 samples, average 163 ms) is not the user experience.** It counts every embedded file request as well as the four steps, so it is dominated by small fast files. I read the four step rows instead, and used a filter and 1 second granularity when generating the report so the charts show only those four steps.

## Findings

1. **No errors up to 100 virtual users.** Every request returned a pass and every purchase passed the confirmation assertion in all four profiles.
2. **The three form steps stayed steady.** Median for Choose Cities, Choose Specific flight and Make Payment was 223 to 269 ms in every run, including the spike.
3. **Open Website was the slowest step in every run** (median 370 to 591 ms in the multi-user runs, p95 up to 3 s). It is the only step that loads the page plus its embedded files (bootstrap CSS and JS, and jQuery from a third-party host), so more things can be slow.
4. **Slow samples came from embedded files, not the page itself.** In the baseline, the 3079 ms Open Website sample had a page HTML time of about 310 ms (connect 0 ms); the bootstrap files took about 2.5 to 2.8 s and jQuery about 1.2 s. In the stress run the slow samples were 7 to 14 s into the test and had connect times of 3 to 5 s on embedded files, which points at connection setup rather than the booking logic.
5. **The spike held up.** 100 users arriving in 10 s (up to 93 at once) gave 0% errors, a median of 248 to 591 ms per step and a 99% line of 1.0 to 1.8 s.
6. **Command line and GUI runs of the same profile looked alike** (Open Website median 458 ms against 370 ms, form steps 238 to 248 ms against 225 to 230 ms). These are single runs on a shared public site, so I do not read the small differences as GUI overhead.

## An attempt at 1000 users

I also tried 1000 users with a 100 s ramp-up, using the original long recorded timers and no timeouts. It ended with 999 samples for Open Website, 1 request hung with no response, and I stopped the test by hand. The mid-run view showed about 0.70% errors on Open Website. That run is not comparable to the others (different timers, no timeouts), so it is not in the tables. It led me to add the connect and response timeouts. Screenshots are in `results/screenshots/gui-runs/` with the `extreme_1000users` prefix.

## Limitations

- BlazeDemo is a shared public demo site, so numbers reflect that site and my home internet connection, not a production system.
- Each profile was run once. I did not repeat runs to measure run-to-run variation.
- Baseline percentiles are meaningless: 3 samples means 90%, 95% and 99% equal the maximum.
- The stress and spike profiles ran only 1 loop per user, so the 50 and 100 sample sizes are modest for 95% and 99% lines.
- Server-side metrics (CPU, memory) were not available, so I can say where time was spent (connect, latency) but not why the server was slow.
- The command line run keeps the 20 user profile only. Stress and spike were run in GUI mode.
- No data parameterization: every user books the same flight with the same form values.

## How to reproduce

1. Install Java and Apache JMeter 5.6.3.
2. Open `test-plan/blazedemo_booking_flow.jmx`.
3. Click the Thread Group and set Threads, Ramp-up and Loop Count from the profiles table (it is saved at 20 / 20 / 2).
4. For GUI runs, set a `.jtl` file name in a listener, click Clear All, then Start.
5. For the command line run, create an empty output folder first, then use the command above.

## Folder structure

```
02-blazedemo-booking-flow/
  README.md
  test-plan/
    blazedemo_booking_flow.jmx
  results/
    results_summary.csv
    raw/                  results files (.jtl) for each run
    cli-report/           HTML dashboard from the command line run
    screenshots/
      test-plan-setup/    timers, assertion, defaults, tree
      gui-runs/           settings, Summary and Aggregate Report per run
      cli-run/            dashboard screenshots
```
