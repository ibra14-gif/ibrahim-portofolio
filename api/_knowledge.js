/**
 * Structured public knowledge base for Ask Ibrahim.
 * Derived strictly from published content in index.html and data/id.json.
 * Never add private files, unverified numbers, phone numbers, birth dates, or ongoing competitions.
 *
 * Schema for adding a new work entry to SOURCE_CATALOG:
 * {
 *   id: "work-slug",                   // Unique ID (also map in js/chatbot.js TRUSTED_SOURCES)
 *   target: "#element-id",             // Existing section/article id in index.html
 *   category: "client_project" | "personal_work" | "personal_research",
 *   title: "Project Title",
 *   period: "Month YYYY – Month YYYY", // Optional
 *   purpose, problem, role, technology, howItWorks,
 *   challenges, solution, results, learnings, publicLinks
 * }
 */

export const SOURCE_CATALOG = [
  {
    id: "profile",
    target: "#top",
    category: "profile",
    title: "Ibrahim — Profile",
    summary:
      "Ibrahim, Information Systems student at UPN \"Veteran\" Yogyakarta (study period 2025–2029, expected graduation 2029), based in Yogyakarta, Indonesia. Founder & Editor of Benedictech; independent researcher. Focus: business, management, and technology consulting. Tagline: Business. Technology. Problem Solving.",
  },
  {
    id: "about",
    target: "#about",
    category: "profile",
    title: "About",
    summary:
      "Open to internship and early-career opportunities in business, management, and technology consulting. Combines front-line client work (Kalapa Technology, Bakpia Juwara Satoe), independent research (AI & BPO pricing), and bilingual publishing (Benedictech). Languages: Indonesian (native), English (functional, actively developing).",
  },
  {
    id: "approach",
    target: "#approach",
    category: "approach",
    title: "Six Strengths",
    items: [
      "01 Structured problem solving (McKinsey.org Forward: issue trees, MECE, Pyramid Principle)",
      "02 Client & partner engagement (Kalapa, Bakpia)",
      "03 Research & evidence: primary-source verification, open corrections (AI & BPO research, Benedictech)",
      "04 Technology fluency (Information Systems, Excel, Git, MySQL, HTML/CSS, Python learning, AtlasPlay)",
      "05 Ownership & initiative (founded Benedictech; led research/project teams)",
      "06 Bilingual communication (80+ Indonesian–English articles)",
    ],
  },
  {
    id: "exp-benedictech",
    target: "#experience",
    category: "personal_work",
    organization: "Benedictech",
    employmentType: "Independent project",
    role: "Founder & Editor",
    period: "Dec 2026 – Present",
    summary: "Independent bilingual news platform; see work-benedictech for full details and standards.",
  },
  {
    id: "exp-bakpia",
    target: "#experience",
    category: "employment",
    organization: "Bakpia Juwara Satoe",
    employmentType: "Part-time",
    role: "Casual Marketing",
    period: "Apr 2024 – Present",
    summary: "Builds relationships with bus operators, travel bureaus, and tour guides bringing group visits; upsells in-store. No sales/revenue metrics published.",
  },
  {
    id: "exp-kalapa",
    target: "#experience",
    category: "employment",
    organization: "PT Kalapa Technology Putera",
    employmentType: "Contract",
    role: "Merchant Engagement",
    period: "Mar 2024 – May 2025",
    summary:
      "Engaged GoBiz merchants & introduced promotions; explained programs by business need; identified usage mismatches; recommended fit-for-purpose programs & communicated clearly; resolved app issues; maintained partner relationships; daily spreadsheet reporting. Recognition: Best Agent Q2 2024 & 2nd Place Oct 2024. No sales/revenue/cost-saving % published.",
  },
  {
    id: "work-overview",
    target: "#work",
    category: "work_index",
    title: "Selected Work",
    summary:
      "1) AI & BPO Contract Pricing (personal_research); 2) Benedictech (personal_work); 3) AtlasPlay (client_project for Atlas Happy Gaming, Yogyakarta).",
  },
  {
    id: "work-bpo",
    target: "#bpo-ai-research",
    category: "personal_research",
    title: "AI & BPO Contract Pricing",
    period: "Dec 2026",
    purpose: "Analyze who captures AI value in outsourcing across contact-center contract terms.",
    problem: "Under staffing-capacity (FTE) pricing, automating workload can reduce client invoices faster than provider costs, compressing margins.",
    role: "Independent researcher: research design, financial panel, contract model, web simulator, brief, bilingual deck.",
    technology: ["Excel contract model", "SQL", "Python EDA", "Web simulator"],
    howItWorks:
      "Public FY2020–2025 financial panel of 5 global BPOs (Teleperformance, Concentrix, Genpact, TTEC, TaskUs) paired with a hypothetical 100,000-case/month Indonesian simulation comparing FTE capacity, fee per accepted resolution, and retainer + variable fee.",
    challenges:
      "Public secondary sources through 2026; no practitioner interviews; 12 AI activities lack confirmed implementation years, so AI causation cannot be proved.",
    solution: "Separates public disclosures from hypothetical scenarios; scripted end-to-end pipeline (cleaning, SQL, Python EDA, dashboard, QA); proposes a pilot on one service queue.",
    results:
      "Hypothetical 100,000-case/month simulation at 20% automation (assuming immediate staffing release): client invoice −IDR 200M/mo, provider delivery cost −IDR 60M/mo after AI costs, provider contribution IDR 150M → IDR 10M (strictly hypothetical, not real client outcomes). Public FY2020–2025 data: TaskUs highest revenue CAGR (19.88%); Genpact highest FY2025 operating margin (14.77%).",
    learnings: "Commercial modeling, analytical rigor (explicit data limits), executive communication.",
    publicLinks: [
      { label: "Simulator", url: "https://bpo-ai-research.vercel.app/dashboard#simulator" },
      { label: "GitHub", url: "https://github.com/ibra14-gif/bpo-ai-research" },
    ],
  },
  {
    id: "work-benedictech",
    target: "#benedictech",
    category: "personal_work",
    title: "Benedictech",
    period: "Dec 2026 – Present",
    purpose: "Independent bilingual (ID–EN) business & technology news platform.",
    problem: "Deliver concise bilingual reporting backed by primary sources and transparent corrections.",
    role: "Founder & Editor: owns product idea, concept, design direction, research, editorial direction, key decisions. Uses AI agents as development support to build the website (not replacing editorial judgment).",
    technology: ["Web platform on Vercel", "AI agents (dev support)"],
    howItWorks: "Publishes in Indonesian & English; publishing target: 3 articles/day (target, NOT guaranteed daily output). Figures verified against primary sources; open corrections policy.",
    challenges: "No audience/traffic figures published; maintains verification discipline and transparent AI-assisted development.",
    solution: "4 editorial standards: Verified, Accountable (open corrections), Bilingual (ID/EN), Consistent (target 3/day).",
    results: "80+ bilingual articles published to date (2 languages; target 3/day).",
    learnings: "Synthesis, evidence discipline, end-to-end ownership.",
    publicLinks: [{ label: "Website", url: "https://benedictech.vercel.app" }],
  },
  {
    id: "work-atlasplay",
    target: "#atlasplay",
    category: "client_project",
    client: "Atlas Happy Gaming, Yogyakarta",
    title: "AtlasPlay",
    period: "Not stated",
    purpose: "Client project: VIP room reservation & staff operations system.",
    problem: "Allow account-free VIP room booking while preventing double-bookings and centralizing daily operations.",
    role: "Builder of the published web system (team size/contract terms not stated).",
    technology: ["Vanilla HTML/CSS/JS", "Supabase (Auth, PostgreSQL, Edge Functions)", "Google Sheets sync", "Vercel"],
    howItWorks:
      "Customers pick PS4/PS5/Nintendo Switch rooms without an account, submit requests via WhatsApp queued in Supabase with private status tracking. Admin confirmation locks slots in PostgreSQL to prevent conflicts. Live VIP schedule syncs Google Sheets occupancy with web bookings. Separate Admin/Supervisor dashboards manage sessions, deposit checks, game catalog, access control, and CSV reports.",
    challenges: "Preventing double-booking and keeping spreadsheet occupancy synced with web reservations.",
    solution: "PostgreSQL slot locking on confirmation, live Google Sheets sync, role-separated Admin/Supervisor dashboards.",
    results: "Live on Vercel for Atlas Happy Gaming. No booking volume, revenue, or user counts published.",
    learnings: "End-to-end operational systems delivery bridging customer flow, staff controls, and data sync.",
    publicLinks: [
      { label: "Website", url: "https://atlasplay-one.vercel.app/" },
      { label: "GitHub", url: "https://github.com/ibra14-gif/atlasplay" },
    ],
  },
  {
    id: "edu-upn",
    target: "#credentials",
    category: "education",
    title: "B.Sc. Information Systems — UPN \"Veteran\" Yogyakarta",
    period: "2025–2029 (expected graduation 2029)",
    summary: "Coursework: decision support systems, software requirements engineering, strategic IT planning, research methods & statistics. Led group research and IS project teams.",
  },
  {
    id: "pd-forward",
    target: "#credentials",
    category: "professional_development",
    title: "McKinsey.org Forward Program",
    period: "Completed 7 Dec 2026",
    summary: "Issue trees, MECE, Pyramid Principle, digital & AI fundamentals. Disclaimer: online learning program; NOT employment, affiliation, or endorsement by McKinsey & Company.",
  },
  {
    id: "awards",
    target: "#credentials",
    category: "recognition",
    title: "Recognition & Awards",
    items: [
      "Best Agent, Q2 2024 — PT Kalapa Technology Putera",
      "2nd Place, Best Agent, Oct 2024 — PT Kalapa Technology Putera",
      "Certificates available on request.",
    ],
  },
  {
    id: "skills",
    target: "#credentials",
    category: "skills",
    title: "Skills & Tools",
    items: [
      "Analysis: structured problem solving, requirements discovery, market/competitor research, survey data processing",
      "Client work: merchant engagement, negotiation, customer service, team leadership",
      "Tools: Excel/Sheets, Git/GitHub, basic MySQL, HTML/CSS, basic Python (learning)",
      "Languages: Indonesian (native), English (functional, actively developing)",
    ],
  },
  {
    id: "contact",
    target: "#contact",
    category: "contact",
    title: "Contact",
    summary: "No phone number, age, or birth date published.",
    publicLinks: [
      { label: "Email", url: "mailto:ibrahim14102914@gmail.com" },
      { label: "LinkedIn", url: "https://www.linkedin.com/in/mr-ibrahim-0a656b207" },
      { label: "GitHub", url: "https://github.com/ibra14-gif" },
      { label: "Benedictech", url: "https://benedictech.vercel.app" },
    ],
  },
];

