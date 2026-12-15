import { converter, formatHex, toGamut } from "culori";
const toOklchColor = converter("oklch");
const intoSrgb = toGamut("rgb", "oklch");

export interface Oklch {
  l: number;
  c: number;
  h: number;
}
export function toOklch(hex: string): Oklch {
  const color = toOklchColor(hex);
  if (!color) throw new Error(`Not a color: ${hex}`);
  return { l: color.l, c: color.c, h: color.h ?? 0 };
}
export function oklch(l: number, c: number, h: number): string {
  return formatHex(intoSrgb({ mode: "oklch", l, c, h })).toUpperCase();
}

export function tint(color: string, l: number, c: number): string {
  return oklch(l, c, toOklch(color).h);
}

export function shiftLightness(color: string, delta: number, chroma = 1): string {
  const { l, c, h } = toOklch(color);
  return oklch(Math.min(1, Math.max(0, l + delta)), c * chroma, h);
}
export interface AnsiShift {
  bright: number;
  dim: number;
  chroma: number;
}
export function ansi(color: string, shift: AnsiShift): [string, string, string] {
  return [
    color,
    shiftLightness(color, shift.bright, shift.chroma),
    shiftLightness(color, shift.dim, shift.chroma),
  ];
}
