import nodemailer from "nodemailer";

const sectionTitle = {
  profile: "Business profile",
  operations: "Operations",
  technology: "Technology and challenges",
};

function transport() {
  if (!process.env.SMTP_HOST || !process.env.NOTIFY_TO) return null;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      : undefined,
  });
}

export async function sendAssessmentNotification(assessment) {
  const mail = transport();
  if (!mail) throw new Error("SMTP is not configured");
  const { contact, profile, responses } = assessment;
  const grouped = ["profile", "operations", "technology"].map((section) => {
    const items = responses.filter((item) => item.section === section);
    if (!items.length) return "";
    return [
      sectionTitle[section],
      ...items.flatMap((item) => [item.question, item.answer, ""]),
    ].join("\n");
  }).filter(Boolean);

  const text = [
    `${contact.fullName} submitted a business assessment for ${contact.companyName}.`,
    "",
    `Email: ${contact.email}`,
    `Phone: ${contact.phone || "—"}`,
    `Website: ${contact.website || "—"}`,
    `Consent to discuss: ${contact.consentToDiscuss ? "yes" : "no"}`,
    `Industry: ${profile.industry}`,
    `Company size: ${profile.companySize}`,
    `Country: ${profile.country}`,
    `Role: ${profile.role}`,
    `Record: ${assessment._id}`,
    "",
    ...grouped,
    "Generate the report locally when you are ready:",
    `npm run generate-report -- ${assessment._id}`,
  ].join("\n");

  await mail.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: process.env.NOTIFY_TO,
    replyTo: contact.email,
    subject: `Business assessment · ${contact.companyName}`,
    text,
  });
}
