# Icons in Next.js — Three Ways (Static / Server / Client)

This guide explains the standard way to use SVG icons in a **Next.js 15 + TypeScript + Tailwind** project.  
Four icon families are supported: **`monocolor` | `multicolor` | `illustration` | `duotone`**.

---

## Folder Structure

```
src/
    icons/
        raw/
            monocolor/
            multicolor/
            illustration/
            duotone/
        generated/
            monocolor/ # generated TSX (auto)
            multicolor/
            illustration/
            duotone/
        registry.ts # auto-generated registry (as const)
        ServerIcon.tsx # SSR dynamic usage (formerly RscIcon.tsx)
        ClientIcon.tsx # CSR dynamic usage
scripts/
    generate-icons.mjs # build script (auto)
```

> `generated/` and `registry.ts` are generated automatically; do **not** commit them to git.

---

## Install & Generate

```bash
npm i -D @svgr/core@^8.1.0 @svgr/plugin-jsx@^8.1.0 @svgr/plugin-svgo@^8.1.0 fast-glob fs-extra
```

package.json:

```json
{
  "scripts": {
    "icons:build": "node scripts/generate-icons.mjs",
    "prebuild": "npm run icons:build",
    "postinstall": "npm run icons:build || true"
  }
}
```

Generate:
<br />
`npm run icons:build`
<br />
Each build refreshes TSX files and the registry.

Pattern 1: **Static Import**
<br />
• Best for SEO & critical pages
<br />
• No extra JS/hydration added.
<br />
• Use this when the icon name is static.
<br />

> Works in Server or Client components

```js
import ArrowLeft from "@/icons/generated/monocolor/ArrowLeft";

export default function Header() {
  return (
    <h1 className="flex items-center gap-2">
      <ArrowLeft
        width={20}
        height={20}
        className="text-gray-500"
        title="Back"
      />
      Page title
    </h1>
  );
}
```

Pattern 2: **Server-side Dynamic (SSR)**
<br />
• ServerIcon.tsx
<br />
• Icon name comes from CMS/DB, but you still want SSR/SEO.
<br />
• The SVG is injected into initial HTML (no client JS for the icon).
<br />

> app/(marketing)/page.tsx — Server Component
> <br />

```js
import ServerIcon from "@/icons/ServerIcon";

export default async function Page() {
  return (
    <div className="flex items-center gap-3">
      <ServerIcon
        variant="multicolor"
        name="homeFilled"
        width={24}
        height={24}
        title="Home"
      />
      <ServerIcon
        variant="monocolor"
        name="arrowLeft"
        width={20}
        height={20}
        className="text-slate-500"
      />
      <ServerIcon
        variant="illustration"
        name="emptyState"
        width={48}
        height={48}
      />
      <ServerIcon variant="duotone" name="bellTwoTone" width={24} height={24} />
    </div>
  );
}
```

Pattern 3: **Client-side Dynamic (CSR)**
<br />
• ClientIcon.tsx
<br />
• Great for interactive widgets / post-interaction content.
<br />
• Every icon is a separate chunk; you can control SSR with ssr prop (default: false).
<br />

```js
"use client";
import ClientIcon from "@/icons/ClientIcon";

export default function Toolbar() {
  return (
    <div className="flex gap-3">
      <ClientIcon
        variant="illustration"
        name="emptyState"
        width={48}
        height={48}
        ssr={false}
      />
      <ClientIcon
        variant="monocolor"
        name="arrowLeft"
        width={20}
        height={20}
        className="text-blue-600"
      />
      <ClientIcon variant="duotone" name="bellTwoTone" width={24} height={24} />
    </div>
  );
}
```

## Icon API (shared)

| Prop        | Type                                                         | Description                        |
| ----------- | ------------------------------------------------------------ | ---------------------------------- |
| `variant`   | `"monocolor" \| "multicolor" \| "illustration" \| "duotone"` | Icon family                        |
| `name`      | (dependent on variant — autocomplete enabled)                | Icon name within that family       |
| `width`     | `number \| string`                                           | SVG width                          |
| `height`    | `number \| string`                                           | SVG height                         |
| `className` | `string`                                                     | Tailwind/…                         |
| `title`     | `string`                                                     | Accessibility; generates `<title>` |
| `ssr`       | `boolean` (ClientIcon only)                                  | SSR for client-dynamic icon        |

monocolor uses currentColor → style color via Tailwind `text-*`.  
multicolor / illustration / duotone keep original SVG colors.

**Add a New Icon**

1.  Put your SVG into one of:
    <br />

    ```
    src/icons/raw/monocolor/arrow-left.svg
    src/icons/raw/multicolor/home-filled.svg
    src/icons/raw/illustration/empty-state.svg
    src/icons/raw/duotone/bell-two-tone.svg
    ```

2.  Run:
    <br />
    `npm run icons:build`

3.  Use it via any of the three patterns above.

**_Performance & SEO Tips_**
<br />

• Above-the-fold / critical: Static Import or ServerIcon (SSR).
<br />
• Offscreen / after interaction: ClientIcon with ssr={false} (separate chunk + lazy).
<br />
• Large sets of multicolor/illustration/duotone: Client-side for non-critical areas to keep initial HTML smaller.

The build uses prefixIds to avoid gradient/clipPath ID collisions across icons.

⸻

**_TypeScript Autocomplete_**
<br />
• src/icons/registry.ts is generated with as const, so keys remain literal → VSCode suggests exact names.
<br />
• Components are generic over variant, so name narrows to that family.
<br />
• Avoid casting registry groups to Record<string, ...> — it kills autocomplete.

⸻

**_ Accessibility (A11y)_**
<br />
• Meaningful icon: pass a title → a <title> element will be generated.
<br />
• Decorative icon: omit title → icon renders with aria-hidden.

⸻

**Practical Notes**
<br />
• Prevent layout shift: always pass width/height (or use Tailwind size-\*).
<br />
• Avoid a barrel like src/icons/index.ts that re-exports all icons — it breaks code splitting.
<br />
• Preload a frequent icon chunk (Client):
<br />

```js
"use client";
import { registry } from "@/icons/registry";
const preload = () => {
  void registry.monocolor.arrowLeft?.();
};
```

**Ignore / Include**

> .gitignore:

```
src/icons/generated/
src/icons/registry.ts
src/icons/types.ts

.next/
node_modules/
```

> (Optional) .eslintignore & .prettierignore:

```
src/icons/generated/
src/icons/registry.ts
src/icons/types.ts
```

Developed by Milad Azami
