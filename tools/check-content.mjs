// Content guardrail check (dev only, not deployed). Run: node tools/check-content.mjs
import { readFileSync } from "node:fs";

const html = readFileSync("index.html", "utf8");
const id = JSON.parse(readFileSync("data/id.json", "utf8"));
const jsSrc = readFileSync("js/i18n.js", "utf8");
let failed = 0;
const fail = (m) => { failed++; console.error("FAIL  " + m); };
const ok = (m) => console.log("ok    " + m);

// 1. Key parity between HTML and Indonesian dictionary
const keys = new Set();
for (const m of html.matchAll(/data-i18n="([^"]+)"/g)) keys.add(m[1]);
for (const m of html.matchAll(/data-i18n-attr="([^"]+)"/g))
  m[1].split(";").forEach((p) => keys.add(p.split(":")[1].trim()));
const uiKeys = ["ui.menu.open", "ui.menu.close", "ui.copied", "ui.langChanged"];
const missing = [...keys].filter((k) => !(k in id));
const unused = Object.keys(id).filter((k) => !keys.has(k) && !uiKeys.includes(k));
missing.length ? fail("keys missing in id.json: " + missing.join(", ")) : ok(`all ${keys.size} HTML keys exist in id.json`);
unused.length ? fail("unused keys in id.json: " + unused.join(", ")) : ok("no unused dictionary keys");

// 2. Claim guardrails across HTML + dictionary (visible copy only)
const visible = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<!--[\s\S]*?-->/g, "") + "\n" + JSON.stringify(id);
// Isolate the BPO research study so its hypothetical model figures aren't confused with employer impact claims
const idNoBpo = Object.fromEntries(Object.entries(id).filter(([k]) => !k.startsWith("bpo.")));
const visibleNoBpo = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<!--[\s\S]*?-->/g, "").replace(/<article[^>]*id="bpo-ai-research"[\s\S]*?<\/article>/g, "") + "\n" + JSON.stringify(idNoBpo);
const bpoOnly = (html.match(/<article[^>]*id="bpo-ai-research"[\s\S]*?<\/article>/) || [""])[0] + "\n" + JSON.stringify(Object.fromEntries(Object.entries(id).filter(([k]) => k.startsWith("bpo."))));

const rules = [
  [/competition|kompetisi|IBCC|Lisan|hospital|rumah sakit/i, "Business Case Competition content"],
  [/0812|\+62|\b\d{4}-\d{4}-\d{4}\b/, "phone number"],
  [/24 Agustus|24 August|2004|21 tahun|21 years|\bage\b/i, "age / birth date"],
  [/award-winning|passionate|world-class|visionary|ex-McKinsey|at McKinsey|McKinsey-trained/i, "forbidden wording"],
  [/three articles (daily|a day|every day)|tiga artikel (setiap hari|sehari)|Publishes three/i, "3/day stated as actual output"],
  [/traffic|audience size|jumlah pembaca|engagement rate/i, "unverified audience/traffic wording"],
];
for (const [re, label] of rules) (re.test(visible) ? fail("found " + label) : ok("no " + label));
// Employer-impact claims strictly forbidden outside the hypothetical BPO research case study
/revenue|pendapatan|cost saving|penghematan/i.test(visibleNoBpo)
  ? fail("found unverified employer impact/metric wording outside #bpo-ai-research")
  : ok("no unverified employer impact/metric wording outside #bpo-ai-research");

// BPO case study must explicitly disclose hypothetical modeling & secondary sources
for (const need of ["hypothetical", "public secondary sources", "hipotetis", "sumber sekunder publik"])
  bpoOnly.toLowerCase().includes(need) ? ok("bpo disclaimer present: " + need) : fail("bpo disclaimer missing: " + need);

// McKinsey may appear only around Forward and the disclaimer
const mck = [...visible.matchAll(/.{0,40}McKinsey.{0,40}/g)].map((m) => m[0]);
const bad = mck.filter((s) => !/Forward|affiliated|berafiliasi|employment|pekerjaan|McKinsey & Company|McKinsey\.org/i.test(s));
bad.length ? fail("McKinsey in unexpected context: " + bad.join(" | ")) : ok(`McKinsey mentions only in Forward/disclaimer contexts (${mck.length})`);

// 3. Publishing-target labelling: every "per day/hari" metric must say target
const perDay = [...visible.matchAll(/[^.\n"]{0,60}(per day|per hari|\/ day)[^.\n"]{0,60}/gi)].map((m) => m[0]);
const unlabeled = perDay.filter((s) => !/target/i.test(s));
unlabeled.length ? console.warn("WARN  per-day mention without 'target' on same line (review manually):\n  " + unlabeled.join("\n  ")) : ok("all per-day mentions are labelled as targets");

// 4. Required items present
for (const need of ["80+", "McKinsey.org Forward is an online learning program", "not affiliated with"])
  html.includes(need) ? ok("present: " + need) : fail("missing: " + need);

if (!/ui\.langChanged/.test(jsSrc)) fail("i18n.js missing ui.langChanged");
console.log(failed ? `\n${failed} check(s) failed` : "\nAll checks passed");
process.exit(failed ? 1 : 0);
