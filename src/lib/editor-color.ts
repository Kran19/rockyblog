export interface ParsedColor {
  r: number;
  g: number;
  b: number;
  a: number;
}

const DARK_OR_RESET_KEYWORDS = new Set([
  "black",
  "windowtext",
  "canvastext",
  "buttontext",
  "menutext",
  "captiontext",
  "infotext",
  "appworkspace",
  "inactivecaptiontext",
  "transparent",
  "inherit",
  "initial",
  "unset",
  "revert",
  "revert-layer",
  "currentcolor",
]);

const NAMED_COLORS: Record<string, [number, number, number]> = {
  black: [0, 0, 0],
  white: [255, 255, 255],
  red: [255, 0, 0],
  green: [0, 128, 0],
  blue: [0, 0, 255],
  yellow: [255, 255, 0],
  gold: [255, 215, 0],
  orange: [255, 165, 0],
  lime: [0, 255, 0],
  cyan: [0, 255, 255],
  aqua: [0, 255, 255],
  magenta: [255, 0, 255],
  fuchsia: [255, 0, 255],
  silver: [192, 192, 192],
  gray: [128, 128, 128],
  grey: [128, 128, 128],
  darkgray: [169, 169, 169],
  darkgrey: [169, 169, 169],
  lightgray: [211, 211, 211],
  lightgrey: [211, 211, 211],
  dimgray: [105, 105, 105],
  dimgrey: [105, 105, 105],
  navy: [0, 0, 128],
  darkblue: [0, 0, 139],
  mediumblue: [0, 0, 205],
  midnightblue: [25, 25, 112],
  darkgreen: [0, 100, 0],
  darkred: [139, 0, 0],
  maroon: [128, 0, 0],
  indigo: [75, 0, 130],
  purple: [128, 0, 128],
  darkslategray: [47, 79, 79],
  darkslategrey: [47, 79, 79],
  darkolivegreen: [85, 107, 47],
  saddlebrown: [139, 69, 19],
  brown: [165, 42, 42],
  ivory: [255, 255, 240],
  beige: [245, 245, 220],
  lightyellow: [255, 255, 224],
  lemonchiffon: [255, 250, 205],
  cornsilk: [255, 248, 220],
  palegoldenrod: [238, 232, 170],
  wheat: [245, 222, 179],
  snow: [255, 250, 250],
  aliceblue: [240, 248, 255],
  whitesmoke: [245, 245, 245],
  gainsboro: [220, 220, 220],
};

