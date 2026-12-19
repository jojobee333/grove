# Monitoring, Alerting and Observability

**Module**: M07 · Failure and Observability · **Type**: applied · **Estimated time**: 30 min
**Outcomes**: O7 · **Atoms**: A173, A174, A175, A176, A177, A178, A179, A180, A181, A182, A183, A184, A185, A186, A187

## Why this matters
Distributed systems fail in ways nobody predicted, so you must be able to ask new questions of a live system. Monitoring answers known questions; observability answers novel ones. This lesson completes outcome O7.

## Prior knowledge check
1. What did L09 say about discovering event flows?
2. Why do breakers need an alert?

<details><summary>Answers</summary>

1. It often needs monitoring of a live system (A078).
2. So humans learn when one trips (A170).
</details>

## Core idea
White-box monitoring uses metrics exposed by system internals such as logs or an HTTP handler emitting statistics (A173). Black-box monitoring tests externally visible behaviour as a user would see it (A174). Alerts are classified as tickets, email alerts or pages (A175). Paging a human is expensive, and frequent pages teach people to ignore real ones (A176). Never alert merely because something seems a bit weird (A177). Rules that detect unexpected changes in end-user request rates should be kept as simple as possible, which gives very quick detection of a simple, specific, severe anomaly (A178).

Observability goes further. It helps handle novel problems, the unknown unknowns, and answer why something is happening (A179). Telemetry is the data a system emits about its behaviour, in the form of traces, metrics and logs (A180). Metrics are aggregations of numeric data over a period, such as error rate, CPU utilisation and request rate (A181). A span is one unit of work with a name, time data, structured log messages and attributes (A185), and distributed tracing follows requests through distributed systems and helps debug behaviour that is hard to reproduce locally (A186). Logs become more useful when correlated with a trace and a span (A187).

Reliability asks whether the service is doing what users expect it to do (A182). A Service Level Indicator is a measurement of service behaviour, and a good one measures from the user's perspective (A183). A Service Level Objective communicates reliability to an organisation by attaching SLIs to business value (A184).

## Worked example
Illustrative checkout latency incident.

Step 1: a black-box probe notices checkout is slow from the user's view (A174). It creates a page because users are affected (A175).
Step 2: white-box metrics show request rate normal but latency high (A173, A181).
Step 3: a trace follows one slow request through services and shows a span in Inventory taking 3 seconds (A185, A186).
Step 4: the logs, correlated with that trace and span, show a missing index (A187).
Step 5: the SLI is checkout latency measured at the user; the SLO sets a target tied to revenue (A183, A184). The team removes a noisy "slightly odd" alert (A177).

## Try it
1. Classify: a probe that hits the public login page. ____
2. Name the three telemetry signals.
3. Write one SLI for an API from the user's perspective.

<details><summary>Solutions</summary>

1. Black-box monitoring (A174).
2. Traces, metrics and logs (A180).
3. The fraction of requests answered successfully within 500 ms, measured at the edge (A183).
</details>

## Common mistakes
- **"Alert on everything unusual."** Pages are expensive and frequent ones are ignored (A176, A177).
- **"Dashboards equal observability."** Observability answers novel unknown-unknown questions (A179).
- **"Logs alone suffice."** They are more useful when correlated with a trace and span (A187).

## Retrieval practice
1. (Recall) What are white-box and black-box monitoring?
2. (Why) Why trace distributed requests?
3. (Apply) Define an SLO for checkout.

<details><summary>Answers</summary>

1. White-box uses internals' metrics; black-box tests externally visible behaviour (A173, A174).
2. It helps debug behaviour that is hard to reproduce locally (A186).
3. An objective attaching an SLI, such as latency at the user, to business value (A183, A184).
</details>

## Summary & links
- Monitoring answers known questions; observability the novel ones (A179).
- Traces, metrics and logs are telemetry (A180).
- SLIs and SLOs tie reliability to users (A183, A184).

**Atoms**: A173, A174, A175, A176, A177, A178, A179, A180, A181, A182, A183, A184, A185, A186, A187 · ← [Previous](./L16-timeouts-retries-and-circuit-breakers.md)

Go deeper: [S018 Google SRE on monitoring](../../research/architectural-styles-for-software-systems/01-sources/web/S018-google-sre-monitoring.md) · [S028 OpenTelemetry observability](../../research/architectural-styles-for-software-systems/01-sources/web/S028-opentelemetry-observability.md)
