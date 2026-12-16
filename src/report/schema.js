export const reportSchema = {
  type: "object",
  additionalProperties: false,
  required: [
    "executiveSummary",
    "digitalMaturity",
    "operationalBottlenecks",
    "automationOpportunities",
    "technologyRecommendations",
    "roadmap90Days",
    "nextSteps",
  ],
  properties: {
    executiveSummary: { type: "string" },
    digitalMaturity: {
      type: "object",
      additionalProperties: false,
      required: ["level", "rationale", "strengths", "gaps"],
      properties: {
        level: { type: "string", enum: ["Early", "Developing", "Established", "Advanced"] },
        rationale: { type: "string" },
        strengths: { type: "array", items: { type: "string" } },
        gaps: { type: "array", items: { type: "string" } },
      },
    },
    operationalBottlenecks: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "detail", "evidence"],
        properties: {
          title: { type: "string" },
          detail: { type: "string" },
          evidence: { type: "string" },
        },
      },
    },
    automationOpportunities: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "detail", "whyItFits"],
        properties: {
          title: { type: "string" },
          detail: { type: "string" },
          whyItFits: { type: "string" },
        },
      },
    },
    technologyRecommendations: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "detail", "fit"],
        properties: {
          title: { type: "string" },
          detail: { type: "string" },
          fit: { type: "string" },
        },
      },
    },
    roadmap90Days: {
      type: "object",
      additionalProperties: false,
      required: ["days1to30", "days31to60", "days61to90"],
      properties: {
        days1to30: { type: "array", items: { type: "string" } },
        days31to60: { type: "array", items: { type: "string" } },
        days61to90: { type: "array", items: { type: "string" } },
      },
    },
    nextSteps: { type: "array", items: { type: "string" } },
  },
};

function isStringList(value) {
  return Array.isArray(value) && value.length > 0 && value.every((item) => typeof item === "string" && item.trim());
}

function cardsOk(items, keys) {
  return Array.isArray(items) && items.length > 0 && items.every((item) => keys.every((key) => typeof item?.[key] === "string" && item[key].trim()));
}

export function assertReport(report) {
  const level = report?.digitalMaturity?.level;
  const roadmap = report?.roadmap90Days;
  const ok = typeof report?.executiveSummary === "string"
    && ["Early", "Developing", "Established", "Advanced"].includes(level)
    && typeof report.digitalMaturity.rationale === "string"
    && isStringList(report.digitalMaturity.strengths)
    && isStringList(report.digitalMaturity.gaps)
    && cardsOk(report.operationalBottlenecks, ["title", "detail", "evidence"])
    && cardsOk(report.automationOpportunities, ["title", "detail", "whyItFits"])
    && cardsOk(report.technologyRecommendations, ["title", "detail", "fit"])
    && isStringList(roadmap?.days1to30)
    && isStringList(roadmap?.days31to60)
    && isStringList(roadmap?.days61to90)
    && isStringList(report.nextSteps);
  if (!ok) throw new Error("The model response did not match the assessment structure.");
}
