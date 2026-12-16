import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { assertReport } from "../report/schema.js";
import { renderReportHtml } from "../report/template.js";
import { writePdf } from "../report/pdf.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const document = JSON.parse(fs.readFileSync(path.join(root, "samples", "fictional-report.json"), "utf8"));
assertReport(document.report);
const pdf = path.join(root, "samples", "nounnlabs-business-assessment-sample.pdf");
await writePdf(renderReportHtml(document), pdf);
console.log(`Saved ${pdf}`);
