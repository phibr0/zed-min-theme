import { alpha, type Palette } from "./palette.ts";

const surface = {
  window: "#F6F6F6",
  editor: "#FFFFFF",
};

const ladder = {
  strong: "#000000",
  text: "#212121",
  ui: "#606060",
  comment: "#6E6E6E",
  secondary: "#8A8A8A",
  faint: "#A0A0A0",
};

const hue = {
  red: "#D32F2F",
  orange: "#CA6800",
  green: "#22863A",
  cyan: "#008595",
  blue: "#1976D2",
  purple: "#6F42C1",
  pink: "#C2185B",
};

export const light: Palette = {
  appearance: "light",
  ink: "#000000",
  surface: { ...surface, windowBlurred: alpha(surface.editor, 0xd0) },
  ladder,
  syntax: {
    keyword: hue.red,
    string: hue.green,
    function: hue.purple,
    type: hue.blue,
    literal: hue.pink,
  },
  hue,
  git: { l: 0.55, c: 0.11, added: 144, deleted: 26, modified: 80 },
};
