// =====================================================================
// BSAP — Bioinformatics Sequence Alignment Analysis Platform
// Slide deck builder (modern academic, navy/teal)
// =====================================================================
const pptxgen = require("pptxgenjs");

const OUT = process.argv[2] || "BSAP_Presentation.pptx";
const FIG = (name) => `/sessions/trusting-magical-mccarthy/mnt/outputs/figs/${name}.png`;

// ---------- Palette ----------
const NAVY      = "0B1E3C"; // deepest — dark slide bg
const NAVY_2    = "0F2A5C"; // navy alt
const PRIMARY   = "065A82"; // deep blue
const TEAL      = "1C7293"; // teal
const ACCENT    = "14B8A6"; // mint accent
const ACCENT_2  = "5EEAD4"; // soft accent
const INK       = "0F172A"; // body text on light
const SUB       = "475569"; // muted
const FAINT     = "94A3B8"; // very muted
const SURFACE   = "F1F5F9"; // light card
const SURFACE_2 = "E2E8F0"; // hairline
const WHITE     = "FFFFFF";

const F_HEAD = "Cambria";
const F_BODY = "Calibri";
const F_MONO = "Courier New";

// ---------- Setup ----------
const pres = new pptxgen();
pres.layout  = "LAYOUT_WIDE"; // 13.333 x 7.5
pres.author  = "Divyansh Goyal";
pres.title   = "Bioinformatics Sequence Alignment Analysis Platform";
pres.company = "Dr. Akhilesh Das Gupta Institute of Professional Studies, GGSIPU";

const SW = 13.333, SH = 7.5;

// ---------- Helpers ----------
function shadow() {
  return { type: "outer", color: "0B1E3C", blur: 12, offset: 3, angle: 90, opacity: 0.12 };
}
function softShadow() {
  return { type: "outer", color: "0B1E3C", blur: 8, offset: 2, angle: 90, opacity: 0.08 };
}

function addHeader(slide, eyebrow, title) {
  // eyebrow
  slide.addText(eyebrow.toUpperCase(), {
    x: 0.6, y: 0.45, w: 12, h: 0.32,
    fontFace: F_BODY, fontSize: 11, bold: true,
    color: TEAL, charSpacing: 4, margin: 0,
  });
  // title
  slide.addText(title, {
    x: 0.6, y: 0.78, w: 12.1, h: 0.85,
    fontFace: F_HEAD, fontSize: 30, bold: true,
    color: INK, margin: 0,
  });
  // accent square motif (small teal mark in top-right)
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 12.5, y: 0.5, w: 0.28, h: 0.28,
    fill: { color: ACCENT }, line: { color: ACCENT, width: 0 },
  });
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 12.85, y: 0.5, w: 0.08, h: 0.28,
    fill: { color: PRIMARY }, line: { color: PRIMARY, width: 0 },
  });
}

function addFooter(slide, pageNum, totalPages) {
  // thin top border above footer line
  slide.addShape(pres.shapes.LINE, {
    x: 0.6, y: 7.05, w: 12.1, h: 0,
    line: { color: SURFACE_2, width: 0.75 },
  });
  slide.addText("BSAP  ·  Bioinformatics Sequence Alignment Analysis Platform", {
    x: 0.6, y: 7.12, w: 8, h: 0.3,
    fontFace: F_BODY, fontSize: 9, color: SUB, margin: 0,
  });
  slide.addText(`Divyansh Goyal  ·  ${pageNum} / ${totalPages}`, {
    x: 8.6, y: 7.12, w: 4.1, h: 0.3,
    fontFace: F_BODY, fontSize: 9, color: SUB, align: "right", margin: 0,
  });
}

// Small icon-circle + label (motif)
function addIconChip(slide, x, y, glyph, color) {
  slide.addShape(pres.shapes.OVAL, {
    x, y, w: 0.42, h: 0.42,
    fill: { color }, line: { color, width: 0 },
  });
  slide.addText(glyph, {
    x, y, w: 0.42, h: 0.42,
    fontFace: F_HEAD, fontSize: 14, bold: true,
    color: WHITE, align: "center", valign: "middle", margin: 0,
  });
}

// ---------- Total page count ----------
const TOTAL = 16;

// =====================================================================
// SLIDE 1 — Title (dark)
// =====================================================================
{
  const s = pres.addSlide();
  s.background = { color: NAVY };

  // diagonal accent strip
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 0, w: 0.28, h: SH,
    fill: { color: ACCENT }, line: { color: ACCENT, width: 0 },
  });
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.36, y: 0, w: 0.08, h: SH,
    fill: { color: TEAL }, line: { color: TEAL, width: 0 },
  });

  // eyebrow
  s.addText("INTERNSHIP PROJECT REPORT  ·  2022–26", {
    x: 0.95, y: 1.05, w: 11, h: 0.36,
    fontFace: F_BODY, fontSize: 12, bold: true,
    color: ACCENT_2, charSpacing: 6, margin: 0,
  });

  // title
  s.addText("Bioinformatics Sequence\nAlignment Analysis Platform", {
    x: 0.95, y: 1.55, w: 11.5, h: 2.0,
    fontFace: F_HEAD, fontSize: 48, bold: true,
    color: WHITE, lineSpacingMultiple: 1.05, margin: 0,
  });

  // subtitle
  s.addText("A unified browser-based dashboard for WebGL-accelerated MSA visualisation, real-time statistical analysis, and data-grounded LLM interpretation.", {
    x: 0.95, y: 3.65, w: 11.5, h: 1.0,
    fontFace: F_BODY, fontSize: 16, italic: true,
    color: "CBD5E1", margin: 0,
  });

  // separator line
  s.addShape(pres.shapes.LINE, {
    x: 0.95, y: 4.85, w: 5, h: 0,
    line: { color: ACCENT, width: 1.5 },
  });

  // author block — two columns
  s.addText([
    { text: "PRESENTED BY", options: { fontSize: 10, bold: true, color: ACCENT_2, charSpacing: 4, breakLine: true } },
    { text: "Divyansh Goyal", options: { fontSize: 22, bold: true, color: WHITE, fontFace: F_HEAD, breakLine: true } },
    { text: "Enrolment No. 03315611622", options: { fontSize: 12, color: "CBD5E1" } },
  ], { x: 0.95, y: 5.1, w: 5.5, h: 1.4, fontFace: F_BODY, margin: 0 });

  s.addText([
    { text: "SUPERVISOR", options: { fontSize: 10, bold: true, color: ACCENT_2, charSpacing: 4, breakLine: true } },
    { text: "Mr. Rishabh Jain", options: { fontSize: 22, bold: true, color: WHITE, fontFace: F_HEAD, breakLine: true } },
    { text: "T&P Coordinator", options: { fontSize: 12, color: "CBD5E1" } },
  ], { x: 6.65, y: 5.1, w: 5.5, h: 1.4, fontFace: F_BODY, margin: 0 });

  // bottom institution
  s.addText("Department of Artificial Intelligence and Machine Learning  ·  Dr. Akhilesh Das Gupta Institute of Professional Studies", {
    x: 0.95, y: 6.85, w: 11.5, h: 0.3,
    fontFace: F_BODY, fontSize: 11, color: "94A3B8", margin: 0,
  });
  s.addText("Affiliated to Guru Gobind Singh Indraprastha University, Delhi", {
    x: 0.95, y: 7.12, w: 11.5, h: 0.3,
    fontFace: F_BODY, fontSize: 10, italic: true, color: "64748B", margin: 0,
  });
}

