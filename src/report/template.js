function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[char]));
}

function paragraphs(value) {
  return String(value ?? "")
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => `<p>${esc(part).replaceAll("\n", "<br />")}</p>`)
    .join("");
}

function bullets(items) {
  if (!items?.length) return "<p class=\"quiet\">Nothing further was supported by the submission.</p>";
  return `<ul>${items.map((item) => `<li>${esc(item)}</li>`).join("")}</ul>`;
}

function cards(items, fields) {
  if (!items?.length) return "<p class=\"quiet\">Nothing further was supported by the submission.</p>";
  return items.map((item, index) => `
    <article class="card">
      <div class="index">${String(index + 1).padStart(2, "0")}</div>
      <h3>${esc(item[fields.title])}</h3>
      ${paragraphs(item[fields.body])}
      <p class="evidence"><span>${esc(fields.label)}</span> ${esc(item[fields.note])}</p>
    </article>`).join("");
}

export function renderReportHtml(doc) {
  const report = doc.report;
  const source = doc.source ?? {};
  const profile = source.profile ?? {};
  const contact = source.contact ?? {};
  const company = contact.companyName || "the business";
  const prepared = new Date(doc.generatedAt || Date.now()).toLocaleDateString("en-GB", {
    day: "numeric", month: "long", year: "numeric",
  });
  const maturity = report.digitalMaturity;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Business assessment · ${esc(company)}</title>
  <style>
    @page { size: A4; margin: 0; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    html, body { margin: 0; padding: 0; background: #f6f3ee; color: #1c1915; font: 15px/1.55 Arial, Helvetica, sans-serif; }
    h1, h2, h3, p { margin: 0; }
    h1, h2, h3 { font-weight: 500; letter-spacing: -0.045em; line-height: 1.08; }
    .cover { height: 297mm; padding: 22mm 18mm 16mm; background: #070707; color: #f5f2ed; display: flex; flex-direction: column; }
    .brand { font-size: 13px; font-weight: 700; letter-spacing: -0.06em; }
    .eyebrow { margin-top: 28mm; font-size: 11px; letter-spacing: 0.18em; text-transform: uppercase; color: #c8c2b8; }
    .mark { width: 72px; height: 4px; margin: 18px 0 22px; background: linear-gradient(115deg, #f59218, #e2420b); }
    .cover h1 { font-size: 58px; max-width: 150mm; }
    .accent { background: linear-gradient(115deg, #f59218, #e2420b); -webkit-background-clip: text; background-clip: text; color: transparent; }
    .cover .intro { max-width: 145mm; margin-top: 22px; color: #bdb8b0; font-size: 16px; }
    .cover-meta { margin-top: auto; display: grid; grid-template-columns: 1fr 1fr; gap: 18px 28px; border-top: 1px solid #2c2c2c; padding-top: 18px; }
    .cover-meta span { display: block; color: #8f8a83; font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase; margin-bottom: 4px; }
    .part { padding: 16mm 16mm 14mm; break-before: page; }
    .part-kicker { font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; color: #8a8176; }
    .part h2 { font-size: 34px; margin: 10px 0 8px; max-width: 160mm; }
    .rule { width: 64px; height: 3px; margin: 14px 0 18px; background: linear-gradient(115deg, #f59218, #e2420b); }
    .part p { margin-bottom: 10px; }
    .level { display: inline-block; margin: 4px 0 12px; padding: 6px 10px; background: #1c1915; color: #f6f3ee; font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; }
    .split { display: grid; grid-template-columns: 1fr 1fr; gap: 8mm; margin-top: 6mm; }
    .panel { border-top: 1px solid #ddd4c8; padding-top: 10px; }
    .panel h3 { font-size: 16px; margin-bottom: 8px; }
    ul { margin: 0; padding-left: 18px; }
    li { margin: 0 0 7px; }
    .card { break-inside: avoid; border-top: 1px solid #ddd4c8; padding: 12px 0 4px; }
    .card h3 { font-size: 20px; margin: 4px 0 8px; }
    .index { font-family: "Courier New", monospace; font-size: 12px; color: #e2420b; }
    .evidence { color: #5e584f; font-size: 13px; }
    .evidence span { color: #e2420b; letter-spacing: 0.08em; text-transform: uppercase; font-size: 10px; margin-right: 6px; }
    .phases { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 6mm; }
    .phase { break-inside: avoid; background: #fff; border: 1px solid #e5ddd2; padding: 12px 12px 6px; }
    .phase h3 { font-size: 15px; margin-bottom: 8px; }
    .quiet { color: #6d675e; }
    .closing { margin-top: 8mm; border-top: 1px solid #ddd4c8; padding-top: 12px; color: #5e584f; font-size: 13px; }
    .foot { margin-top: 10mm; color: #8a8176; font-size: 11px; letter-spacing: 0.04em; }
  </style>
</head>
<body>
  <section class="cover">
    <div class="brand">NounnLabs</div>
    <div class="eyebrow">Business assessment</div>
    <div class="mark"></div>
    <h1>How ${esc(company)}<br />can operate with<br /><span class="accent">more clarity.</span></h1>
    <p class="intro">Prepared for ${esc(contact.fullName || "the leadership team")}${profile.role ? `, ${esc(profile.role)}` : ""}. This assessment uses only the answers submitted to NounnLabs.</p>
    <div class="cover-meta">
      <div><span>Company</span>${esc(company)}</div>
      <div><span>Industry</span>${esc(profile.industry || "—")}</div>
      <div><span>Size and location</span>${esc([profile.companySize, profile.country].filter(Boolean).join(" · ") || "—")}</div>
      <div><span>Prepared</span>${esc(prepared)}</div>
    </div>
  </section>

  <section class="part">
    <div class="part-kicker">01</div>
    <h2>Executive summary</h2>
    <div class="rule"></div>
    ${paragraphs(report.executiveSummary)}
    <div class="foot">NounnLabs · Confidential · ${esc(company)}</div>
  </section>

  <section class="part">
    <div class="part-kicker">02</div>
    <h2>Digital maturity</h2>
    <div class="rule"></div>
    <div class="level">${esc(maturity.level)}</div>
    ${paragraphs(maturity.rationale)}
    <div class="split">
      <div class="panel"><h3>What is already working</h3>${bullets(maturity.strengths)}</div>
      <div class="panel"><h3>What is missing</h3>${bullets(maturity.gaps)}</div>
    </div>
    <div class="foot">NounnLabs · Confidential · ${esc(company)}</div>
  </section>

  <section class="part">
    <div class="part-kicker">03</div>
    <h2>Operational bottlenecks</h2>
    <div class="rule"></div>
    ${cards(report.operationalBottlenecks, { title: "title", body: "detail", note: "evidence", label: "From your answers" })}
    <div class="foot">NounnLabs · Confidential · ${esc(company)}</div>
  </section>

  <section class="part">
    <div class="part-kicker">04</div>
    <h2>Automation opportunities</h2>
    <div class="rule"></div>
    ${cards(report.automationOpportunities, { title: "title", body: "detail", note: "whyItFits", label: "Why this fits" })}
    <div class="foot">NounnLabs · Confidential · ${esc(company)}</div>
  </section>

  <section class="part">
    <div class="part-kicker">05</div>
    <h2>Technology recommendations</h2>
    <div class="rule"></div>
    ${cards(report.technologyRecommendations, { title: "title", body: "detail", note: "fit", label: "Fit" })}
    <div class="foot">NounnLabs · Confidential · ${esc(company)}</div>
  </section>

  <section class="part">
    <div class="part-kicker">06</div>
    <h2>90-day improvement roadmap</h2>
    <div class="rule"></div>
    <div class="phases">
      <div class="phase"><h3>Days 1–30</h3>${bullets(report.roadmap90Days.days1to30)}</div>
      <div class="phase"><h3>Days 31–60</h3>${bullets(report.roadmap90Days.days31to60)}</div>
      <div class="phase"><h3>Days 61–90</h3>${bullets(report.roadmap90Days.days61to90)}</div>
    </div>
    <div class="foot">NounnLabs · Confidential · ${esc(company)}</div>
  </section>

  <section class="part">
    <div class="part-kicker">07</div>
    <h2>Recommended next steps</h2>
    <div class="rule"></div>
    ${bullets(report.nextSteps)}
    <p class="closing">This assessment is based only on the information submitted to NounnLabs. It does not estimate cost, savings, revenue or any other financial result. Recommendations should be checked against how the team actually works before anything is bought or built.</p>
    <div class="foot">NounnLabs · Technology advisory &amp; engineering · ${esc(prepared)}</div>
  </section>
</body>
</html>`;
}