export const VALID_SOURCE_IDS = new Set(SOURCE_CATALOG.map((item) => item.id));

export const ALLOWED_SECTION_IDS = new Set([
  "top",
  "about",
  "approach",
  "experience",
  "work",
  "bpo-ai-research",
  "benedictech",
  "atlasplay",
  "credentials",
  "contact",
]);

// Compact plain-text serializer: preserves all facts & links with minimal token overhead.
export function formatKnowledgeForPrompt() {
  return SOURCE_CATALOG.map((item) => {
    const header = `[${item.id}|${item.category}] ${item.title || item.organization || ""}${item.period ? ` (${item.period})` : ""}`;
    const lines = [header];
    if (item.client) lines.push(`client: ${item.client}`);
    if (item.employmentType) lines.push(`type: ${item.employmentType}`);
    if (item.role) lines.push(`role: ${item.role}`);
    if (item.summary) lines.push(item.summary);
    if (item.purpose) lines.push(`purpose: ${item.purpose}`);
    if (item.problem) lines.push(`problem: ${item.problem}`);
    if (item.technology?.length) lines.push(`tech: ${item.technology.join(", ")}`);
    if (item.howItWorks) lines.push(`how: ${item.howItWorks}`);
    if (item.challenges) lines.push(`limits: ${item.challenges}`);
    if (item.solution) lines.push(`solution: ${item.solution}`);
    if (item.results) lines.push(`results: ${item.results}`);
    if (item.learnings) lines.push(`learnings: ${item.learnings}`);
    if (item.items?.length) lines.push(item.items.map((x) => `- ${x}`).join("\n"));
    if (item.publicLinks?.length) lines.push(`links: ${item.publicLinks.map((l) => `${l.label}=${l.url}`).join(" | ")}`);
    return lines.join("\n");
  }).join("\n\n");
}
