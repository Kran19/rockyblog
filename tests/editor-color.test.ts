import test from "node:test"
import assert from "node:assert/strict"
import {
  filterStyleDeclarations,
  hasSemanticRichFormatting,
  isLightBackgroundColor,
  isUnreadableDarkColor,
  parseCssColorToRgba,
  rgbToHex,
  sanitizeDarkTextColorsForDisplay,
  sanitizePastedHtml,
} from "../src/lib/editor-color"

test("isUnreadableDarkColor flags black, dark gray, system keywords, and transparent colors while preserving visible accent colors", () => {
  // Unreadable dark / black / reset values
  assert.equal(isUnreadableDarkColor("#000"), true)
  assert.equal(isUnreadableDarkColor("#000000"), true)
  assert.equal(isUnreadableDarkColor("#111827"), true)
  assert.equal(isUnreadableDarkColor("#202124"), true)
  assert.equal(isUnreadableDarkColor("#374151"), true)
  assert.equal(isUnreadableDarkColor("#555555"), true)
  assert.equal(isUnreadableDarkColor("rgb(0, 0, 0)"), true)
  assert.equal(isUnreadableDarkColor("rgb(0 0 0 / 87%)"), true)
  assert.equal(isUnreadableDarkColor("rgba(13, 13, 13, 1)"), true)
  assert.equal(isUnreadableDarkColor("rgba(255, 255, 255, 0)"), true)
  assert.equal(isUnreadableDarkColor("hsl(0, 0%, 0%)"), true)
  assert.equal(isUnreadableDarkColor("oklch(0.145 0 0)"), true)
  assert.equal(isUnreadableDarkColor("black"), true)
  assert.equal(isUnreadableDarkColor("windowtext"), true)
  assert.equal(isUnreadableDarkColor("inherit"), true)
  assert.equal(isUnreadableDarkColor("var(--foreground)"), true)

  // Visible / intentional colors must NEVER be flagged as unreadable dark
  assert.equal(isUnreadableDarkColor("#ffffff"), false)
  assert.equal(isUnreadableDarkColor("rgb(255, 255, 255)"), false)
  assert.equal(isUnreadableDarkColor("#10b981"), false) // emerald
  assert.equal(isUnreadableDarkColor("#f59e0b"), false) // amber
  assert.equal(isUnreadableDarkColor("#ef4444"), false) // red
  assert.equal(isUnreadableDarkColor("#dc2626"), false) // red-600
  assert.equal(isUnreadableDarkColor("#2563eb"), false) // blue-600
  assert.equal(isUnreadableDarkColor("#3b82f6"), false) // blue-500
  assert.equal(isUnreadableDarkColor("oklch(0.985 0 0)"), false)
  assert.equal(isUnreadableDarkColor(null), false)
  assert.equal(isUnreadableDarkColor(""), false)
})

test("parseCssColorToRgba and rgbToHex normalize all CSS color formats with white default", () => {
  assert.deepEqual(parseCssColorToRgba("#000"), { r: 0, g: 0, b: 0, a: 1 })
  assert.deepEqual(parseCssColorToRgba("rgb(16, 185, 129)"), { r: 16, g: 185, b: 129, a: 1 })
  assert.deepEqual(parseCssColorToRgba("rgb(255 255 255 / 100%)"), { r: 255, g: 255, b: 255, a: 1 })
  assert.equal(rgbToHex(undefined), "#ffffff")
  assert.equal(rgbToHex(""), "#ffffff")
  assert.equal(rgbToHex("rgb(16, 185, 129)"), "#10b981")
  assert.equal(rgbToHex("#abc"), "#aabbcc")
})

test("isLightBackgroundColor distinguishes highlight/light surfaces from dark or transparent backgrounds", () => {
  assert.equal(isLightBackgroundColor("#ffcc00"), true)
  assert.equal(isLightBackgroundColor("#ffffff"), true)
  assert.equal(isLightBackgroundColor("yellow"), true)
  assert.equal(isLightBackgroundColor("transparent"), false)
  assert.equal(isLightBackgroundColor("rgba(0, 0, 0, 0)"), false)
  assert.equal(isLightBackgroundColor("#0a0a0a"), false)
})

test("filterStyleDeclarations preserves bold, italic, alignment, and geometry while stripping color/background", () => {
  const input = "font-weight: 700; color: rgb(0, 0, 0); background-color: rgb(255, 255, 255); text-align: center"
  const externalCleaned = filterStyleDeclarations(input, {
    stripAllColors: true,
    stripBackground: true,
  })
  assert.equal(externalCleaned, "font-weight: 700; text-align: center")

  const accentPreserved = filterStyleDeclarations("color: #10b981; font-style: italic", {
    stripDarkColorsOnly: true,
  })
  assert.equal(accentPreserved, "color: #10b981; font-style: italic")
})

