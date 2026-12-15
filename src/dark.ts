import { alpha, type Palette } from "./palette.ts";

const surface = {
  window: "#141414",
  editor: "#1A1A1A",
};

const ladder = {
  strong: "#F8F8F8",
  text: "#BBBBBB",
  ui: "#999999",
  comment: "#888888",
  secondary: "#727272",
  faint: "#5C5C5C",
};

const hue = {
  red: "#FA7584",
  orange: "#FFAB70",
  green: "#6ED087",
  cyan: "#4DCCD5",
  blue: "#79B8FF",
  purple: "#B392F1",
  pink: "#E394DC",
};

export const dark: Palette = {
  appearance: "dark",
  ink: "#FFFFFF",
  surface: { ...surface, windowBlurred: alpha(surface.editor, 0xc0) },
  ladder,
  syntax: {
    keyword: hue.red,
    string: hue.orange,
    function: hue.purple,
    type: hue.blue,
    literal: hue.pink,
  },
  hue,
  git: { l: 0.7, c: 0.085, added: 151, deleted: 15, modified: 81 },
};