// =====================================================================
// SLIDE 2 — Background & Motivation
// =====================================================================
{
  const s = pres.addSlide();
  s.background = { color: WHITE };
  addHeader(s, "Chapter 1 — Introduction", "Why this project, and why now?");

  // Left column — narrative
  s.addText([
    { text: "Comparative genomics rests on the ", options: { color: INK, breakLine: false } },
    { text: "Multiple Sequence Alignment", options: { color: PRIMARY, bold: true, breakLine: false } },
    { text: " (MSA): a row-and-column matrix that exposes conserved residues, indels, and homology across species.", options: { color: INK, breakLine: true } },
    { text: " ", options: { fontSize: 6, breakLine: true } },
    { text: "Yet for non-specialists the workflow is fragmented — desktop-only viewers (Jalview, MEGA), visualisation divorced from analysis, opaque statistics, and a stubborn cognitive gap between an accession code and the organism it came from.", options: { color: SUB, italic: true } },
  ], {
    x: 0.6, y: 1.85, w: 6.6, h: 2.8,
    fontFace: F_BODY, fontSize: 15, lineSpacingMultiple: 1.25, margin: 0,
  });

  // Trend callout block
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.6, y: 4.95, w: 6.6, h: 1.85,
    fill: { color: SURFACE }, line: { color: SURFACE_2, width: 0.5 },
  });
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.6, y: 4.95, w: 0.08, h: 1.85,
    fill: { color: ACCENT }, line: { color: ACCENT, width: 0 },
  });
  s.addText("Three converging trends make BSAP feasible today", {
    x: 0.95, y: 5.05, w: 6.1, h: 0.4,
    fontFace: F_HEAD, fontSize: 14, bold: true, color: INK, margin: 0,
  });
  s.addText([
    { text: "Exponential growth of UniProt / GenBank sequence repositories", options: { bullet: true, breakLine: true } },
    { text: "Dash + Dash Bio bring WebGL-accelerated scientific viz to the browser", options: { bullet: true, breakLine: true } },
    { text: "Hosted LLMs (Groq, sub-second TTFT) make natural-language interpretation practical", options: { bullet: true } },
  ], {
    x: 0.95, y: 5.45, w: 6.1, h: 1.3,
    fontFace: F_BODY, fontSize: 12, color: INK, paraSpaceAfter: 4, margin: 0,
  });

  // Right column — three stats cards
  const cards = [
    { num: "34", label: "Vertebrate p53 sequences", sub: "426 aligned columns" },
    { num: "14", label: "MSA colorscales supported", sub: "Clustal · Zappo · Taylor · …" },
    { num: "8", label: "Single-responsibility modules", sub: "≤ 300 lines each" },
  ];
  cards.forEach((c, i) => {
    const cx = 7.6, cy = 1.85 + i * 1.7, cw = 5.2, ch = 1.5;
    s.addShape(pres.shapes.RECTANGLE, {
      x: cx, y: cy, w: cw, h: ch,
      fill: { color: WHITE }, line: { color: SURFACE_2, width: 0.75 },
      shadow: softShadow(),
    });
    s.addShape(pres.shapes.RECTANGLE, {
      x: cx, y: cy, w: 0.08, h: ch,
      fill: { color: PRIMARY }, line: { color: PRIMARY, width: 0 },
    });
    s.addText(c.num, {
      x: cx + 0.25, y: cy + 0.1, w: 1.6, h: 1.3,
      fontFace: F_HEAD, fontSize: 56, bold: true, color: PRIMARY,
      valign: "middle", margin: 0,
    });
    s.addText(c.label, {
      x: cx + 2.0, y: cy + 0.25, w: 3.0, h: 0.5,
      fontFace: F_HEAD, fontSize: 14, bold: true, color: INK,
      valign: "middle", margin: 0,
    });
    s.addText(c.sub, {
      x: cx + 2.0, y: cy + 0.75, w: 3.0, h: 0.4,
      fontFace: F_BODY, fontSize: 11, color: SUB, italic: true,
      valign: "middle", margin: 0,
    });
  });

  addFooter(s, 2, TOTAL);
}

// =====================================================================
// SLIDE 3 — The Problem (4 pain points)
// =====================================================================
{
  const s = pres.addSlide();
  s.background = { color: WHITE };
  addHeader(s, "Chapter 2 — Problem Statement", "Four frictions in current MSA workflows");

  const items = [
    { id: "P1", title: "Desktop-only tooling", body: "Jalview and MEGA-X require installs, periodic updates, and platform-specific config — a real barrier for clinicians, ecologists, and students." },
    { id: "P2", title: "Viz divorced from analysis", body: "Browser viewers display sequences but do not compute conservation, gaps, or composition. Users round-trip through scripts, risking file-drift errors." },
    { id: "P3", title: "No interpretive layer", body: "What does a Shannon-entropy score of 0.34 mean biologically? Tools assume expertise that non-specialists don't have." },
    { id: "P4", title: "Rows divorced from biology", body: "P53_TUPBE is the tree shrew. P53_ORYLA is the Japanese rice fish. The accession code hides the organism." },
  ];

  const startX = 0.6, startY = 1.85, gapX = 0.25, gapY = 0.25;
  const cw = (12.1 - gapX) / 2, ch = (5.0 - gapY) / 2;

  items.forEach((it, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const cx = startX + col * (cw + gapX);
    const cy = startY + row * (ch + gapY);

    s.addShape(pres.shapes.RECTANGLE, {
      x: cx, y: cy, w: cw, h: ch,
      fill: { color: WHITE }, line: { color: SURFACE_2, width: 0.75 },
      shadow: softShadow(),
    });
    // accent strip
    s.addShape(pres.shapes.RECTANGLE, {
      x: cx, y: cy, w: cw, h: 0.08,
      fill: { color: PRIMARY }, line: { color: PRIMARY, width: 0 },
    });
    // id badge
    s.addShape(pres.shapes.OVAL, {
      x: cx + 0.35, y: cy + 0.35, w: 0.55, h: 0.55,
      fill: { color: PRIMARY }, line: { color: PRIMARY, width: 0 },
    });
    s.addText(it.id, {
      x: cx + 0.35, y: cy + 0.35, w: 0.55, h: 0.55,
      fontFace: F_HEAD, fontSize: 13, bold: true, color: WHITE,
      align: "center", valign: "middle", margin: 0,
    });
    s.addText(it.title, {
      x: cx + 1.05, y: cy + 0.35, w: cw - 1.4, h: 0.55,
      fontFace: F_HEAD, fontSize: 18, bold: true, color: INK,
      valign: "middle", margin: 0,
    });
    s.addText(it.body, {
      x: cx + 0.35, y: cy + 1.05, w: cw - 0.7, h: ch - 1.25,
      fontFace: F_BODY, fontSize: 12, color: SUB,
      lineSpacingMultiple: 1.3, margin: 0,
    });
  });

  addFooter(s, 3, TOTAL);
}

