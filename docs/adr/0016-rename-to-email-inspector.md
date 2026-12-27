# ADR 0016: Rename to Email Inspector, part of the Minerva suite

- Status: accepted
- Date: 2026-12-27

## Context

The project joins the Minerva cybersecurity suite and needs a name that fits it. The old name, Email
Analyser, was also in package names, the binary, the bundle identifier and the SIEM field prefix.
Renaming those later would move user data and break SIEM rules; before v1.0 the encrypted store and
the SIEM export are not implemented, so there is nothing to migrate.

## Decision

Rename everything at once. Suite prefix `minerva-` only where the name must be unique outside the repo.

| What               | Old                                  | New                                          |
| ------------------ | ------------------------------------ | -------------------------------------------- |
| Product            | Email Analyser                       | Email Inspector                              |
| Repository         | `email-analyser`                     | `minerva-email-inspector`                    |
| Bundle identifier  | `io.github.alexisroe.email-analyser` | `io.github.alexisroe.minerva-email-inspector` |
| App crate, binary  | `email-analyser-app`                 | `email-inspector-app`                        |
| npm packages       | `@email-analyser/desktop`            | `@email-inspector/desktop`                   |
| Log filter         | `EMAIL_ANALYSER_LOG`                 | `EMAIL_INSPECTOR_LOG`                        |
| SIEM field prefix  | `email_analyser.*`                   | `email_inspector.*`                          |
| Database (planned) | `email-analyser.db`                  | `email-inspector.db`                         |
| Demo storage keys  | `ea.demo*`                           | `ei.demo*`                                   |

Published release notes (up to v0.14.0) keep the old name: they match the tags and GitHub releases.

## Consequences

- The OS treats the app as new: separate app data folder; remove an old build by hand.
- GitHub redirects old URLs as long as no new repository takes the name `email-analyser`.
- The engine stays isolated from the renamed app crate: `crates/engine/deny.toml` and
  `scripts/check-engine-deps.sh` ban `email-inspector-app` (`just check-engine-deps`).
