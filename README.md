# Kandetiya Agro | SAP Implementation

**[Open the live project dashboard](https://kap-implementation-26.carvedraven64.chatgpt.site/workspace)** · [Submit a team update](https://kap-implementation-26.carvedraven64.chatgpt.site/updates)

[Session tracker](https://kap-implementation-26.carvedraven64.chatgpt.site/sessions) · [Gantt chart](https://kap-implementation-26.carvedraven64.chatgpt.site/presentation#gantt) · [Management presentation](https://kap-implementation-26.carvedraven64.chatgpt.site/presentation)

Sign in with the project owner’s ChatGPT account to access the dashboard and reports. Team members can use the update form to submit activities and session summaries for review.

The SAP S/4HANA Public Cloud tracker groups activities by phase, records project sessions and tracks migration, requirements, development, reports and formats. The management view includes phase and task Gantt charts, overdue activities and workload by responsibility.

## Build

Use Python 3. Create a local owner.hash containing the lowercase SHA-256 hex digest of the normalized owner email (lowercase and trimmed, without a newline). For an empty installation, create seed.json containing 14 empty arrays as shown below.

```json
[[],[],[],[],[],[],[],[],[],[],[],[],[],[]]
```

Run `python build.py`. Deploy the generated dist/server/index.js as a Sites Worker with a D1 binding named DB and platform-managed authentication. The server relies on trusted identity headers supplied by the host. Do not run behind a proxy that accepts user-supplied identity headers.

## Routes

- /workspace opens the owner dashboard.
- /sessions opens the session tracker.
- /presentation includes full-screen and print views.
- /updates accepts activity and session submissions for review.

## Privacy

Keep workbooks, contact lists, seed data, owner configuration and compiled bundles out of Git. This source repository excludes live records. Commits do not automatically deploy the hosted application.