// =====================================================================
// SLIDE 4 — Objectives O1–O6
// =====================================================================
{
  const s = pres.addSlide();
  s.background = { color: WHITE };
  addHeader(s, "Chapter 2 — Problem Statement", "Project objectives");

  const objs = [
    { id: "O1", t: "Zero-install dashboard", d: "Browser-based, responsive at ~50 sequences × ~500 columns." },
    { id: "O2", t: "High-fidelity viewer", d: "14 colorscales; heatmap minimap and slider overview modes." },
    { id: "O3", t: "Real-time stats engine", d: "Shannon entropy, MLE conservation, gaps, AA composition by class." },
    { id: "O4", t: "Data-grounded AI", d: "Groq + LLaMA 3.1 8B Instant, prompted from live alignment statistics." },
    { id: "O5", t: "Species-context layer", d: "Wikipedia thumbnail + summary for each organism in the dataset." },
    { id: "O6", t: "Portfolio-grade UI", d: "Custom branding; no third-party framework chrome visible." },
  ];

  const cols = 3, rows = 2;
  const x0 = 0.6, y0 = 1.85;
  const gx = 0.25, gy = 0.3;
  const cw = (12.1 - gx * (cols - 1)) / cols;
  const ch = (4.85 - gy * (rows - 1)) / rows;

  objs.forEach((o, i) => {
    const c = i % cols, r = Math.floor(i / cols);
    const cx = x0 + c * (cw + gx), cy = y0 + r * (ch + gy);

    s.addShape(pres.shapes.RECTANGLE, {
      x: cx, y: cy, w: cw, h: ch,
      fill: { color: SURFACE }, line: { color: SURFACE_2, width: 0.5 },
    });
    // big number on left
    s.addText(o.id, {
      x: cx + 0.25, y: cy + 0.25, w: 1.0, h: 0.9,
      fontFace: F_HEAD, fontSize: 32, bold: true, color: TEAL,
      valign: "middle", margin: 0,
    });
    // title
    s.addText(o.t, {
      x: cx + 1.35, y: cy + 0.25, w: cw - 1.55, h: 0.55,
      fontFace: F_HEAD, fontSize: 15, bold: true, color: INK,
      valign: "middle", margin: 0,
    });
    // body
    s.addText(o.d, {
      x: cx + 1.35, y: cy + 0.85, w: cw - 1.55, h: ch - 1.0,
      fontFace: F_BODY, fontSize: 11.5, color: SUB,
      lineSpacingMultiple: 1.25, margin: 0,
    });
  });

  addFooter(s, 4, TOTAL);
}

// =====================================================================
// SLIDE 5 — Contributions
// =====================================================================
{
  const s = pres.addSlide();
  s.background = { color: WHITE };
  addHeader(s, "Original Work", "Four contributions of this project");

  const contribs = [
    { n: "01", t: "Unified analytical dashboard", d: "WebGL viz + quantitative analysis + organism context + AI interpretation, in one app — no context switching." },
    { n: "02", t: "Data-grounded LLM interpretation", d: "System prompt is constructed from live alignment statistics, so responses are tethered to the loaded dataset — not the model's training data alone." },
    { n: "03", t: "Species-context layer", d: "Each sequence row links to a Wikipedia thumbnail and summary of the organism. Lowers cognitive distance from accession code to creature." },
    { n: "04", t: "Open-source, reproducible stack", d: "Python · Dash · NumPy · Bootstrap + free Groq tier. No proprietary licences. Directly deployable for educational use." },
  ];

  contribs.forEach((c, i) => {
    const cy = 1.85 + i * 1.18, cw = 12.1, ch = 1.05;
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0.6, y: cy, w: cw, h: ch,
      fill: { color: WHITE }, line: { color: SURFACE_2, width: 0.75 },
      shadow: softShadow(),
    });
    // number band
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0.6, y: cy, w: 1.4, h: ch,
      fill: { color: PRIMARY }, line: { color: PRIMARY, width: 0 },
    });
    s.addText(c.n, {
      x: 0.6, y: cy, w: 1.4, h: ch,
      fontFace: F_HEAD, fontSize: 34, bold: true, color: WHITE,
      align: "center", valign: "middle", margin: 0,
    });
    s.addText(c.t, {
      x: 2.15, y: cy + 0.1, w: 10.4, h: 0.45,
      fontFace: F_HEAD, fontSize: 17, bold: true, color: INK,
      valign: "middle", margin: 0,
    });
    s.addText(c.d, {
      x: 2.15, y: cy + 0.55, w: 10.4, h: 0.45,
      fontFace: F_BODY, fontSize: 12.5, color: SUB, italic: true,
      valign: "top", margin: 0,
    });
  });

  addFooter(s, 5, TOTAL);
}

// =====================================================================
// SLIDE 6 — System Architecture (figure)
// =====================================================================
{
  const s = pres.addSlide();
  s.background = { color: WHITE };
  addHeader(s, "Chapter 4 — Design", "Three-tier system architecture");

  // left description column
  s.addText("BSAP follows a classical three-tier architecture, instantiated entirely in Python via Dash.", {
    x: 0.6, y: 1.85, w: 4.0, h: 0.75,
    fontFace: F_BODY, fontSize: 13, italic: true, color: SUB, margin: 0,
  });

  const tiers = [
    { color: PRIMARY, t: "Presentation tier", d: "HTML/React tree assembled by Dash, styled with Bootstrap Darkly + custom CSS." },
    { color: TEAL,    t: "Application tier",  d: "Dash callbacks orchestrate parser, stats engine, Wikipedia client, and Groq client." },
    { color: ACCENT,  t: "Data + services",    d: "Curated FASTA on disk, Wikipedia REST, Groq Cloud, in-memory caches." },
  ];
  tiers.forEach((t, i) => {
    const cy = 2.75 + i * 1.25;
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0.6, y: cy, w: 4.2, h: 1.05,
      fill: { color: SURFACE }, line: { color: SURFACE_2, width: 0.5 },
    });
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0.6, y: cy, w: 0.1, h: 1.05,
      fill: { color: t.color }, line: { color: t.color, width: 0 },
    });
    s.addText(t.t, {
      x: 0.85, y: cy + 0.1, w: 3.85, h: 0.4,
      fontFace: F_HEAD, fontSize: 13, bold: true, color: INK, margin: 0,
    });
    s.addText(t.d, {
      x: 0.85, y: cy + 0.5, w: 3.85, h: 0.5,
      fontFace: F_BODY, fontSize: 10.5, color: SUB,
      lineSpacingMultiple: 1.2, margin: 0,
    });
  });

  // right — architecture figure
  s.addShape(pres.shapes.RECTANGLE, {
    x: 5.05, y: 1.85, w: 7.7, h: 5.0,
    fill: { color: WHITE }, line: { color: SURFACE_2, width: 0.75 },
    shadow: softShadow(),
  });
  s.addImage({
    path: FIG("fig_architecture"),
    x: 5.2, y: 2.0, w: 7.4, h: 4.55,
    sizing: { type: "contain", w: 7.4, h: 4.55 },
  });
  s.addText("Fig. System architecture — solid arrows denote synchronous data flow; the visual layer is rendered client-side via WebGL.", {
    x: 5.05, y: 6.85, w: 7.7, h: 0.2,
    fontFace: F_BODY, fontSize: 9, italic: true, color: SUB, align: "center", margin: 0,
  });

  addFooter(s, 6, TOTAL);
}

