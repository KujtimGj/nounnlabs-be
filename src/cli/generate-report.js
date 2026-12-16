import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import OpenAI from "openai";
import { loadCliEnv } from "../env.js";
import { Assessment } from "../models/Assessment.js";
import { assertReport, reportSchema } from "../report/schema.js";
import { renderReportHtml } from "../report/template.js";
import { writePdf } from "../report/pdf.js";

loadCliEnv();

const id = process.argv[2];
if (!id) {
  console.error("Usage: npm run generate-report -- <assessmentId>");
  process.exit(1);
}
if (!process.env.OPENAI_API_KEY) {
  console.error("Set OPENAI_API_KEY in backend/.env.cli. The API server does not read that file.");
  process.exit(1);
}
if (!process.env.MONGODB_URI) {
  console.error("Set MONGODB_URI in backend/.env.cli.");
  process.exit(1);
}

const system = `You are a senior business technology consultant writing a private assessment for NounnLabs.
Use only the submitted answers. Do not invent tools, team members, volumes, locations, costs, savings, revenue, timelines the client did not imply, or any financial projection.
If an answer is missing or too general, say so in plain language instead of filling the gap.
Be specific and practical. Prefer a clearer record of the work, a cleaner handoff, and better use of tools they already named before recommending a new system.
Write for an owner or operator in simple English. Do not mention that you are a model.
The digital maturity level must be exactly one of: Early, Developing, Established, Advanced.
Each bottleneck's evidence must point to a submitted answer. Each recommendation must be something this business could start from the situation described.
Keep the executive summary under 160 words. Keep each explanation to two or four sentences. Provide three to five items in each list.`;

await mongoose.connect(process.env.MONGODB_URI);
try {
  if (!mongoose.isValidObjectId(id)) throw new Error("That assessment id is not valid.");
  const assessment = await Assessment.findById(id).lean();
  if (!assessment) throw new Error("No assessment was found with that id.");

  const source = {
    profile: assessment.profile,
    contact: {
      fullName: assessment.contact.fullName,
      companyName: assessment.contact.companyName,
      email: assessment.contact.email,
      website: assessment.contact.website,
      phone: assessment.contact.phone,
      consentToDiscuss: assessment.contact.consentToDiscuss,
    },
    responses: assessment.responses.map((item) => ({
      section: item.section,
      question: item.question,
      answer: item.answer,
    })),
  };

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const completion = await client.chat.completions.create({
    model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
    temperature: 0.2,
    messages: [
      { role: "system", content: system },
      { role: "user", content: JSON.stringify(source) },
    ],
    response_format: {
      type: "json_schema",
      json_schema: { name: "nounnlabs_business_assessment", strict: true, schema: reportSchema },
    },
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) throw new Error("The model returned an empty response.");
  const report = JSON.parse(content);
  assertReport(report);

  const document = {
    assessmentId: String(assessment._id),
    generatedAt: new Date().toISOString(),
    model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
    source,
    report,
  };

  const directory = path.resolve("reports");
  fs.mkdirSync(directory, { recursive: true });
  const base = path.join(directory, String(assessment._id));
  fs.writeFileSync(`${base}.json`, `${JSON.stringify(document, null, 2)}\n`);
  await writePdf(renderReportHtml(document), `${base}.pdf`);
  console.log(`Saved ${base}.json`);
  console.log(`Saved ${base}.pdf`);
  console.log("Review and edit the JSON, then run npm run render-report -- <file>. This command does not email anyone.");
} finally {
  await mongoose.disconnect();
}
