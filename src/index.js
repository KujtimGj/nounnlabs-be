import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { loadServerEnv } from "./env.js";
import { assessmentLimiter, createAssessment } from "./routes/assessments.js";

loadServerEnv();

const app = express();
app.disable("x-powered-by");
if (process.env.TRUST_PROXY === "1") app.set("trust proxy", 1);
app.use(express.json({ limit: "100kb" }));

const origins = (process.env.CLIENT_ORIGIN || "http://localhost:8080")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
app.use(cors({ origin: origins, methods: ["GET", "POST"] }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, database: mongoose.connection.readyState === 1 ? "connected" : "disconnected" });
});

app.post("/api/assessments", assessmentLimiter, (req, res, next) => {
  createAssessment(req, res).catch(next);
});

app.use((error, _req, res, _next) => {
  const status = error.status || 500;
  if (status >= 500) console.error(error);
  res.status(status).json({ error: status === 400 ? error.message : "We could not save the assessment. Please try again." });
});

const port = Number(process.env.PORT || 4000);
const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("Set MONGODB_URI in backend/.env");
  process.exit(1);
}

mongoose.connect(uri).then(() => {
  app.listen(port, () => console.log(`Assessment API listening on ${port}`));
}).catch((error) => {
  console.error(error.message);
  process.exit(1);
});