// =====================================================================
// SLIDE 7 — Module design (8 modules)
// =====================================================================
{
  const s = pres.addSlide();
  s.background = { color: WHITE };
  addHeader(s, "Chapter 4 — Design", "Eight single-responsibility modules");

  const mods = [
    { n: "main.py",         d: "App factory; Dash app, Darkly theme, callback registration, Flask server." },
    { n: "layout.py",       d: "Declarative layout — branded header, sticky control bar, five content tabs." },
    { n: "callbacks.py",    d: "All reactive interactivity: dataset switch, render, stats, species, chat, upload." },
    { n: "data.py",         d: "FASTA parser, Sequence/Dataset dataclasses, preset registry, upload parser." },
    { n: "stats.py",        d: "Vectorised stats: Shannon entropy, MLE conservation, gap fraction, AA composition." },
    { n: "wiki.py",         d: "Wikipedia REST client with thread-safe in-memory cache." },
    { n: "groq_client.py",  d: "Groq SDK wrapper, system-prompt builder, conversational chat." },
    { n: "assets/style.css",d: "Custom dark theme overrides, animated mark, species cards, chat bubbles." },
  ];

  const cols = 2;
  const x0 = 0.6, y0 = 1.85;
  const gx = 0.25, gy = 0.2;
  const cw = (12.1 - gx) / cols;
  const ch = (5.0 - 3 * gy) / 4;

  mods.forEach((m, i) => {
    const c = i % cols, r = Math.floor(i / cols);
    const cx = x0 + c * (cw + gx), cy = y0 + r * (ch + gy);

    s.addShape(pres.shapes.RECTANGLE, {
      x: cx, y: cy, w: cw, h: ch,
      fill: { color: WHITE }, line: { color: SURFACE_2, width: 0.5 },
    });
    s.addShape(pres.shapes.RECTANGLE, {
      x: cx, y: cy, w: 0.08, h: ch,
      fill: { color: TEAL }, line: { color: TEAL, width: 0 },
    });
    s.addText(m.n, {
      x: cx + 0.25, y: cy + 0.12, w: cw - 0.4, h: 0.4,
      fontFace: F_MONO, fontSize: 13, bold: true, color: PRIMARY, margin: 0,
    });
    s.addText(m.d, {
      x: cx + 0.25, y: cy + 0.5, w: cw - 0.4, h: ch - 0.55,
      fontFace: F_BODY, fontSize: 11, color: SUB,
      lineSpacingMultiple: 1.25, margin: 0,
    });
  });

  s.addText("All modules stay under 300 lines and depend on at most three peers — a deliberately flat dependency graph.", {
    x: 0.6, y: 6.75, w: 12.1, h: 0.25,
    fontFace: F_BODY, fontSize: 11, italic: true, color: TEAL, margin: 0,
  });

  addFooter(s, 7, TOTAL);
}

// =====================================================================
// SLIDE 8 — Statistical Engine
// =====================================================================
{
  const s = pres.addSlide();
  s.background = { color: WHITE };
  addHeader(s, "Chapter 5 — Implementation", "Statistical engine: conservation, gaps, composition");

  // Formula callout
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.6, y: 1.85, w: 6.0, h: 2.4,
    fill: { color: SURFACE }, line: { color: SURFACE_2, width: 0.5 },
  });
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.6, y: 1.85, w: 0.08, h: 2.4,
    fill: { color: ACCENT }, line: { color: ACCENT, width: 0 },
  });
  s.addText("Per-column conservation", {
    x: 0.85, y: 1.95, w: 5.6, h: 0.4,
    fontFace: F_HEAD, fontSize: 13, bold: true, color: INK, margin: 0,
  });
  s.addText("C(j) = 1 − Ĥ(j)", {
    x: 0.85, y: 2.45, w: 5.6, h: 0.7,
    fontFace: "Cambria", fontSize: 30, bold: true, italic: true,
    color: PRIMARY, margin: 0,
  });
  s.addText([
    { text: "Ĥ(j)", options: { italic: true, bold: true } },
    { text: " = Shannon entropy of non-gap residues at column j, normalised by log₂(min(20, k)). A fully conserved column scores 1; a maximally entropic column scores 0.", options: {} },
  ], {
    x: 0.85, y: 3.25, w: 5.6, h: 0.95,
    fontFace: F_BODY, fontSize: 11.5, color: SUB, lineSpacingMultiple: 1.3, margin: 0,
  });

  // Right column — properties block
  s.addText("Engine properties", {
    x: 6.85, y: 1.85, w: 5.9, h: 0.4,
    fontFace: F_HEAD, fontSize: 14, bold: true, color: INK, margin: 0,
  });
  s.addText([
    { text: "Deterministic, side-effect-free, single pass over the alignment matrix.", options: { bullet: true, breakLine: true } },
    { text: "Time complexity O(N · L) — 34 × 426 in well under 100 ms.", options: { bullet: true, breakLine: true } },
    { text: "High-conservation flag: dominant residue ≥ 90 % of non-gap positions.", options: { bullet: true, breakLine: true } },
    { text: "Composition aggregated by biochemical class (hydrophobic, polar, acidic, basic, special).", options: { bullet: true } },
  ], {
    x: 6.85, y: 2.3, w: 5.9, h: 2.0,
    fontFace: F_BODY, fontSize: 12, color: INK,
    paraSpaceAfter: 6, margin: 0,
  });

  // Bottom — empirical KPI strip
  const kpis = [
    { n: "0.528", l: "Mean conservation", sub: "p53 ClustalO" },
    { n: "12.97 %", l: "Overall gap fraction", sub: "p53 ClustalO" },
    { n: "101", l: "Columns C ≥ 0.90", sub: "DNA-binding core" },
    { n: "< 100 ms", l: "Engine runtime", sub: "34 × 426 matrix" },
  ];
  kpis.forEach((k, i) => {
    const cx = 0.6 + i * 3.075, cy = 4.55, cw = 2.9, ch = 2.3;
    s.addShape(pres.shapes.RECTANGLE, {
      x: cx, y: cy, w: cw, h: ch,
      fill: { color: NAVY }, line: { color: NAVY, width: 0 },
    });
    s.addShape(pres.shapes.RECTANGLE, {
      x: cx, y: cy, w: cw, h: 0.08,
      fill: { color: ACCENT }, line: { color: ACCENT, width: 0 },
    });
    s.addText(k.n, {
      x: cx, y: cy + 0.3, w: cw, h: 1.0,
      fontFace: F_HEAD, fontSize: 36, bold: true, color: WHITE,
      align: "center", valign: "middle", margin: 0,
    });
    s.addText(k.l, {
      x: cx, y: cy + 1.35, w: cw, h: 0.4,
      fontFace: F_BODY, fontSize: 12, bold: true, color: ACCENT_2,
      align: "center", margin: 0,
    });
    s.addText(k.sub, {
      x: cx, y: cy + 1.75, w: cw, h: 0.35,
      fontFace: F_BODY, fontSize: 10, color: "CBD5E1",
      align: "center", italic: true, margin: 0,
    });
  });

  addFooter(s, 8, TOTAL);
}

