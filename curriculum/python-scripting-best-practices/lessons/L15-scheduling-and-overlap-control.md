# Scheduling and Overlap Control

**Module**: M07 · Shipping and Scheduling · **Type**: advanced · **Estimated time**: 30 min
**Outcomes**: O9 · **Atoms**: A157, A158, A159, A160, A161, A162, A163

## Why this matters
A script that runs by itself is only useful if it runs on time, in the right environment, and never twice at once. Cron and systemd timers differ in how they handle these. This lesson delivers outcome O9: scheduling safely and weighing trade-offs.

## Prior knowledge check
1. What makes an operation idempotent?
2. How does `flock` release a lock?

<details><summary>Answers</summary>

1. Repeating it has the same effect as running once (A118).
2. When the file descriptor closes, including at process exit (A120).
</details>

## Core idea
Cron runs jobs with a minimal environment, setting few variables (A158). Do not rely on your shell's PATH; use absolute paths to the interpreter and script. Environment settings in a crontab take the form `name = value` and cannot carry a comment on the same line (A157). Cron mails job output to the address in `MAILTO` (A159), so a noisy job can spam you, and a silent failure can go unseen.

Systemd timers separate scheduling from work. A `foo.timer` activates the matching `foo.service` (A160). They are two separate files, and output goes to the journal (A161). A timer also never starts a second instance of a service that is still active (A122).

With cron you add overlap protection yourself using `flock`. `flock -w` waits up to a timeout for the lock (A162), and `flock -o` closes the lock descriptor for the child so it does not hold the lock after the command (A163). Combined with idempotent steps from L10, a missed or duplicated run does no harm.

Trade-off: cron is simple and everywhere; systemd timers give logging, overlap control and dependency handling. Windows Task Scheduler is not covered here.

## Worked example
Crontab entry running every 15 minutes:

```
MAILTO=ops@example.com
*/15 * * * * flock -n -E 75 /var/lock/report.lock /usr/bin/python3 /opt/report/run.py
```

Absolute paths respect cron's minimal environment (A158). `MAILTO` routes output (A159). `flock -n -E 75` exits with 75 if a previous run holds the lock (A121), and the lock frees when the process ends (A120). The systemd equivalent is `report.timer` with `OnCalendar=*:0/15` activating `report.service` (A160, A161), where overlap protection is built in (A122).

## Try it
1. One blank. `foo.timer` activates ____ (A160).
2. Two blanks. Cron sets a ____ environment, so use ____ paths (A158).
3. Fresh problem. A cron job sometimes runs long and starts twice. Fix it two ways.

<details><summary>Solutions</summary>

1. `foo.service`.
2. Minimal; absolute.
3. Wrap it in `flock -n` (A121, A162) or move it to a systemd timer (A122).
</details>

## Common mistakes
- **Assuming your shell PATH.** Cron's is minimal (A158).
- **Trailing comments on crontab settings.** Not allowed (A157).
- **Ignoring MAILTO.** Output goes to an unexpected mailbox (A159).
- **No overlap protection.** Runs pile up (A162).
- **Non-idempotent jobs.** Repeats cause damage (A118).

## Retrieval practice
1. (Recall) Where does systemd timer output go?
2. (Why) Why is a timer safer against overlap?
3. (Apply) How do you wait up to 30 seconds for a lock?

<details><summary>Answers</summary>

1. The journal (A161).
2. It will not start a second instance of an active service (A122).
3. `flock -w 30` (A162).
</details>

## Summary & links
- Cron: minimal environment, MAILTO, add flock (A157–A159, A162, A163).
- Systemd: timer plus service, journal, no overlap (A160, A161).

**Atoms**: A157–A163 · ← [Previous](./L14-packaging-a-script-as-a-tool.md)

Go deeper: [S033 crontab](../../research/python-scripting-best-practices/01-sources/web/S033-crontab-man.md) · [S034 systemd timer](../../research/python-scripting-best-practices/01-sources/web/S034-systemd-timer-man.md) · [S035 flock](../../research/python-scripting-best-practices/01-sources/web/S035-flock-man.md)
