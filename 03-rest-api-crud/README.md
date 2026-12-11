# CRUD API Testing with Apache JMeter

A JMeter test plan that runs a full create, read, update and delete (CRUD) flow against a public REST API. Test data comes from a CSV file, and the ID of the new object is extracted from the response and passed to the update and delete requests.

## Target

| Item | Value |
|---|---|
| API | restful-api.dev (free public practice API) |
| Base URL | `https://api.restful-api.dev` (set once as the `base_url` variable) |
| Tool | Apache JMeter 5.6.3, GUI mode |
| Run date | 2026-12-10 |

## Test plan

One Thread Group with 3 users, a 3 second ramp-up and 1 loop. Each user runs six requests in order:

| # | Request | Method | Path | What it does |
|---|---|---|---|---|
| 1 | List of all Objects | GET | `/objects` | Reads every object |
| 2 | Single Object | GET | `/objects/7` | Reads one object |
| 3 | Add Object | POST | `/objects` | Creates a new object from CSV data |
| 4 | Update Object | PUT | `/objects/{id}` | Replaces the whole object |
| 5 | Partially Update object | PATCH | `/objects/{id}` | Changes only some fields |
| 6 | Delete Object | DELETE | `/objects/{id}` | Deletes the object |

The plan is [`test-plan/crud_api_test.jmx`](test-plan/crud_api_test.jmx).

### Parameterization: CSV Data Set Config

The POST body is filled from [`test-plan/objects.csv`](test-plan/objects.csv):

```
name,year,price,CPU model,Hard disk size
Apple Macbook,2020,2000,M1,512
Samsung Galaxy,2022,1800,intel 5,1024
Macbook Air,2026,2200,M4 Pro,512
```

Each column becomes a variable (`${name}`, `${year}` and so on) used in the request body. The first line is skipped as a header, and the file is shared by all users, so each of the 3 users takes the next row and creates a different object.

### Correlation: JSON Extractor and ForEach Controller

The POST response contains the ID the server gave the new object. A **JSON Extractor** on the POST request saves it with the path `$.id` into the variable `ObjectID` (match number `-1`, so every match is kept as `ObjectID_1`, `ObjectID_2` and so on).

The PUT, PATCH and DELETE requests each sit inside a **ForEach Controller** that loops over the saved IDs, so each request uses the ID of the object that was just created instead of a hard-coded one.

### Headers

An HTTP Header Manager sends `Content-Type: application/json`, `Accept: application/json` and an `x-api-key` header. The key is not stored in this repo: pass your own key when running, for example `jmeter -Japi_key=<your key> ...`, or replace `YOUR_API_KEY` in the Header Manager.

### Assertions

Each request has a Response Assertion, so a request passes only when the response is right, not just when the status is 200:

| Request | Assertion | Checks |
|---|---|---|
| List of all Objects | Check status 200 | Response code equals `200` |
| Single Object | Check id is 7 | Response contains `"id":"7"` |
| Add Object | Check created with CSV name | Response contains `${name}` (the CSV value for that user) and `createdAt` |
| Update Object | Check name is iphone | Response contains `iphone` |
| Partially Update object | Check disk size updated | Response contains `1024` and `updatedAt` |
| Delete Object | Check object deleted | Response contains `${CurrentID}` (the ID just deleted) and `has been deleted` |

Response Assertion "Contains" is case-sensitive. My first version of the PUT check used `iPhone` and failed, because the request sends `iphone`. I fixed the pattern by reading the actual response data.

## Results

3 users, 18 requests, all HTTP 200 and all assertions passed (0% errors).

| Request | Samples | Average (ms) |
|---|---|---|
| List of all Objects | 3 | 377 |
| Single Object | 3 | 326 |
| Add Object | 3 | 318 |
| Update Object | 3 | 330 |
| Partially Update object | 3 | 335 |
| Delete Object | 3 | 327 |

Overall: average 336 ms, minimum 303 ms, maximum 389 ms.

The raw results file is [`results/crud_run_raw.jtl`](results/crud_run_raw.jtl). It shows three different generated IDs, one per user, and each user's PUT, PATCH and DELETE use that user's own ID, which confirms the correlation worked.

## Limitations

- This is a functional run with 3 users, not a load test. The API is a free shared service with a request limit per key, so I kept the number of requests small.
- At most 2 users were active at the same time, because each user finished its six requests in about 2 seconds.

## What I would add next

- A follow-up GET after the DELETE to confirm the object is gone (expecting a 404).
- A Duration Assertion to fail any request slower than a set limit.

## Folder structure

```
03-rest-api-crud/
  README.md
  test-plan/
    crud_api_test.jmx
    objects.csv
  results/
    crud_run_raw.jtl
```