// =====================================================================
// SLIDE 9 — Data-Grounded AI Assistant
// =====================================================================
{
  const s = pres.addSlide();
  s.background = { color: WHITE };
  addHeader(s, "Chapter 5 — Implementation", "Grounding the LLM in live application state");

  // Narrative left
  s.addText([
    { text: "The novelty here is not the model — it's the ", options: { color: INK } },
    { text: "system prompt construction", options: { bold: true, color: PRIMARY } },
    { text: ".", options: { color: INK, breakLine: true } },
    { text: " ", options: { fontSize: 4, breakLine: true } },
    { text: "On every user turn, the chat callback recomputes alignment statistics, then interpolates them into the system prompt: dataset title, sequence count, alignment length, gap fraction, mean conservation, high-conservation column count, and a sample of organism names. The model is explicitly instructed to treat these values as ground truth.", options: { color: SUB, italic: true } },
  ], {
    x: 0.6, y: 1.85, w: 5.5, h: 2.6,
    fontFace: F_BODY, fontSize: 13, lineSpacingMultiple: 1.3, margin: 0,
  });

  // pipeline mini-diagram (3 nodes)
  const nodes = [
    { t: "Live stats", c: PRIMARY },
    { t: "System prompt", c: TEAL },
    { t: "Grounded reply", c: ACCENT },
  ];
  nodes.forEach((n, i) => {
    const cx = 0.6 + i * 1.95, cy = 4.65, cw = 1.7, ch = 0.7;
    s.addShape(pres.shapes.RECTANGLE, {
      x: cx, y: cy, w: cw, h: ch,
      fill: { color: n.c }, line: { color: n.c, width: 0 },
    });
    s.addText(n.t, {
      x: cx, y: cy, w: cw, h: ch,
      fontFace: F_HEAD, fontSize: 11, bold: true, color: WHITE,
      align: "center", valign: "middle", margin: 0,
    });
    if (i < 2) {
      s.addShape(pres.shapes.LINE, {
        x: cx + cw, y: cy + ch / 2, w: 0.25, h: 0,
        line: { color: FAINT, width: 1.5, endArrowType: "triangle" },
      });
    }
  });

  // Stack constraints chip
  s.addText([
    { text: "Llama 3.1 8B Instant  ·  Groq Cloud", options: { bold: true, breakLine: true } },
    { text: "Conversation truncated to last 20 turns", options: { breakLine: true } },
    { text: "API key in dcc.Store — never persisted to disk", options: { } },
  ], {
    x: 0.6, y: 5.6, w: 5.5, h: 1.3,
    fontFace: F_BODY, fontSize: 11, color: SUB, lineSpacingMultiple: 1.4, margin: 0,
  });

  // Right — system-prompt code-style block
  s.addShape(pres.shapes.RECTANGLE, {
    x: 6.45, y: 1.85, w: 6.3, h: 5.0,
    fill: { color: NAVY }, line: { color: NAVY, width: 0 },
  });
  s.addText("LIVE SYSTEM PROMPT (TRUNCATED)", {
    x: 6.65, y: 1.95, w: 6.0, h: 0.35,
    fontFace: F_BODY, fontSize: 10, bold: true,
    color: ACCENT_2, charSpacing: 4, margin: 0,
  });
  s.addText([
    { text: "You are an MSA interpretation assistant.", options: { color: "E2E8F0", bold: true, breakLine: true } },
    { text: "Treat the following statistics as ground", options: { color: "CBD5E1", breakLine: true } },
    { text: "truth — do not contradict them.", options: { color: "CBD5E1", breakLine: true } },
    { text: " ", options: { fontSize: 6, breakLine: true } },
    { text: "  dataset       = p53_clustalo", options: { color: ACCENT_2, breakLine: true } },
    { text: "  n_sequences   = 34", options: { color: ACCENT_2, breakLine: true } },
    { text: "  align_length  = 426", options: { color: ACCENT_2, breakLine: true } },
    { text: "  gap_fraction  = 0.1297", options: { color: ACCENT_2, breakLine: true } },
    { text: "  mean_conserv  = 0.5277", options: { color: ACCENT_2, breakLine: true } },
    { text: "  hi_cons_cols  = 101  (≥ 0.90)", options: { color: ACCENT_2, breakLine: true } },
    { text: "  organisms     = [Homo sapiens, Mus musculus,", options: { color: ACCENT_2, breakLine: true } },
    { text: "                   Gallus gallus, Danio rerio, …]", options: { color: ACCENT_2, breakLine: true } },
    { text: " ", options: { fontSize: 6, breakLine: true } },
    { text: "Refuse to invent contradictory facts.", options: { color: "CBD5E1", italic: true } },
  ], {
    x: 6.65, y: 2.35, w: 6.0, h: 4.4,
    fontFace: F_MONO, fontSize: 12, color: WHITE,
    lineSpacingMultiple: 1.15, margin: 0,
  });

  addFooter(s, 9, TOTAL);
}

// =====================================================================
// SLIDE 10 — Species-Context Layer
// =====================================================================
{
  const s = pres.addSlide();
  s.background = { color: WHITE };
  addHeader(s, "Chapter 5 — Implementation", "Species-context: from accession code to organism");

  // big motivating quote
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.6, y: 1.85, w: 12.1, h: 1.05,
    fill: { color: SURFACE }, line: { color: SURFACE_2, width: 0.5 },
  });
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.6, y: 1.85, w: 0.1, h: 1.05,
    fill: { color: ACCENT }, line: { color: ACCENT, width: 0 },
  });
  s.addText([
    { text: "“", options: { fontSize: 30, color: ACCENT, bold: true } },
    { text: "P53_TUPBE", options: { fontFace: F_MONO, fontSize: 16, bold: true, color: PRIMARY } },
    { text: " is the tree shrew. ", options: { fontSize: 14, italic: true, color: INK } },
    { text: "P53_ORYLA", options: { fontFace: F_MONO, fontSize: 16, bold: true, color: PRIMARY } },
    { text: " is the Japanese rice fish. The accession code hides the organism — until you bring Wikipedia in.”", options: { fontSize: 14, italic: true, color: INK } },
  ], {
    x: 0.95, y: 1.95, w: 11.6, h: 0.85,
    fontFace: F_HEAD, valign: "middle", margin: 0,
  });

  // Three cards: parallelism · cache · resilience
  const cards = [
    { num: "8×", t: "Parallel fetch", d: "Fixed-size thread pool of eight workers dispatches Wikipedia requests concurrently. 34 organisms in ~3 s cold." },
    { num: "∞", t: "In-memory cache", d: "Module-level dictionary keyed on species name; every subsequent visit is instantaneous on warm cache." },
    { num: "✓", t: "Defensive by design", d: "Four-second per-request timeout; exceptions absorbed into a placeholder card. A Wikipedia outage cannot block the tab." },
  ];
  cards.forEach((c, i) => {
    const cx = 0.6 + i * 4.13, cy = 3.2, cw = 3.9, ch = 3.6;
    s.addShape(pres.shapes.RECTANGLE, {
      x: cx, y: cy, w: cw, h: ch,
      fill: { color: WHITE }, line: { color: SURFACE_2, width: 0.75 },
      shadow: softShadow(),
    });
    s.addShape(pres.shapes.OVAL, {
      x: cx + 0.3, y: cy + 0.3, w: 0.95, h: 0.95,
      fill: { color: TEAL }, line: { color: TEAL, width: 0 },
    });
    s.addText(c.num, {
      x: cx + 0.3, y: cy + 0.3, w: 0.95, h: 0.95,
      fontFace: F_HEAD, fontSize: 24, bold: true, color: WHITE,
      align: "center", valign: "middle", margin: 0,
    });
    s.addText(c.t, {
      x: cx + 0.3, y: cy + 1.4, w: cw - 0.6, h: 0.5,
      fontFace: F_HEAD, fontSize: 17, bold: true, color: INK, margin: 0,
    });
    s.addText(c.d, {
      x: cx + 0.3, y: cy + 1.95, w: cw - 0.6, h: ch - 2.1,
      fontFace: F_BODY, fontSize: 12, color: SUB,
      lineSpacingMultiple: 1.3, margin: 0,
    });
  });

  addFooter(s, 10, TOTAL);
}

