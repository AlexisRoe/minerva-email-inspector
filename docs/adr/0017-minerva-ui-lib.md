# ADR 0017: minerva-ui-lib as the only UI library

- Status: accepted
- Date: 2026-12-27

## Context

The app had its own copy of 19 shadcn/ui primitives, its own theme and its own icons. The other Minerva apps share
`minerva-ui-lib`. Two sets of parts mean two looks, and two places to fix accessibility and the display of hostile text.

## Decision

- All UI parts, icons, colours and the theme switch come from `minerva-ui-lib` (exact pin). shadcn/ui, Radix, sonner
  and the virtualiser go. What the library lacks is built in `src/components/custom/`, marked `Gap:`, and offered to
  the library.
- **Untrusted text:** strings from emails render through the library's `UntrustedText`, which shows hidden and
  direction-changing characters (such as U+202E in `Invoice[U+202E]fdp.exe`) instead of applying them. Hex dumps and source
  use `HexView` and `CodeEditorView`. IOCs stay defanged by our code.
- **Verdict colours** follow the library: risk is violet, caution amber, verified has no colour. Green would say
  "safe", which no single check can.
- **Waiting period:** version 1.0.0 was one day old. It is our own package and maintainer-approved, so it is a pinned
  exception to the 7-day rule; its dependencies all pass the rule. Remove the entry after 2027-01-02.
- `SafeEmailFrame`, the sandbox and the CSP do not change.

## Consequences

- One supply-chain dependency more that we publish ourselves, 75 packages fewer in the lockfile.
- Whoever can publish `minerva-ui-lib` can change this app's UI. The exact pin, the lockfile's integrity hash and the
  waiting period for later versions limit that; the UI stays an untrusted zone ([threat model](../security/threat-model.md)).
- Enforced by Biome `noRestrictedImports` (`apps/desktop/biome.json`) and the e2e check that no email URL is a link.
- Label colours are kept in the data but shown as words: in the library, colour means state.