test("hasSemanticRichFormatting distinguishes plain single-line text from links, bold, images, and internal slices", () => {
  assert.equal(hasSemanticRichFormatting('<p style="color: rgb(0, 0, 0)">Just plain text</p>'), false)
  assert.equal(hasSemanticRichFormatting('<span style="color: #000; font-weight: 400">Plain Docs text</span>'), false)
  assert.equal(hasSemanticRichFormatting('<p><a href="https://stock-247.com">Stock247</a></p>'), true)
  assert.equal(hasSemanticRichFormatting('<p><strong>Bold</strong></p>'), true)
  assert.equal(hasSemanticRichFormatting('<span style="font-weight: 700">Google Docs Bold</span>'), true)
  assert.equal(hasSemanticRichFormatting('<img src="/uploads/chart.png" />'), true)
  assert.equal(hasSemanticRichFormatting('<div data-pm-slice="1 1 []">Slice</div>'), true)
})

test("sanitizeDarkTextColorsForDisplay removes unreadable black/dark text colors without any content, link, image, or accent color loss", () => {
  const dirtyHtml = [
    '<h2>Market Overview</h2>',
    '<p style="color: rgb(0, 0, 0); text-align: justify">',
    '<span style="color: #000000">Black copied paragraph</span> ',
    '<strong style="color: #202124">Dark Google Docs bold</strong> ',
    '<font color="#000000" size="3">Legacy font tag</font> ',
    '<span style="color: #10b981">Emerald profit highlight</span> ',
    '<a href="https://stock-247.com/blog/guide" title="a > b">Read More</a>',
    '</p>',
    '<p><mark data-color="#ffcc00" style="background-color: #ffcc00; color: inherit"><span style="color: #000000">Readable black inside yellow highlight</span></mark></p>',
    '<figure style="width:100%;display:flex;justify-content:center;"><img src="/uploads/test.webp" alt="Chart"></figure>',
  ].join("")

  const cleaned = sanitizeDarkTextColorsForDisplay(dirtyHtml)

  // Every piece of text, structure, link, image, alignment, and bright accent color MUST be preserved!
  assert.ok(cleaned.includes("<h2>Market Overview</h2>"))
  assert.ok(cleaned.includes("Black copied paragraph"))
  assert.ok(cleaned.includes("Dark Google Docs bold"))
  assert.ok(cleaned.includes("Legacy font tag"))
  assert.ok(cleaned.includes('style="color: #10b981"'))
  assert.ok(cleaned.includes('href="https://stock-247.com/blog/guide" title="a > b"'))
  assert.ok(cleaned.includes("text-align: justify"))
  assert.ok(cleaned.includes('<img src="/uploads/test.webp" alt="Chart">'))

  // Unreadable black colors outside light highlights MUST be stripped
  assert.ok(!cleaned.includes("rgb(0, 0, 0)"))
  assert.ok(!cleaned.includes("#202124"))
  assert.ok(!cleaned.includes('color="#000000"'))

  // Dark text inside bright yellow <mark> highlight MUST stay readable
  assert.ok(cleaned.includes('style="color: #000000">Readable black inside yellow highlight</span>'))
})

test("sanitizePastedHtml cleans external Docs/ChatGPT/Word HTML in browser-like DOMParser environment when available", () => {
  // Node environment without DOMParser returns HTML safely without throwing or losing content
  const sample = '<p style="color: rgb(0, 0, 0)">Hello</p>'
  assert.equal(sanitizePastedHtml(sample), sample)
})

test("sanitizeDarkTextColorsForDisplay preserves all complex blocks, entities, attributes, and multilingual text with zero data loss", () => {
  const complexHtml = [
    '<!-- comment preserved -->',
    '<h1 data-style="color: black">Title &amp; Insights &lt;2026&gt;</h1>',
    '<blockquote><p style="color: #000000">Quote in Hindi: शेयर बाजार अपडेट</p></blockquote>',
    '<ul><li><p style="color: rgb(17, 24, 39)">Bullet 1</p></li></ul>',
    '<ol><li><p style="color: windowtext">Numbered 1</p></li></ol>',
    '<table><thead><tr><th style="color:#000">Ticker</th></tr></thead><tbody><tr><td style="color:#111">RELIANCE</td></tr></tbody></table>',
    '<pre><code style="color:#000">const price = 2500;</code></pre>',
  ].join("")

  const cleaned = sanitizeDarkTextColorsForDisplay(complexHtml)

  assert.ok(cleaned.includes("<!-- comment preserved -->"))
  assert.ok(cleaned.includes('data-style="color: black"'))
  assert.ok(cleaned.includes("Title &amp; Insights &lt;2026&gt;"))
  assert.ok(cleaned.includes("Quote in Hindi: शेयर बाजार अपडेट"))
  assert.ok(cleaned.includes("Bullet 1"))
  assert.ok(cleaned.includes("Numbered 1"))
  assert.ok(cleaned.includes("RELIANCE"))
  assert.ok(cleaned.includes("const price = 2500;"))
  assert.ok(!cleaned.includes('style="color: #000000"'))
  assert.ok(!cleaned.includes('style="color: rgb(17, 24, 39)"'))
  assert.ok(!cleaned.includes('style="color: windowtext"'))
  assert.ok(!cleaned.includes('style="color:#000"'))
  assert.ok(!cleaned.includes('style="color:#111"'))
})