// =====================================================================
// SLIDE 11 — Empirical results: alignment heatmap
// =====================================================================
{
  const s = pres.addSlide();
  s.background = { color: WHITE };
  addHeader(s, "Chapter 6 — Empirical Results", "p53 ClustalO alignment, 34 species × 426 columns");

  // image card
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.6, y: 1.85, w: 8.3, h: 5.0,
    fill: { color: WHITE }, line: { color: SURFACE_2, width: 0.75 },
    shadow: softShadow(),
  });
  s.addImage({
    path: FIG("fig_alignment_heatmap"),
    x: 0.75, y: 2.0, w: 8.0, h: 4.55,
    sizing: { type: "contain", w: 8.0, h: 4.55 },
  });
  s.addText("Fig. MSA coloured by biochemical class; conservation strip above the matrix.", {
    x: 0.6, y: 6.85, w: 8.3, h: 0.2,
    fontFace: F_BODY, fontSize: 9, italic: true, color: SUB, align: "center", margin: 0,
  });

  // Right narrative
  s.addText("What the figure shows", {
    x: 9.15, y: 1.85, w: 3.6, h: 0.45,
    fontFace: F_HEAD, fontSize: 16, bold: true, color: INK, margin: 0,
  });
  s.addText([
    { text: "A saturated, gap-free band corresponds to the p53 DNA-binding domain.", options: { bullet: true, breakLine: true } },
    { text: "Flanking regions are gap-rich — inserts that don't align cleanly across vertebrates.", options: { bullet: true, breakLine: true } },
    { text: "Conservation strip peaks align with the band — quantitative meets visual.", options: { bullet: true } },
  ], {
    x: 9.15, y: 2.35, w: 3.6, h: 3.0,
    fontFace: F_BODY, fontSize: 11.5, color: INK,
    paraSpaceAfter: 6, lineSpacingMultiple: 1.3, margin: 0,
  });

  // small biology note
  s.addShape(pres.shapes.RECTANGLE, {
    x: 9.15, y: 5.55, w: 3.6, h: 1.3,
    fill: { color: NAVY }, line: { color: NAVY, width: 0 },
  });
  s.addText("Biological signal", {
    x: 9.3, y: 5.65, w: 3.4, h: 0.35,
    fontFace: F_BODY, fontSize: 10, bold: true, color: ACCENT_2, charSpacing: 4, margin: 0,
  });
  s.addText("The mean conservation of 0.528 and the 101 high-conservation columns are consistent with the well-characterised conserved core of vertebrate p53.", {
    x: 9.3, y: 5.95, w: 3.4, h: 0.85,
    fontFace: F_BODY, fontSize: 10.5, color: WHITE, italic: true,
    lineSpacingMultiple: 1.25, margin: 0,
  });

  addFooter(s, 11, TOTAL);
}

// =====================================================================
// SLIDE 12 — Conservation + gaps (two figures)
// =====================================================================
{
  const s = pres.addSlide();
  s.background = { color: WHITE };
  addHeader(s, "Chapter 6 — Empirical Results", "Conservation profile and gap analysis");

  // left figure
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.6, y: 1.85, w: 6.0, h: 5.0,
    fill: { color: WHITE }, line: { color: SURFACE_2, width: 0.75 },
    shadow: softShadow(),
  });
  s.addText("Per-column conservation — p53 ClustalO", {
    x: 0.75, y: 1.95, w: 5.7, h: 0.4,
    fontFace: F_HEAD, fontSize: 12, bold: true, color: INK, margin: 0,
  });
  s.addImage({
    path: FIG("fig_conservation"),
    x: 0.75, y: 2.4, w: 5.7, h: 3.6,
    sizing: { type: "contain", w: 5.7, h: 3.6 },
  });
  s.addText("Yellow markers highlight C ≥ 0.90 columns; dashed line = alignment mean.", {
    x: 0.75, y: 6.05, w: 5.7, h: 0.25,
    fontFace: F_BODY, fontSize: 9, italic: true, color: SUB, align: "center", margin: 0,
  });
  s.addText("101 of 426 columns ≥ 0.90 → highly conserved DNA-binding core.", {
    x: 0.75, y: 6.35, w: 5.7, h: 0.4,
    fontFace: F_BODY, fontSize: 11, bold: true, color: PRIMARY, align: "center", margin: 0,
  });

  // right figure
  s.addShape(pres.shapes.RECTANGLE, {
    x: 6.75, y: 1.85, w: 6.0, h: 5.0,
    fill: { color: WHITE }, line: { color: SURFACE_2, width: 0.75 },
    shadow: softShadow(),
  });
  s.addText("Gap fraction — p53 vs. ferredoxin", {
    x: 6.9, y: 1.95, w: 5.7, h: 0.4,
    fontFace: F_HEAD, fontSize: 12, bold: true, color: INK, margin: 0,
  });
  s.addImage({
    path: FIG("fig_gaps"),
    x: 6.9, y: 2.4, w: 5.7, h: 3.6,
    sizing: { type: "contain", w: 5.7, h: 3.6 },
  });
  s.addText("Column-wise gap fraction across both curated datasets.", {
    x: 6.9, y: 6.05, w: 5.7, h: 0.25,
    fontFace: F_BODY, fontSize: 9, italic: true, color: SUB, align: "center", margin: 0,
  });
  s.addText("Ferredoxin is far denser; p53 shows clear gap-rich flanking regions.", {
    x: 6.9, y: 6.35, w: 5.7, h: 0.4,
    fontFace: F_BODY, fontSize: 11, bold: true, color: PRIMARY, align: "center", margin: 0,
  });

  addFooter(s, 12, TOTAL);
}

