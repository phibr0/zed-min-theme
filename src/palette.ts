import { oklch, shiftLightness, tint, toOklch } from "./color.ts";

type Triple = [normal: string, bright: string, dim: string];

export interface Palette {
  appearance: "dark" | "light";
  ink: string;
  surface: {
    window: string;
    editor: string;
    windowBlurred: string;
  };
  ladder: {
    strong: string;
    text: string;
    ui: string;
    comment: string;
    secondary: string;
    faint: string;
  };
  syntax: {
    keyword: string;
    string: string;
    function: string;
    type: string;
    literal: string;
  };
  hue: {
    red: string;
    orange: string;
    green: string;
    cyan: string;
    blue: string;
    purple: string;
    pink: string;
  };
  git: { l: number; c: number; added: number; deleted: number; modified: number };
}

export const STEPS = {
  1: 0.03,
  2: 0.05,
  3: 0.075,
  4: 0.1,
  5: 0.14,
  6: 0.22,
} as const;
export type Step = keyof typeof STEPS;
const ANSI = { bright: 0.08, dim: 0.1, chroma: 0.8 };
const DIAGNOSTIC_TINT = { step: 3 as Step, chroma: 0.05 };
export type Resolved = ReturnType<typeof resolve>;

export function resolve(p: Palette) {
  const g = p.ladder;
  const h = p.hue;
  const dark = p.appearance === "dark";
  const git = (hue: number) => oklch(p.git.l, p.git.c, hue);

  const away = dark ? 1 : -1;
  const ansi = (color: string): Triple => [
    color,
    shiftLightness(color, away * ANSI.bright, ANSI.chroma),
    shiftLightness(color, -away * ANSI.dim, ANSI.chroma),
  ];
  const fgLike: Triple = [g.text, g.strong, g.comment];
  const bgLike: Triple = dark
    ? [p.surface.editor, g.faint, p.surface.window]
    : [g.secondary, g.ui, g.faint];
  return {
    appearance: p.appearance,
    ink: p.ink,
    surface: p.surface,
    text: {
      default: g.ui,
      muted: g.secondary,
      placeholder: g.faint,
      disabled: g.faint,
      accent: g.text,
    },
    editor: {
      foreground: g.text,
      lineNumber: g.secondary,
      lineNumberActive: g.text,
      lineNumberHover: g.ui,
      cursor: g.strong,
      selection: wash(p, p.ink, 5),
    },
    status: {
      error: h.red,
      warning: h.orange,
      created: git(p.git.added),
      deleted: git(p.git.deleted),
      modified: git(p.git.modified),
      conflict: h.red,
      info: g.ui,
      hint: g.secondary,
      hidden: g.secondary,
      ignored: g.faint,
    },
    syntax: {
      foreground: g.text,
      strong: g.strong,
      comment: g.comment,
      punctuation: g.text,
      ...p.syntax,
    },
    accents: [h.blue, h.purple, h.pink, h.orange, h.red, h.green],
    terminal: {
      foreground: g.text,
      brightForeground: g.strong,
      dimForeground: g.comment,
      black: dark ? bgLike : fgLike,
      red: ansi(h.red),
      green: ansi(h.green),
      yellow: ansi(h.orange),
      blue: ansi(h.blue),
      magenta: ansi(h.pink),
      cyan: ansi(h.cyan),
      white: dark ? fgLike : bgLike,
    },
  };
}
export function wash(p: { surface: { editor: string } }, color: string, step: Step): string {
  const bg = p.surface.editor;
  const target = STEPS[step];
  const bgL = toOklch(bg).l;
  const distance = (a: number) => Math.abs(toOklch(blend(color, bg, a)).l - bgL);
  if (distance(1) <= target) return color;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 20; i++) {
    const mid = (lo + hi) / 2;
    if (distance(mid) < target) lo = mid;
    else hi = mid;
  }
  return alpha(color, Math.round(hi * 255));
}
export function overlay(p: Resolved, step: Step): string {
  return wash(p, p.ink, step);
}
export function uiColors(p: Resolved) {
  return {
    borderVariant: overlay(p, 2),
    border: overlay(p, 3),
    focus: overlay(p, 5),
    button: overlay(p, 2),
    hover: overlay(p, 3),
    selected: overlay(p, 4),
    pressed: overlay(p, 5),
  };
}
export function searchColors(p: Resolved) {
  return { match: wash(p, p.status.warning, 5), active: wash(p, p.status.warning, 6) };
}
export function diagnosticColors(p: Resolved, kind: "error" | "warning") {
  const color = kind === "error" ? p.status.error : p.status.warning;
  const editorL = toOklch(p.surface.editor).l;
  const l = editorL + (p.appearance === "dark" ? 1 : -1) * STEPS[DIAGNOSTIC_TINT.step];
  return { color, background: tint(color, l, DIAGNOSTIC_TINT.chroma), border: color };
}
export function alpha(color: string, value: number): string {
  if (!/^#[0-9A-F]{6}$/.test(color)) {
    throw new Error(`alpha() expects an uppercase #RRGGBB color, got ${color}`);
  }
  return color + value.toString(16).toUpperCase().padStart(2, "0");
}

function blend(fg: string, bg: string, a: number): string {
  const channel = (hex: string, i: number) => parseInt(hex.slice(i, i + 2), 16);
  return (
    "#" +
    [1, 3, 5]
      .map((i) => Math.round(channel(fg, i) * a + channel(bg, i) * (1 - a)))
      .map((v) => v.toString(16).toUpperCase().padStart(2, "0"))
      .join("")
  );
}
