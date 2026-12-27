# UI components (minerva-ui-lib)

Every part of the UI comes from [`minerva-ui-lib`](https://www.npmjs.com/package/minerva-ui-lib), the shared library
of the Minerva suite ([ADR 0017](../adr/0017-minerva-ui-lib.md)). No own CSS, theme, icons or primitives.

## Before you use a part

- Read `apps/desktop/node_modules/minerva-ui-lib/docs/agents.md`, then the page of the component in the same folder.
- Import by subpath: `minerva-ui-lib/components/<name>`, `/minerva/<name>`, `/hooks/<name>`, `/security`, `/icons`,
  `/app`, `/store`. There is no root import.
- Parts are built on Base UI: `render={…}`, not `asChild`. Router links: `routerLink()` in `components/router-link.tsx`.

## Rules

- `src/styles.css` only imports the library's styles. No tokens, no classes of our own.
- `className` is for layout (flex, grid, gap, width). No colours, shadows, radii or focus styles; no inline `style`.
- Every string from an email goes through `UntrustedText` (`minerva-ui-lib/security`): hidden and direction-changing
  characters become visible. Never in a page title, never in capitals. IOCs stay defanged. Email HTML renders only in
  `SafeEmailFrame` ([frontend.md](frontend.md#email-content)).
- Verdicts: `ToneBadge`. Risk = `suspicious`, caution = `warning`, verified = words without colour: "verified" says that
  one check passed, not that the email is safe. The colour always comes with the word.
- The email frame can't read CSS variables: its colours are literals in `features/case/body-model.ts` (`FRAME_COLOURS`)
  and follow the library's light values. Check them when the library is updated.
- One `h1` per page: the page title, on case pages the case number (`CaseHeader`). Sections start at `h2`.
- Icon-only buttons: `IconButton` with `aria-label`.
- Tables over 200 rows: pages in the URL (`HeaderPages`), not a virtualiser.

## When the library lacks a part

1. Build it in `src/components/custom/`, from library parts and semantic tokens (`bg-card`, `border-border`, …).
   Only this folder may import `lucide-react` or `@base-ui/react` (Biome `noRestrictedImports`).
2. Start its comment with `Gap:` and what the library lacks (`git grep "Gap:"` lists them all).
3. Ask the user whether it goes into the library. Then replace the local part.

## Updating

Exact pin in `apps/desktop/package.json`. Our own library may skip the 7-day rule with a pinned entry in
`minimumReleaseAgeExclude` (`pnpm-workspace.yaml`), if its dependencies pass the rule. `lucide-react` stays at the
version the library uses.

## Testing

- Wrap with `renderUi`, `renderAt` or `queryWrapper` (`src/test-utils.tsx`): parts need the library's providers.
- Query by role and label, not by class or test ID. `pickOption()` chooses in a `Select`.
- Don't test the library's parts; test what our components do with them.