// =====================================================================
// SLIDE 13 — Composition + identity heatmap
// =====================================================================
{
  const s = pres.addSlide();
  s.background = { color: WHITE };
  addHeader(s, "Chapter 6 — Empirical Results", "Composition by class and pairwise identity");

  // left — composition donut figure
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.6, y: 1.85, w: 6.0, h: 5.0,
    fill: { color: WHITE }, line: { color: SURFACE_2, width: 0.75 },
    shadow: softShadow(),
  });
  s.addText("Amino-acid composition by biochemical class", {
    x: 0.75, y: 1.95, w: 5.7, h: 0.4,
    fontFace: F_HEAD, fontSize: 12, bold: true, color: INK, margin: 0,
  });
  s.addImage({
    path: FIG("fig_composition"),
    x: 0.75, y: 2.4, w: 5.7, h: 3.8,
    sizing: { type: "contain", w: 5.7, h: 3.8 },
  });
  s.addText("p53 is more hydrophobic and basic; ferredoxin is more acidic — consistent with iron–sulphur binding role.", {
    x: 0.75, y: 6.25, w: 5.7, h: 0.55,
    fontFace: F_BODY, fontSize: 10.5, color: SUB, italic: true, align: "center",
    lineSpacingMultiple: 1.2, margin: 0,
  });

  // right — identity heatmap figure
  s.addShape(pres.shapes.RECTANGLE, {
    x: 6.75, y: 1.85, w: 6.0, h: 5.0,
    fill: { color: WHITE }, line: { color: SURFACE_2, width: 0.75 },
    shadow: softShadow(),
  });
  s.addText("Pairwise sequence identity (34 × 34)", {
    x: 6.9, y: 1.95, w: 5.7, h: 0.4,
    fontFace: F_HEAD, fontSize: 12, bold: true, color: INK, margin: 0,
  });
  s.addImage({
    path: FIG("fig_identity_heatmap"),
    x: 6.9, y: 2.4, w: 5.7, h: 3.8,
    sizing: { type: "contain", w: 5.7, h: 3.8 },
  });
  s.addText("Bright squares = closely related vertebrates (e.g. BOSIN ↔ BOVIN); fish sequences cluster darker.", {
    x: 6.9, y: 6.25, w: 5.7, h: 0.55,
    fontFace: F_BODY, fontSize: 10.5, color: SUB, italic: true, align: "center",
    lineSpacingMultiple: 1.2, margin: 0,
  });

  addFooter(s, 13, TOTAL);
}

// =====================================================================
// SLIDE 14 — Testing summary
// =====================================================================
{
  const s = pres.addSlide();
  s.background = { color: WHITE };
  addHeader(s, "Chapter 6 — Testing", "20 test cases, three levels, all PASS");

  // Big stat block
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.6, y: 1.85, w: 4.0, h: 5.0,
    fill: { color: NAVY }, line: { color: NAVY, width: 0 },
  });
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.6, y: 1.85, w: 4.0, h: 0.1,
    fill: { color: ACCENT }, line: { color: ACCENT, width: 0 },
  });
  s.addText("PASS RATE", {
    x: 0.6, y: 2.15, w: 4.0, h: 0.35,
    fontFace: F_BODY, fontSize: 11, bold: true,
    color: ACCENT_2, charSpacing: 5, align: "center", margin: 0,
  });
  s.addText("20 / 20", {
    x: 0.6, y: 2.55, w: 4.0, h: 1.6,
    fontFace: F_HEAD, fontSize: 76, bold: true, color: WHITE,
    align: "center", valign: "middle", margin: 0,
  });
  s.addText("100 %", {
    x: 0.6, y: 4.15, w: 4.0, h: 0.55,
    fontFace: F_HEAD, fontSize: 24, italic: true, color: ACCENT_2,
    align: "center", margin: 0,
  });
  s.addShape(pres.shapes.LINE, {
    x: 1.5, y: 4.85, w: 2.2, h: 0,
    line: { color: ACCENT, width: 1.2 },
  });
  s.addText([
    { text: "T1–T8", options: { fontSize: 13, bold: true, color: WHITE, fontFace: F_HEAD, breakLine: true } },
    { text: "Statistical-engine unit tests", options: { fontSize: 11, color: "CBD5E1", breakLine: true } },
    { text: " ", options: { fontSize: 6, breakLine: true } },
    { text: "T9–T20", options: { fontSize: 13, bold: true, color: WHITE, fontFace: F_HEAD, breakLine: true } },
    { text: "Callback + end-to-end tests", options: { fontSize: 11, color: "CBD5E1" } },
  ], {
    x: 0.6, y: 5.0, w: 4.0, h: 1.8,
    align: "center", margin: 0,
  });

  // Right — selected test highlights
  s.addText("Representative passing tests", {
    x: 4.85, y: 1.85, w: 7.9, h: 0.45,
    fontFace: F_HEAD, fontSize: 16, bold: true, color: INK, margin: 0,
  });

  const tests = [
    { id: "T3", t: "Mean conservation, p53 ClustalO", v: "0.5277 (expected 0.50–0.55)" },
    { id: "T4", t: "Overall gap fraction, p53 ClustalO", v: "12.97 % (expected 12–14 %)" },
    { id: "T5", t: "High-conservation columns ≥ 0.90", v: "101 (expected > 80)" },
    { id: "T12", t: "Tile-width slider 8 → 32", v: "Live re-render < 1 s" },
    { id: "T15", t: "Species tab — parallel Wikipedia fetch", v: "~3 s cold · < 1 s warm" },
    { id: "T18", t: "Grounded chat: 'Explain conservation'", v: "Quotes live mean & gap fraction" },
  ];
  tests.forEach((t, i) => {
    const cy = 2.4 + i * 0.7;
    s.addShape(pres.shapes.RECTANGLE, {
      x: 4.85, y: cy, w: 7.9, h: 0.6,
      fill: { color: SURFACE }, line: { color: SURFACE_2, width: 0.4 },
    });
    s.addShape(pres.shapes.RECTANGLE, {
      x: 4.85, y: cy, w: 0.7, h: 0.6,
      fill: { color: PRIMARY }, line: { color: PRIMARY, width: 0 },
    });
    s.addText(t.id, {
      x: 4.85, y: cy, w: 0.7, h: 0.6,
      fontFace: F_HEAD, fontSize: 12, bold: true, color: WHITE,
      align: "center", valign: "middle", margin: 0,
    });
    s.addText(t.t, {
      x: 5.7, y: cy, w: 4.0, h: 0.6,
      fontFace: F_BODY, fontSize: 11.5, color: INK, valign: "middle", margin: 0,
    });
    s.addText(t.v, {
      x: 9.75, y: cy, w: 2.95, h: 0.6,
      fontFace: F_MONO, fontSize: 10.5, color: TEAL, italic: true,
      valign: "middle", align: "right", margin: 0,
    });
  });

  addFooter(s, 14, TOTAL);
}

