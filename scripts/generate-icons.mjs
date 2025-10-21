import { transform } from "@svgr/core";
import fg from "fast-glob";
import fs from "node:fs/promises";
import fse from "fs-extra";
import path from "node:path";

const ROOT = process.cwd();
const RAW_DIR = path.join(ROOT, "src/icons/raw");
const OUT_DIR = path.join(ROOT, "src/icons/generated");
const REGISTRY_FILE = path.join(ROOT, "src/icons/registry.ts");
const TYPES_FILE = path.join(ROOT, "src/icons/types.ts");

function toPascalCase(fileBase) {
  const name = fileBase
    .replace(/\.[^/.]+$/, "")
    .split(/[^a-zA-Z0-9]+/g)
    .filter(Boolean)
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join("");
  return /^[A-Za-z_]/.test(name) ? name : `Icon${name}`;
}

function toCamelCase(pascal) {
  return pascal.charAt(0).toLowerCase() + pascal.slice(1);
}

function svgoConfigFor(variant, base) {
  const cfg = {
    plugins: [
      { name: "prefixIds", params: { prefix: `${base}-`, delim: "" } },
      {
        name: "preset-default",
        params: { overrides: { removeViewBox: false, cleanupIds: false } },
      },
      { name: "removeDimensions" },
    ],
  };
  if (variant === "monocolor") {
    cfg.plugins.push({
      name: "removeAttrs",
      params: { attrs: "(fill|stroke)" },
    });
  }
  return cfg;
}

async function prepareDirs() {
  await fse.remove(OUT_DIR);
  await fs.mkdir(path.join(OUT_DIR, "monocolor"), { recursive: true });
  await fs.mkdir(path.join(OUT_DIR, "multicolor"), { recursive: true });
  await fs.mkdir(path.join(OUT_DIR, "duotone"), { recursive: true });
  await fs.mkdir(path.join(OUT_DIR, "illustration"), { recursive: true });
}

async function svgToTsx({ svg, variant, base }) {
  return await transform(
    svg,
    {
      plugins: ["@svgr/plugin-svgo", "@svgr/plugin-jsx"],
      typescript: true,
      jsxRuntime: "automatic",
      svgoConfig: svgoConfigFor(variant, base),
      ref: true,
      memo: true,
      titleProp: true,
      expandProps: "end",
      svgProps:
        variant === "monocolor"
          ? { fill: "currentColor", focusable: "false" }
          : { focusable: "false" },
      prettier: false,
    },
    { componentName: base }
  );
}

async function main() {
  await prepareDirs();

  const files = await fg(path.join(RAW_DIR, "**/*.svg").replace(/\\/g, "/"));
  const entries = {
    monocolor: [],
    multicolor: [],
    illustration: [],
    duotone: [],
  };

  for (const file of files) {
    const svg = await fs.readFile(file, "utf8");
    const rel = path.relative(RAW_DIR, file);
    const [variant, ...rest] = rel.split(path.sep);
    if (
      !["monocolor", "multicolor", "illustration", "duotone"].includes(variant)
    )
      continue;

    const base = toPascalCase(rest.join("-").replace(/\.svg$/i, ""));
    const key = toCamelCase(base);
    const outFile = path.join(OUT_DIR, variant, `${base}.tsx`);

    const code = await svgToTsx({ svg, variant, base });
    await fs.writeFile(outFile, code, "utf8");
    entries[variant].push({ key, base });
  }

  // registry.ts (با as const برای ساجست)
  const lines = [];
  lines.push(`// ⚠️ auto-generated. DO NOT EDIT.`);
  lines.push(`import type * as React from 'react'`);
  lines.push(``);
  lines.push(
    `export type IconComponent = React.FC<React.SVGProps<SVGSVGElement> & { title?: string; size?: number | string }>`
  );
  lines.push(`export type IconModule = { default: IconComponent }`);
  lines.push(`export type IconLoader = () => Promise<IconModule>`);
  lines.push(``);
  lines.push(`export const registry = {`);
  for (const group of ["monocolor", "multicolor", "illustration", "duotone"]) {
    lines.push(`  ${group}: {`);
    for (const { key, base } of entries[group].sort((a, b) =>
      a.key.localeCompare(b.key)
    )) {
      lines.push(
        `    ${key}: () => import('./generated/${group}/${base}') as Promise<IconModule>,`
      );
    }
    lines.push(`  },`);
  }
  lines.push(`} as const`);
  lines.push(``);
  lines.push(`export type Variant = keyof typeof registry`);
  lines.push(
    `export type NamesByVariant = { [K in Variant]: keyof typeof registry[K] }`
  );
  lines.push(`export type IconName<V extends Variant> = NamesByVariant[V]`);
  lines.push(`export type AnyIconName = NamesByVariant[Variant]`);
  lines.push(``);
  await fs.writeFile(REGISTRY_FILE, lines.join("\n"), "utf8");

  // types.ts (re-export)
  await fs.writeFile(
    TYPES_FILE,
    `export { type Variant, type IconName, type AnyIconName } from './registry'\n`,
    "utf8"
  );

  console.log(
    `✓ Generated ${
      entries.monocolor.length +
      entries.multicolor.length +
      entries.duotone.length +
      entries.illustration.length
    } icons`
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
