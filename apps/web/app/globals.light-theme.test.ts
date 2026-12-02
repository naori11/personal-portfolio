import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

interface RgbColor {
  r: number;
  g: number;
  b: number;
  inGamut: boolean;
}

function readGlobalsCss(): string {
  return readFileSync(resolve(process.cwd(), "app/globals.css"), "utf8");
}

function extractLightBlock(css: string): string {
  const match = css.match(/:root\.light\s*\{([\s\S]*?)\n\}/);
  if (!match?.[1]) {
    throw new Error("Could not find :root.light block in app/globals.css");
  }
  return match[1];
}

function parseTokenValue(block: string, token: string): string {
  const regex = new RegExp(`--${token}\\s*:\\s*([^;]+);`);
  const match = block.match(regex);
  if (!match?.[1]) {
    throw new Error(`Missing token --${token} in :root.light`);
  }
  return match[1]
    .trim()
    .replace(/\s+/g, " ")
    .replace(/\(\s+/g, "(")
    .replace(/\s+\)/g, ")");
}

function oklchStringToRgb(raw: string): RgbColor {
  const match = raw.match(/^oklch\(\s*([\d.]+)%\s+([\d.]+)\s+([\d.]+)\s*\)$/i);
  if (!match) {
    throw new Error(`Expected oklch(L% C H) token, received: ${raw}`);
  }
  const L = Number(match[1]) / 100;
  const C = Number(match[2]);
  const hDeg = Number(match[3]);
  const hRad = (hDeg * Math.PI) / 180;
  const a = C * Math.cos(hRad);
  const b = C * Math.sin(hRad);

  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  const rLin = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const gLin = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const bLin = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;

  const toSrgb = (channel: number) => {
    const clamped = Math.max(0, Math.min(1, channel));
    return clamped <= 0.0031308
      ? 12.92 * clamped
      : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
  };

  return {
    r: Math.round(toSrgb(rLin) * 255),
    g: Math.round(toSrgb(gLin) * 255),
    b: Math.round(toSrgb(bLin) * 255),
    inGamut:
      rLin >= -0.001 &&
      rLin <= 1.001 &&
      gLin >= -0.001 &&
      gLin <= 1.001 &&
      bLin >= -0.001 &&
      bLin <= 1.001,
  };
}

function hexToRgb(hex: string): RgbColor {
  const clean = hex.replace("#", "");
  if (!/^[0-9a-f]{6}$/i.test(clean)) {
    throw new Error(`Expected 6-digit hex color, received: ${hex}`);
  }
  return {
    r: Number.parseInt(clean.slice(0, 2), 16),
    g: Number.parseInt(clean.slice(2, 4), 16),
    b: Number.parseInt(clean.slice(4, 6), 16),
    inGamut: true,
  };
}

function relativeLuminance({ r, g, b }: RgbColor): number {
  const linearize = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

function contrastRatio(c1: RgbColor, c2: RgbColor): number {
  const l1 = relativeLuminance(c1);
  const l2 = relativeLuminance(c2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

describe(":root.light Architectural Paper & Midnight Ink palette", () => {
  it("uses cool-slate surfaces (hue 265) lighter on background than card and keeps every OKLCH token in sRGB gamut", () => {
    const lightBlock = extractLightBlock(readGlobalsCss());

    const oklchTokens = [
      "background",
      "foreground",
      "card",
      "card-foreground",
      "popover",
      "popover-foreground",
      "primary",
      "primary-foreground",
      "primary-hover",
      "secondary",
      "secondary-foreground",
      "muted",
      "muted-foreground",
      "accent",
      "accent-foreground",
      "destructive",
      "border",
      "input",
      "ring",
      "tertiary",
    ] as const;

    const parsed: Record<string, RgbColor> = {};
    for (const token of oklchTokens) {
      const rgb = oklchStringToRgb(parseTokenValue(lightBlock, token));
      expect(rgb.inGamut, `--${token} must be in sRGB gamut`).toBe(true);
      parsed[token] = rgb;
    }

    expect(relativeLuminance(parsed.background!)).toBeGreaterThan(
      relativeLuminance(parsed.card!),
    );

    const bgValue = parseTokenValue(lightBlock, "background");
    const cardValue = parseTokenValue(lightBlock, "card");
    const primaryValue = parseTokenValue(lightBlock, "primary");
    expect(bgValue).toBe("oklch(98.5% 0.002 265)");
    expect(cardValue).toBe("oklch(95.5% 0.008 265)");
    expect(primaryValue).toBe("oklch(45% 0.185 292)");
  });

  it("satisfies WCAG AA contrast across light-mode text, actions, inputs, and accents", () => {
    const lightBlock = extractLightBlock(readGlobalsCss());
    const bg = oklchStringToRgb(parseTokenValue(lightBlock, "background"));
    const fg = oklchStringToRgb(parseTokenValue(lightBlock, "foreground"));
    const card = oklchStringToRgb(parseTokenValue(lightBlock, "card"));
    const popover = oklchStringToRgb(parseTokenValue(lightBlock, "popover"));
    const popoverFg = oklchStringToRgb(
      parseTokenValue(lightBlock, "popover-foreground"),
    );
    const accent = oklchStringToRgb(parseTokenValue(lightBlock, "accent"));
    const accentFg = oklchStringToRgb(
      parseTokenValue(lightBlock, "accent-foreground"),
    );
    const secondary = oklchStringToRgb(
      parseTokenValue(lightBlock, "secondary"),
    );
    const secondaryFg = oklchStringToRgb(
      parseTokenValue(lightBlock, "secondary-foreground"),
    );
    const mutedFg = oklchStringToRgb(
      parseTokenValue(lightBlock, "muted-foreground"),
    );
    const primary = oklchStringToRgb(parseTokenValue(lightBlock, "primary"));
    const primaryFg = oklchStringToRgb(
      parseTokenValue(lightBlock, "primary-foreground"),
    );
    const primaryHover = oklchStringToRgb(
      parseTokenValue(lightBlock, "primary-hover"),
    );
    const tertiary = oklchStringToRgb(parseTokenValue(lightBlock, "tertiary"));
    const destructive = oklchStringToRgb(
      parseTokenValue(lightBlock, "destructive"),
    );
    const input = oklchStringToRgb(parseTokenValue(lightBlock, "input"));
    const accentGold = hexToRgb(parseTokenValue(lightBlock, "accent-gold"));

    expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(fg, card)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(popoverFg, popover)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(accentFg, accent)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(mutedFg, bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(mutedFg, card)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(secondaryFg, secondary)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(primary, bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(primary, card)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(primaryFg, primary)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(primaryFg, primaryHover)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(tertiary, secondary)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(destructive, card)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(accentGold, card)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(input, card)).toBeGreaterThanOrEqual(3.0);
    expect(contrastRatio(input, bg)).toBeGreaterThanOrEqual(3.0);
  });

  it("defines the pre-hydration intro cover rule without hiding content permanently", () => {
    const css = readGlobalsCss();
    const introCoverMatch = css.match(
      /html\[data-intro="pending"\]\s*body::before\s*\{([\s\S]*?)\}/,
    );
    expect(introCoverMatch?.[1]).toBeDefined();
    const introCoverBlock = introCoverMatch![1];
    expect(introCoverBlock).toContain("background: var(--background);");
    expect(introCoverBlock).toContain("z-index: 55;");
    expect(css).not.toContain("visibility: hidden");
  });
});
