import mongoose from "mongoose";

const responseSchema = new mongoose.Schema(
  {
    section: String,
    id: String,
    question: String,
    answer: String,
  },
  { _id: false },
);

const assessmentSchema = new mongoose.Schema(
  {
    profile: {
      industryId: String,
      industry: String,
      companySize: String,
      country: String,
      role: String,
    },
    responses: [responseSchema],
    contact: {
      fullName: String,
      companyName: String,
      email: String,
      website: String,
      phone: String,
      consentToDiscuss: Boolean,
    },
    notification: {
      sent: { type: Boolean, default: false },
      error: { type: String, default: "" },
    },
  },
  { timestamps: true },
);

export const Assessment = mongoose.model("Assessment", assessmentSchema);
