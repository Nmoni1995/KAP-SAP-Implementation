# Kandetiya Agro | SAP Implementation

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