function normalizeColorInput(color?: string | null): string {
  if (!color) return "";
  return color
    .trim()
    .replace(/['"]+/g, "")
    .replace(/\s*!important\s*$/i, "")
    .trim()
    .toLowerCase();
}

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function parseAlpha(raw?: string): number {
  if (!raw) return 1;
  const s = raw.trim();
  if (s.endsWith("%")) {
    const pct = parseFloat(s.slice(0, -1));
    return Number.isNaN(pct) ? 1 : Math.max(0, Math.min(1, pct / 100));
  }
  const val = parseFloat(s);
  return Number.isNaN(val) ? 1 : Math.max(0, Math.min(1, val));
}

function parseRgbChannel(raw: string): number | null {
  const s = raw.trim();
  if (s.endsWith("%")) {
    const pct = parseFloat(s.slice(0, -1));
    if (Number.isNaN(pct)) return null;
    return clampByte((pct / 100) * 255);
  }
  const num = parseFloat(s);
  if (Number.isNaN(num)) return null;
  return clampByte(num);
}

function parseHueDegrees(raw: string): number | null {
  const s = raw.trim().toLowerCase();
  if (s.endsWith("deg")) return parseFloat(s.slice(0, -3));
  if (s.endsWith("rad")) return (parseFloat(s.slice(0, -3)) * 180) / Math.PI;
  if (s.endsWith("turn")) return parseFloat(s.slice(0, -4)) * 360;
  if (s.endsWith("grad")) return parseFloat(s.slice(0, -4)) * 0.9;
  const val = parseFloat(s);
  return Number.isNaN(val) ? null : val;
}

function hslToRgb(h: number, sPct: number, lPct: number): [number, number, number] {
  const hue = ((h % 360) + 360) % 360;
  const s = Math.max(0, Math.min(1, sPct / 100));
  const l = Math.max(0, Math.min(1, lPct / 100));
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = l - c / 2;
  let r1 = 0, g1 = 0, b1 = 0;
  if (hue < 60) [r1, g1, b1] = [c, x, 0];
  else if (hue < 120) [r1, g1, b1] = [x, c, 0];
  else if (hue < 180) [r1, g1, b1] = [0, c, x];
  else if (hue < 240) [r1, g1, b1] = [0, x, c];
  else if (hue < 300) [r1, g1, b1] = [x, 0, c];
  else [r1, g1, b1] = [c, 0, x];
  return [clampByte((r1 + m) * 255), clampByte((g1 + m) * 255), clampByte((b1 + m) * 255)];
}

export function parseCssColorToRgba(color?: string | null): ParsedColor | null {
  const norm = normalizeColorInput(color);
  if (!norm) return null;

  if (norm === "transparent") {
    return { r: 0, g: 0, b: 0, a: 0 };
  }

  const named = NAMED_COLORS[norm];
  if (named) {
    return { r: named[0], g: named[1], b: named[2], a: 1 };
  }

  if (norm.startsWith("#")) {
    const hex = norm.slice(1);
    if (hex.length === 3 || hex.length === 4) {
      const r = parseInt(hex[0] + hex[0], 16);
      const g = parseInt(hex[1] + hex[1], 16);
      const b = parseInt(hex[2] + hex[2], 16);
      const a = hex.length === 4 ? parseInt(hex[3] + hex[3], 16) / 255 : 1;
      if ([r, g, b, a].some(Number.isNaN)) return null;
      return { r, g, b, a };
    }
    if (hex.length === 6 || hex.length === 8) {
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      const a = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1;
      if ([r, g, b, a].some(Number.isNaN)) return null;
      return { r, g, b, a };
    }
    return null;
  }

  const rgbMatch = norm.match(/^rgba?\(([^)]+)\)$/);
  if (rgbMatch) {
    const inner = rgbMatch[1].trim();
    const slashSplit = inner.split("/");
    const colorPart = slashSplit[0].trim();
    const alphaPart = slashSplit[1]?.trim();
    const tokens = colorPart.includes(",")
      ? colorPart.split(",").map((s) => s.trim())
      : colorPart.split(/\s+/).filter(Boolean);
    if (tokens.length < 3) return null;
    const r = parseRgbChannel(tokens[0]);
    const g = parseRgbChannel(tokens[1]);
    const b = parseRgbChannel(tokens[2]);
    if (r === null || g === null || b === null) return null;
    const a = alphaPart !== undefined ? parseAlpha(alphaPart) : tokens[3] !== undefined ? parseAlpha(tokens[3]) : 1;
    return { r, g, b, a };
  }

  const hslMatch = norm.match(/^hsla?\(([^)]+)\)$/);
  if (hslMatch) {
    const inner = hslMatch[1].trim();
    const slashSplit = inner.split("/");
    const colorPart = slashSplit[0].trim();
    const alphaPart = slashSplit[1]?.trim();
    const tokens = colorPart.includes(",")
      ? colorPart.split(",").map((s) => s.trim())
      : colorPart.split(/\s+/).filter(Boolean);
    if (tokens.length < 3) return null;
    const h = parseHueDegrees(tokens[0]);
    const s = parseFloat(tokens[1].replace("%", ""));
    const l = parseFloat(tokens[2].replace("%", ""));
    if (h === null || Number.isNaN(s) || Number.isNaN(l)) return null;
    const [r, g, b] = hslToRgb(h, s, l);
    const a = alphaPart !== undefined ? parseAlpha(alphaPart) : tokens[3] !== undefined ? parseAlpha(tokens[3]) : 1;
    return { r, g, b, a };
  }

  const srgbMatch = norm.match(/^color\(\s*srgb\s+([^)]+)\)$/);
  if (srgbMatch) {
    const slashSplit = srgbMatch[1].trim().split("/");
    const tokens = slashSplit[0].trim().split(/\s+/).filter(Boolean);
    if (tokens.length < 3) return null;
    const parseUnit = (v: string) =>
      v.endsWith("%") ? (parseFloat(v.slice(0, -1)) / 100) * 255 : parseFloat(v) * 255;
    const r = parseUnit(tokens[0]);
    const g = parseUnit(tokens[1]);
    const b = parseUnit(tokens[2]);
    if ([r, g, b].some(Number.isNaN)) return null;
    const a = slashSplit[1] ? parseAlpha(slashSplit[1]) : 1;
    return { r: clampByte(r), g: clampByte(g), b: clampByte(b), a };
  }

  return null;
}

