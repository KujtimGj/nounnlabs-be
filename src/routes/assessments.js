import rateLimit from "express-rate-limit";
import { Assessment } from "../models/Assessment.js";
import { sendAssessmentNotification } from "../mail.js";
import { validateAssessment } from "../validate.js";

export const assessmentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many submissions from this network. Please try again later." },
});

export async function createAssessment(req, res) {
  const checked = validateAssessment(req.body);
  if (checked.spam) return res.status(201).json({ ok: true });

  const assessment = await Assessment.create(checked.value);
  try {
    await sendAssessmentNotification(assessment);
    assessment.notification = { sent: true, error: "" };
  } catch (error) {
    assessment.notification = { sent: false, error: String(error.message || "Notification failed").slice(0, 300) };
    console.error(`Notification failed for ${assessment._id}: ${assessment.notification.error}`);
  }
  await assessment.save();
  console.log(`Assessment saved ${assessment._id}`);
  res.status(201).json({ ok: true, id: assessment._id });
}
