import fs from "node:fs";
import path from "node:path";
import { assertReport } from "../report/schema.js";
import { renderReportHtml } from "../report/template.js";
import { writePdf } from "../report/pdf.js";

const file = process.argv[2];
if (!file) {
  console.error("Usage: npm run render-report -- <report.json>");
  process.exit(1);
}
const full = path.resolve(file);
const document = JSON.parse(fs.readFileSync(full, "utf8"));
assertReport(document.report);
const pdf = full.replace(/\.json$/i, ".pdf");
await writePdf(renderReportHtml(document), pdf);
console.log(`Saved ${pdf}`);
console.log("No model was called and no email was sent.");