export function getRelativeLuminance({ r, g, b }: Pick<ParsedColor, "r" | "g" | "b">): number {
  const toLinear = (c: number) => {
    const srgb = c / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/**
 * Returns true if an explicit CSS color value is black, near-black, dark gray,
 * transparent, or a reset/system keyword that renders unreadable on dark surfaces.
 * Intentional bright/vivid accent colors (e.g. emerald, amber, red, blue, white) return false.
 */
export function isUnreadableDarkColor(color?: string | null): boolean {
  const norm = normalizeColorInput(color);
  if (!norm) return false;

  if (DARK_OR_RESET_KEYWORDS.has(norm) || norm.startsWith("var(")) {
    return true;
  }

  // Handle OKLab / OKLCH lightness directly
  const okMatch = norm.match(/^ok(?:lch|lab)\(\s*([^\s/]+)/);
  if (okMatch) {
    const slashSplit = norm.slice(norm.indexOf("(") + 1, -1).split("/");
    const alpha = slashSplit[1] ? parseAlpha(slashSplit[1]) : 1;
    if (alpha < 0.2) return true;
    const rawL = okMatch[1];
    const lightness = rawL.endsWith("%") ? parseFloat(rawL.slice(0, -1)) / 100 : parseFloat(rawL);
    if (!Number.isNaN(lightness)) {
      return lightness < 0.45;
    }
  }

  // Handle CIE Lab / LCH lightness
  const labMatch = norm.match(/^(?:lab|lch)\(\s*([^\s/]+)/);
  if (labMatch) {
    const slashSplit = norm.slice(norm.indexOf("(") + 1, -1).split("/");
    const alpha = slashSplit[1] ? parseAlpha(slashSplit[1]) : 1;
    if (alpha < 0.2) return true;
    const rawL = labMatch[1];
    const lightness = rawL.endsWith("%") ? parseFloat(rawL.slice(0, -1)) : parseFloat(rawL);
    if (!Number.isNaN(lightness)) {
      return lightness < 36;
    }
  }

  const rgba = parseCssColorToRgba(norm);
  if (!rgba) return false;
  if (rgba.a < 0.2) return true;

  return getRelativeLuminance(rgba) < 0.105;
}

/**
 * Returns true when an element has an explicit light background (such as a yellow
 * highlight or white container) where dark text would intentionally remain readable.
 */
export function isLightBackgroundColor(color?: string | null): boolean {
  const norm = normalizeColorInput(color);
  if (!norm || DARK_OR_RESET_KEYWORDS.has(norm)) return false;

  const okMatch = norm.match(/^ok(?:lch|lab)\(\s*([^\s/]+)/);
  if (okMatch) {
    const slashSplit = norm.slice(norm.indexOf("(") + 1, -1).split("/");
    const alpha = slashSplit[1] ? parseAlpha(slashSplit[1]) : 1;
    if (alpha < 0.4) return false;
    const rawL = okMatch[1];
    const lightness = rawL.endsWith("%") ? parseFloat(rawL.slice(0, -1)) / 100 : parseFloat(rawL);
    return !Number.isNaN(lightness) && lightness > 0.7;
  }

  const rgba = parseCssColorToRgba(norm);
  if (!rgba || rgba.a < 0.4) return false;
  return getRelativeLuminance(rgba) > 0.35;
}

export function rgbToHex(color?: string | null): string {
  if (!color) return "#ffffff";
  const rgba = parseCssColorToRgba(color);
  if (!rgba) return "#ffffff";
  const r = rgba.r.toString(16).padStart(2, "0");
  const g = rgba.g.toString(16).padStart(2, "0");
  const b = rgba.b.toString(16).padStart(2, "0");
  return `#${r}${g}${b}`;
}

interface CssDeclaration {
  prop: string;
  value: string;
}

export function parseStyleDeclarations(styleText: string): CssDeclaration[] {
  const declarations: CssDeclaration[] = [];
  let current = "";
  let parenDepth = 0;
  let quote: string | null = null;

  for (let i = 0; i < styleText.length; i++) {
    const ch = styleText[i];
    if (quote) {
      current += ch;
      if (ch === quote && styleText[i - 1] !== "\\") {
        quote = null;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
      continue;
    }
    if (ch === "(") {
      parenDepth++;
      current += ch;
      continue;
    }
    if (ch === ")") {
      if (parenDepth > 0) parenDepth--;
      current += ch;
      continue;
    }
    if (ch === ";" && parenDepth === 0) {
      const trimmed = current.trim();
      if (trimmed) {
        const colonIdx = trimmed.indexOf(":");
        if (colonIdx > 0) {
          declarations.push({
            prop: trimmed.slice(0, colonIdx).trim(),
            value: trimmed.slice(colonIdx + 1).trim(),
          });
        }
      }
      current = "";
      continue;
    }
    current += ch;
  }

  const tail = current.trim();
  if (tail) {
    const colonIdx = tail.indexOf(":");
    if (colonIdx > 0) {
      declarations.push({
        prop: tail.slice(0, colonIdx).trim(),
        value: tail.slice(colonIdx + 1).trim(),
      });
    }
  }

  return declarations;
}

export function serializeStyleDeclarations(declarations: CssDeclaration[]): string {
  return declarations.map((d) => `${d.prop}: ${d.value}`).join("; ");
}

export function filterStyleDeclarations(
  styleText: string,
  options: {
    stripAllColors?: boolean;
    stripDarkColorsOnly?: boolean;
    stripBackground?: boolean;
  }
): string {
  const declarations = parseStyleDeclarations(styleText);
  const kept = declarations.filter(({ prop, value }) => {
    const lowerProp = prop.toLowerCase();
    if (lowerProp === "color" || lowerProp === "-webkit-text-fill-color") {
      if (options.stripAllColors) return false;
      if (options.stripDarkColorsOnly && isUnreadableDarkColor(value)) return false;
      return true;
    }
    if (options.stripBackground && (lowerProp === "background-color" || lowerProp === "background")) {
      return false;
    }
    return true;
  });
  return serializeStyleDeclarations(kept);
}

/**
 * Returns true if pasted HTML carries semantic structure/formatting (links, bold, italic,
 * headings, lists, tables, images, or internal Tiptap slice markers) that should be
 * preserved rather than collapsed to plain text.
 */
export function hasSemanticRichFormatting(html: string): boolean {
  if (!html) return false;
  if (/data-pm-slice/i.test(html)) return true;
  if (/<(a\b|img\b|strong\b|em\b|u\b|s\b|strike\b|del\b|code\b|pre\b|mark\b|h[1-6]\b|ul\b|ol\b|li\b|table\b|blockquote\b|figure\b|hr\b|br\b)/i.test(html)) {
    return true;
  }
  if (/<b\b(?![^>]*font-weight\s*:\s*(normal|400))/i.test(html)) return true;
  if (/<i\b(?![^>]*font-style\s*:\s*normal)/i.test(html)) return true;
  if (/font-weight\s*:\s*(bold|[6-9]\d{2})/i.test(html)) return true;
  if (/font-style\s*:\s*italic/i.test(html)) return true;
  if (/text-decoration(?:-line)?\s*:\s*(underline|line-through)/i.test(html)) return true;
  return false;
}

function unwrapElement(el: Element): void {
  const parent = el.parentNode;
  if (!parent) return;
  while (el.firstChild) {
    parent.insertBefore(el.firstChild, el);
  }
  parent.removeChild(el);
}

const BLOCK_TAGS = new Set([
  "P",
  "DIV",
  "H1",
  "H2",
  "H3",
  "H4",
  "H5",
  "H6",
  "UL",
  "OL",
  "LI",
  "TABLE",
  "BLOCKQUOTE",
  "PRE",
  "FIGURE",
  "HR",
  "SECTION",
  "ARTICLE",
  "HEADER",
  "FOOTER",
]);

function unwrapSingleInlineBlock(body: HTMLElement): void {
  // Unwrap single non-semantic outer wrappers (e.g. Google Docs <b style="font-weight:normal">, ChatGPT <div>)
  for (let depth = 0; depth < 4; depth++) {
    const hasTextSibling = Array.from(body.childNodes).some(
      (node) => node.nodeType === 3 && (node.textContent || "").trim().length > 0
    );
    if (hasTextSibling || body.children.length !== 1) {
      return;
    }

    const only = body.firstElementChild;
    if (!only) return;

    const isDocsNormalB =
      only.tagName === "B" &&
      /font-weight\s*:\s*(normal|400)/i.test(only.getAttribute("style") || "");
    const isDivWrapper = only.tagName === "DIV";

    if (isDocsNormalB || isDivWrapper) {
      const hasNestedBlockOrBreak = Array.from(only.querySelectorAll("*")).some(
        (desc) =>
          (BLOCK_TAGS.has(desc.tagName) && desc.tagName !== "P" && desc.tagName !== "DIV") ||
          desc.tagName === "BR"
      );
      if (hasNestedBlockOrBreak) return;
      unwrapElement(only);
      continue;
    }

    if (only.tagName === "P") {
      const hasNestedBlockOrBreak = Array.from(only.querySelectorAll("*")).some(
        (desc) => BLOCK_TAGS.has(desc.tagName) || desc.tagName === "BR"
      );
      if (!hasNestedBlockOrBreak) {
        unwrapElement(only);
      }
    }
    return;
  }
}

/**
 * Sanitizes pasted HTML before Tiptap parses it:
 * - External pastes (Docs, Word, ChatGPT, Notion, websites) strip external `color`,
 *   `-webkit-text-fill-color`, `<font color>`, and non-highlight backgrounds so text
 *   defaults cleanly to white while keeping 100% of text, links, headings, lists,
 *   tables, images, and bold/italic formatting.
 * - Internal editor pastes (`data-pm-slice`) preserve intentional accent colors while
 *   still stripping any unreadable dark colors outside light highlights.
 */
export function sanitizePastedHtml(
  html: string,
  options: { unwrapSingleBlock?: boolean } = {}
): string {
  if (!html || typeof DOMParser === "undefined") {
    return html;
  }

  const doc = new DOMParser().parseFromString(html, "text/html");
  const body = doc.body;
  if (!body) return html;

  // Strip non-content metadata/style blocks so Word/Docs CSS text never leaks into posts
  body.querySelectorAll("style, script, meta, link, title, noscript, xml").forEach((el) => el.remove());

  const isInternalPaste = Boolean(body.querySelector("[data-pm-slice]"));

  if (!isInternalPaste) {
    // Handle <mark> highlights: keep genuine highlight colors, unwrap white/transparent/dark boxes
    Array.from(body.querySelectorAll("mark")).forEach((mark) => {
      const style = mark.getAttribute("style") || "";
      const decls = parseStyleDeclarations(style);
      const bgDecl = decls.find(
        (d) => d.prop.toLowerCase() === "background-color" || d.prop.toLowerCase() === "background"
      );
      const rawBg = mark.getAttribute("data-color") || bgDecl?.value || "";
      const rgba = parseCssColorToRgba(rawBg);
      const isTransparentOrWhiteOrDark =
        !rawBg ||
        !rgba ||
        rgba.a < 0.15 ||
        (rgba.r >= 245 && rgba.g >= 245 && rgba.b >= 245) ||
        getRelativeLuminance(rgba) < 0.09;

      if (isTransparentOrWhiteOrDark) {
        unwrapElement(mark);
      }
    });

    // Clean inline color & background styles across all elements without losing any nodes/text
    Array.from(body.querySelectorAll("*")).forEach((el) => {
      el.removeAttribute("color");
      el.removeAttribute("bgcolor");

      const style = el.getAttribute("style");
      if (!style) return;

      const markAncestor = el.closest("mark");
      const markDecls = markAncestor ? parseStyleDeclarations(markAncestor.getAttribute("style") || "") : [];
      const markBg =
        markAncestor?.getAttribute("data-color") ||
        markDecls.find((d) => d.prop.toLowerCase() === "background-color")?.value ||
        "";
      const insideLightMark = Boolean(markAncestor && isLightBackgroundColor(markBg));

      const isMarkSelf = el.tagName === "MARK";
      const nextStyle = filterStyleDeclarations(style, {
        stripAllColors: !insideLightMark,
        stripDarkColorsOnly: false,
        stripBackground: !isMarkSelf,
      });

      if (nextStyle) {
        el.setAttribute("style", nextStyle);
      } else {
        el.removeAttribute("style");
      }
    });

    if (options.unwrapSingleBlock) {
      unwrapSingleInlineBlock(body);
    }
  } else {
    // Internal Tiptap copy-paste: keep intentional accent colors, strip unreadable dark colors
    Array.from(body.querySelectorAll("*")).forEach((el) => {
      const style = el.getAttribute("style");
      if (!style) return;

      const markAncestor = el.closest("mark");
      const markDecls = markAncestor ? parseStyleDeclarations(markAncestor.getAttribute("style") || "") : [];
      const markBg =
        markAncestor?.getAttribute("data-color") ||
        markDecls.find((d) => d.prop.toLowerCase() === "background-color")?.value ||
        "";
      const selfBg =
        parseStyleDeclarations(style).find((d) => d.prop.toLowerCase() === "background-color")?.value || "";
      const hasLightBg = isLightBackgroundColor(selfBg) || (Boolean(markAncestor) && isLightBackgroundColor(markBg));

      if (hasLightBg) return;

      const nextStyle = filterStyleDeclarations(style, {
        stripDarkColorsOnly: true,
      });

      if (nextStyle) {
        el.setAttribute("style", nextStyle);
      } else {
        el.removeAttribute("style");
      }
    });
  }

  return body.innerHTML;
}

function readNextTagEnd(html: string, startIdx: number): number {
  let quote: string | null = null;
  for (let i = startIdx + 1; i < html.length; i++) {
    const ch = html[i];
    if (quote) {
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === ">") {
      return i;
    }
  }
  return -1;
}

/**
 * Lossless SSR/display scrubber for stored HTML content on the dark-mode public blog page.
 * Strips ONLY unreadable dark inline `color` values when not inside a light-background
 * `<mark>` or element, leaving all text, structure, links, images, and bright accent colors intact.
 */
export function sanitizeDarkTextColorsForDisplay(html: string): string {
  if (!html) return html;

  let result = "";
  let i = 0;
  const lightMarkStack: boolean[] = [];

  while (i < html.length) {
    const lt = html.indexOf("<", i);
    if (lt === -1) {
      result += html.slice(i);
      break;
    }

    if (lt > i) {
      result += html.slice(i, lt);
    }

    // Preserve HTML comments / doctypes untouched
    if (html.startsWith("<!--", lt)) {
      const commentEnd = html.indexOf("-->", lt + 4);
      if (commentEnd === -1) {
        result += html.slice(lt);
        break;
      }
      result += html.slice(lt, commentEnd + 3);
      i = commentEnd + 3;
      continue;
    }

    const gt = readNextTagEnd(html, lt);
    if (gt === -1) {
      result += html.slice(lt);
      break;
    }

    const rawTag = html.slice(lt, gt + 1);
    const tagNameMatch = rawTag.match(/^<\s*(\/?)\s*([a-zA-Z][a-zA-Z0-9-]*)/);
    if (!tagNameMatch) {
      result += rawTag;
      i = gt + 1;
      continue;
    }

    const isClosing = tagNameMatch[1] === "/";
    const tagName = tagNameMatch[2].toLowerCase();
    const isSelfClosing = rawTag.endsWith("/>");

    if (tagName === "mark") {
      if (isClosing) {
        lightMarkStack.pop();
        result += rawTag;
        i = gt + 1;
        continue;
      }
    } else if (isClosing) {
      result += rawTag;
      i = gt + 1;
      continue;
    }

    // Check style="..." and color="..." on opening tag
    let updatedTag = rawTag;
    const styleAttrMatch = rawTag.match(/(^|\s)style\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    const dataColorMatch = rawTag.match(/(?:^|\s)data-color\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    const styleVal = styleAttrMatch ? (styleAttrMatch[2] ?? styleAttrMatch[3] ?? "") : "";
    const styleDecls = styleVal ? parseStyleDeclarations(styleVal) : [];
    const selfBgVal =
      (tagName === "mark" ? (dataColorMatch?.[1] ?? dataColorMatch?.[2] ?? "") : "") ||
      styleDecls.find((d) => {
        const p = d.prop.toLowerCase();
        return p === "background-color" || p === "background";
      })?.value ||
      "";
    const selfHasLightBg = isLightBackgroundColor(selfBgVal);

    if (tagName === "mark" && !isSelfClosing) {
      lightMarkStack.push(selfHasLightBg);
    }

    const insideLightMark = lightMarkStack.some(Boolean);
    const preserveDarkText = selfHasLightBg || insideLightMark;

    if (!preserveDarkText) {
      if (tagName === "font") {
        const fontColorMatch = updatedTag.match(/(\s)color\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
        const fontColorVal = fontColorMatch ? (fontColorMatch[2] ?? fontColorMatch[3] ?? fontColorMatch[4] ?? "") : "";
        if (fontColorVal && isUnreadableDarkColor(fontColorVal)) {
          updatedTag = updatedTag.replace(/\s+color\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/i, "");
        }
      }

      if (styleAttrMatch && styleVal) {
        const nextStyle = filterStyleDeclarations(styleVal, {
          stripDarkColorsOnly: true,
        });
        if (nextStyle !== styleVal) {
          if (nextStyle) {
            const quoteChar = styleAttrMatch[2] !== undefined ? '"' : "'";
            updatedTag = updatedTag.replace(
              /(^|\s)style\s*=\s*(?:"[^"]*"|'[^']*')/i,
              `$1style=${quoteChar}${nextStyle}${quoteChar}`
            );
          } else {
            updatedTag = updatedTag.replace(/\s+style\s*=\s*(?:"[^"]*"|'[^']*')/i, "");
          }
        }
      }
    }

    result += updatedTag;
    i = gt + 1;
  }

  return result;
}
