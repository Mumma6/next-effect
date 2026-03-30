# `@repo/ui`

Shared **shadcn/ui** (new-york) components, `cn()` helper, and **neutral** theme CSS for Tailwind v4.

## Use in the Next app

```tsx
import { Button, Card, CardContent, Input } from "@repo/ui"
```

`apps/web/src/app/globals.css` imports Tailwind, `tw-animate-css`, and `@repo/ui/theme.css`, with `@source` lines so classes in this package are scanned.

## Adding components

From the repo root, run the shadcn CLI **against this package** so `@/` aliases in `components.json` resolve:

```bash
cd packages/ui && npx shadcn@latest add dialog
```

Then replace any `@/lib/utils` import in new files with `../lib/utils` (or keep `@/` and only run `tsc` inside `packages/ui` — the Next app currently typechecks sources with relative `utils` imports for compatibility).

Ensure `apps/web` and `packages/ui` share the same `style`, `baseColor`, and `iconLibrary` in each `components.json`.
