const INDUSTRIES = new Set([
  "manufacturing",
  "furniture",
  "retail",
  "ecommerce",
  "construction",
  "logistics",
  "field-services",
  "hospitality",
  "education",
  "ngo",
  "general",
]);

const REQUIRED_IDS = [
  "industry",
  "company-size",
  "country",
  "role",
  "tools",
  "repetitive-work",
  "manual-entry",
  "challenges",
  "priorities",
  "timeline",
];

const SECTIONS = new Set(["profile", "operations", "technology"]);

function clean(value, max, label) {
  const text = String(value ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim();
  if (!text) return "";
  if (text.length > max) {
    const error = new Error(`${label} is too long.`);
    error.status = 400;
    throw error;
  }
  return text;
}

function required(value, max, label) {
  const text = clean(value, max, label);
  if (!text) {
    const error = new Error(`${label} is required.`);
    error.status = 400;
    throw error;
  }
  return text;
}

export function validateAssessment(body) {
  if (!body || typeof body !== "object") fail("The submission could not be read.");
  if (String(body.companyFax ?? "").trim()) return { spam: true };

  const started = Date.parse(body.startedAt);
  if (!Number.isFinite(started)) fail("The submission could not be checked. Please reload the page.");
  const age = Date.now() - started;
  if (age < 4000 || age > 1000 * 60 * 60 * 24) {
    fail("Please take a moment to review your answers, then submit again.");
  }

  const profile = body.profile ?? {};
  const industryId = required(profile.industryId, 40, "Industry");
  if (!INDUSTRIES.has(industryId)) fail("Choose an industry from the list.");

  const contactIn = body.contact ?? {};
  const email = required(contactIn.email, 200, "Email").toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail("Enter a valid email address.");
  const website = clean(contactIn.website, 200, "Website");
  if (website && (/\s/.test(website) || !website.includes("."))) fail("Website should look like a domain, or be left blank.");

  if (!Array.isArray(body.responses) || body.responses.length < 15 || body.responses.length > 20) {
    fail("The assessment is incomplete.");
  }

  const responses = body.responses.map((item, index) => {
    const id = required(item?.id, 40, "Question");
    if (!/^[a-z0-9-]{2,40}$/.test(id)) fail("The assessment is incomplete.");
    const section = required(item?.section, 20, "Section");
    if (!SECTIONS.has(section)) fail("The assessment is incomplete.");
    return {
      section,
      id,
      question: required(item?.question, 300, `Question ${index + 1}`),
      answer: required(item?.answer, item?.id === "open-problem" ? 2000 : 800, `Answer ${index + 1}`),
    };
  });

  const ids = new Set(responses.map((item) => item.id));
  for (const id of REQUIRED_IDS) {
    if (!ids.has(id)) fail("The assessment is incomplete.");
  }
  const operations = responses.filter((item) => item.section === "operations");
  if (operations.length < 4 || operations.length > 6) fail("The assessment is incomplete.");

  const byId = Object.fromEntries(responses.map((item) => [item.id, item.answer]));
  return {
    spam: false,
    value: {
      profile: {
        industryId,
        industry: required(profile.industry, 80, "Industry"),
        companySize: byId["company-size"],
        country: byId.country,
        role: byId.role,
      },
      responses,
      contact: {
        fullName: required(contactIn.fullName, 120, "Full name"),
        companyName: required(contactIn.companyName, 160, "Company name"),
        email,
        website,
        phone: clean(contactIn.phone, 40, "Phone"),
        consentToDiscuss: contactIn.consentToDiscuss === true,
      },
    },
  };
}

function fail(message) {
  const error = new Error(message);
  error.status = 400;
  throw error;
}