// =====================================================================
// SLIDE 15 — Limitations & Future Work
// =====================================================================
{
  const s = pres.addSlide();
  s.background = { color: WHITE };
  addHeader(s, "Chapter 8 — Looking Forward", "Limitations and future work");

  // Limitations card (left)
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.6, y: 1.85, w: 6.0, h: 5.0,
    fill: { color: SURFACE }, line: { color: SURFACE_2, width: 0.5 },
  });
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.6, y: 1.85, w: 6.0, h: 0.45,
    fill: { color: PRIMARY }, line: { color: PRIMARY, width: 0 },
  });
  s.addText("KNOWN LIMITATIONS", {
    x: 0.6, y: 1.85, w: 6.0, h: 0.45,
    fontFace: F_BODY, fontSize: 12, bold: true, color: WHITE,
    align: "center", valign: "middle", charSpacing: 4, margin: 0,
  });
  s.addText([
    { text: "No server-side alignment — users supply pre-aligned FASTA.", options: { bullet: true, breakLine: true } },
    { text: "Cream chart background inside the dark dashboard (upstream Dash Bio limitation).", options: { bullet: true, breakLine: true } },
    { text: "Species tab capped at 24 organisms to bound page-load latency.", options: { bullet: true, breakLine: true } },
    { text: "AI assistant hard-wired to a single Groq model.", options: { bullet: true, breakLine: true } },
    { text: "No phylogenetic tree construction in this release.", options: { bullet: true, breakLine: true } },
    { text: "Playwright end-to-end tests still manual — scheduled as first follow-up.", options: { bullet: true } },
  ], {
    x: 0.85, y: 2.5, w: 5.6, h: 4.2,
    fontFace: F_BODY, fontSize: 12.5, color: INK,
    valign: "top",
    paraSpaceAfter: 14, lineSpacingMultiple: 1.3, margin: 0,
  });

  // Future work card (right)
  s.addShape(pres.shapes.RECTANGLE, {
    x: 6.75, y: 1.85, w: 6.0, h: 5.0,
    fill: { color: NAVY }, line: { color: NAVY, width: 0 },
  });
  s.addShape(pres.shapes.RECTANGLE, {
    x: 6.75, y: 1.85, w: 6.0, h: 0.45,
    fill: { color: ACCENT }, line: { color: ACCENT, width: 0 },
  });
  s.addText("FUTURE WORK", {
    x: 6.75, y: 1.85, w: 6.0, h: 0.45,
    fontFace: F_BODY, fontSize: 12, bold: true, color: NAVY,
    align: "center", valign: "middle", charSpacing: 4, margin: 0,
  });
  s.addText("Near-term", {
    x: 7.0, y: 2.45, w: 5.5, h: 0.35,
    fontFace: F_HEAD, fontSize: 12, bold: true, color: ACCENT_2, margin: 0,
  });
  s.addText([
    { text: "Server-side ClustalW / Clustal Omega / MUSCLE", options: { bullet: true, breakLine: true } },
    { text: "Phylogenetic trees (Neighbour-Joining, UPGMA)", options: { bullet: true, breakLine: true } },
    { text: "UniProt / NCBI accession search", options: { bullet: true, breakLine: true } },
    { text: "Model selector + temperature slider", options: { bullet: true } },
  ], {
    x: 7.0, y: 2.8, w: 5.5, h: 1.9,
    fontFace: F_BODY, fontSize: 11.5, color: "E2E8F0",
    paraSpaceAfter: 3, lineSpacingMultiple: 1.25, margin: 0,
  });
  s.addText("Research extensions", {
    x: 7.0, y: 4.8, w: 5.5, h: 0.35,
    fontFace: F_HEAD, fontSize: 12, bold: true, color: ACCENT_2, margin: 0,
  });
  s.addText([
    { text: "AlphaFold / ESMFold conservation overlay onto 3-D structure", options: { bullet: true, breakLine: true } },
    { text: "Variant-effect prediction (ESM-2, ProteinBERT)", options: { bullet: true, breakLine: true } },
    { text: "Multi-user collaborative sessions with Redis-backed store", options: { bullet: true } },
  ], {
    x: 7.0, y: 5.15, w: 5.5, h: 1.65,
    fontFace: F_BODY, fontSize: 11.5, color: "E2E8F0",
    paraSpaceAfter: 3, lineSpacingMultiple: 1.25, margin: 0,
  });

  addFooter(s, 15, TOTAL);
}

// =====================================================================
// SLIDE 16 — Conclusion / Thank you (dark)
// =====================================================================
{
  const s = pres.addSlide();
  s.background = { color: NAVY };

  // accent rails
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 0, w: 0.28, h: SH,
    fill: { color: ACCENT }, line: { color: ACCENT, width: 0 },
  });
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.36, y: 0, w: 0.08, h: SH,
    fill: { color: TEAL }, line: { color: TEAL, width: 0 },
  });

  s.addText("CONCLUSION", {
    x: 0.95, y: 0.95, w: 11, h: 0.4,
    fontFace: F_BODY, fontSize: 12, bold: true,
    color: ACCENT_2, charSpacing: 6, margin: 0,
  });

  s.addText("BSAP closes the loop —\nvisualisation, statistics, biology, and language\nin a single browser tab.", {
    x: 0.95, y: 1.5, w: 11.4, h: 2.2,
    fontFace: F_HEAD, fontSize: 38, bold: true, color: WHITE,
    lineSpacingMultiple: 1.1, margin: 0,
  });

  s.addShape(pres.shapes.LINE, {
    x: 0.95, y: 4.0, w: 5, h: 0,
    line: { color: ACCENT, width: 1.5 },
  });

  // three takeaway chips
  const takes = [
    { t: "Dash + Dash Bio is a viable bioinformatics dashboard stack — no JS authored." },
    { t: "Live-state-grounded LLM prompting yields materially more accurate, dataset-specific interpretation." },
    { t: "Linking sequence rows to organism imagery was the single feature most-remarked-upon by peer reviewers." },
  ];
  takes.forEach((tk, i) => {
    const cy = 4.3 + i * 0.6;
    s.addShape(pres.shapes.OVAL, {
      x: 0.95, y: cy + 0.05, w: 0.25, h: 0.25,
      fill: { color: ACCENT }, line: { color: ACCENT, width: 0 },
    });
    s.addText(tk.t, {
      x: 1.35, y: cy, w: 11.4, h: 0.45,
      fontFace: F_BODY, fontSize: 13.5, italic: true, color: "E2E8F0",
      valign: "middle", margin: 0,
    });
  });

  // thank-you block
  s.addText("Thank you.", {
    x: 0.95, y: 6.4, w: 7, h: 0.6,
    fontFace: F_HEAD, fontSize: 28, bold: true, italic: true,
    color: WHITE, margin: 0,
  });
  s.addText("Questions welcome.", {
    x: 0.95, y: 7.0, w: 7, h: 0.4,
    fontFace: F_BODY, fontSize: 13, color: ACCENT_2, italic: true, margin: 0,
  });

  s.addText([
    { text: "Divyansh Goyal", options: { fontSize: 14, bold: true, color: WHITE, fontFace: F_HEAD, breakLine: true } },
    { text: "B.Tech AIML  ·  Enr. 03315611622", options: { fontSize: 11, color: "94A3B8", breakLine: true } },
    { text: "Dr. Akhilesh Das Gupta Institute of Professional Studies, GGSIPU", options: { fontSize: 10, color: "64748B" } },
  ], {
    x: 8.5, y: 6.4, w: 4.4, h: 1.0,
    align: "right", margin: 0,
  });
}

// =====================================================================
pres.writeFile({ fileName: OUT }).then((fn) => {
  console.log("Wrote", fn);
});
