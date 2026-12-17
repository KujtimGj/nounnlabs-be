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
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);
app.use(cors({ origin: origins, methods: ["GET", "POST"] }));

// Reused across invocations on serverless platforms, and by the local server.
let connecting;
export function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) return Promise.reject(Object.assign(new Error("MONGODB_URI is not set"), { status: 500 }));
  if (mongoose.connection.readyState === 1) return Promise.resolve();
  if (!connecting) {
    connecting = mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 }).catch((error) => {
      connecting = undefined;
      throw error;
    });
  }
  return connecting;
}

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    configured: {
      mongodbUri: Boolean(process.env.MONGODB_URI),
      clientOrigin: Boolean(process.env.CLIENT_ORIGIN),
      smtp: Boolean(process.env.SMTP_HOST && process.env.NOTIFY_TO),
    },
  });
});

// Reports whether the database is reachable, without exposing the connection string.
app.get("/api/health/db", (_req, res) => {
  connectDatabase().then(
    () => res.json({ ok: true, database: "connected" }),
    (error) => res.status(503).json({ ok: false, database: "unreachable", reason: String(error.name || "Error") }),
  );
});

app.post(
  "/api/assessments",
  assessmentLimiter,
  (_req, _res, next) => {
    connectDatabase().then(() => next(), next);
  },
  (req, res, next) => {
    createAssessment(req, res).catch(next);
  },
);

app.use((error, _req, res, _next) => {
  const status = error.status || 500;
  if (status >= 500) console.error(error);
  res.status(status).json({ error: status === 400 ? error.message : "We could not save the assessment. Please try again." });
});

export default app;
