---
title: App playbooks
description: Examples by app shape. Each one shows the before/after diff for the input and explains every line.
slug: /authoring/playbooks
sidebar_position: 10
image: /img/og/authoring-playbooks.png
keywords: [playbook, Rails, Node, Python, WordPress, Wiki.js, Postgres, cron, test runner]
---

End-to-end conversion examples grouped by application stack. Each link opens the full playbook in the [Reference](/reference/intro/) section with before/after Compose YAML and line-by-line notes.

## By app type

| Shape | Playbook |
| --- | --- |
| **nginx serving static HTML or an SPA** | [`playbook-nginx-static`](/reference/playbook-nginx-static/) |
| **Node.js with hot reload (Vite, Next.js, nodemon)** | [`playbook-nodejs-dev`](/reference/playbook-nodejs-dev/) |
| **Generic web app + Postgres** | [`playbook-postgres-app`](/reference/playbook-postgres-app/) |
| **Python web (FastAPI / Django / Flask)** | [`playbook-python-app`](/reference/playbook-python-app/) |
| **Rails (web + db + redis + jobs + websocket)** | [`playbook-rails-app`](/reference/playbook-rails-app/) |
| **Wiki.js** | [`playbook-wikijs`](/reference/playbook-wikijs/) |
| **WordPress + MariaDB / MySQL** | [`playbook-wordpress`](/reference/playbook-wordpress/) |
| **Multi-service with shared config** | [`playbook-multi-service`](/reference/playbook-multi-service/) |
| **Scheduled cron job** (Enterprise) | [`playbook-cron-scheduled`](/reference/playbook-cron-scheduled/) |
| **Test runner on every push or PR** (Enterprise) | [`playbook-test-runner`](/reference/playbook-test-runner/) |

## How to use a playbook

1. **Pick the closest stack** to the application being launched.
2. **Read the before/after diff** to see which labels and settings were added or changed.
3. **Adapt the launch variables** for the app (subdomain, image tag, database credentials, and so on).
4. **Combine with recipes** linked at the end of the playbook for extra patterns such as path rules or healthchecks.
5. **Run a preview launch** on a test Host before publishing.

When no playbook matches one-to-one, start from the closest stack and layer in individual [recipes](/authoring/recipes/) for the differences.

## Related

- [Recipes](/authoring/recipes/): smaller patterns to combine.
- [Compose → Fibe](/authoring/compose-to-fibe/): the nine-step conversion flow.
- [Before publishing](/operate/publishing/): the release checklist.
