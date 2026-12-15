import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { dark } from "./dark.ts";
import { light } from "./light.ts";
import type { Palette } from "./palette.ts";
import { buildStyle } from "./theme.ts";
const TRANSPARENT = "#00000000";
const OUTPUT = new URL("../theme/themes/min-theme.json", import.meta.url);
const args = new Set(process.argv.slice(2));
const dev = args.has("--dev");
const suffix = dev ? " (Dev)" : "";
function variants(name: string, palette: Palette) {
  const style = buildStyle(palette);
  const blurred = palette.surface.windowBlurred;
  return [
    {
      name: `${name} (Solid)${suffix}`,
      appearance: palette.appearance,
      style,
    },
    {
      name: `${name} (Blurred)${suffix}`,
      appearance: palette.appearance,
      style: {
        ...style,
        background: blurred,
        "status_bar.background": blurred,
        "title_bar.background": blurred,
        "title_bar.inactive_background": blurred,
        "tab_bar.background": TRANSPARENT,
        "tab.inactive_background": TRANSPARENT,
        "panel.overlay_background": blurred.slice(0, 7),
        "background.appearance": "blurred",
      },
    },
  ];
}
const family = {
  $schema: "https://zed.dev/schema/themes/v0.2.0.json",
  name: `Min Theme${suffix}`,
  author: "phibr0",
  themes: [...variants("Min Dark", dark), ...variants("Min Light", light)],
};

const COLOR = /^#[0-9A-F]{6}([0-9A-F]{2})?$/;
JSON.stringify(family, (key, value) => {
  if (typeof value === "string" && value.startsWith("#") && !COLOR.test(value)) {
    throw new Error(`Invalid color for "${key}": ${value}`);
  }
  return value;
});
const json = JSON.stringify(family, null, 2) + "\n";
if (dev) {
  const dir = process.env.ZED_THEMES_DIR ?? zedThemesDir();
  mkdirSync(dir, { recursive: true });
  const file = join(dir, "min-theme-dev.json");
  writeFileSync(file, json);
  console.log(`${new Date().toLocaleTimeString()}  wrote ${file}`);
} else if (args.has("--check")) {
  const current = readFileSync(OUTPUT, "utf8");
  if (current !== json) {
    console.error("theme/themes/min-theme.json is out of date. Run `pnpm build`.");
    process.exit(1);
  }
  console.log("theme/themes/min-theme.json is up to date.");
} else {
  writeFileSync(OUTPUT, json);
  console.log("Wrote theme/themes/min-theme.json");
}
function zedThemesDir(): string {
  if (process.platform === "win32") {
    return join(process.env.APPDATA ?? join(homedir(), "AppData", "Roaming"), "Zed", "themes");
  }
  return join(process.env.XDG_CONFIG_HOME ?? join(homedir(), ".config"), "zed", "themes");
}
