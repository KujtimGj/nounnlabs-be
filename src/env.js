import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";

export function loadServerEnv() {
  const file = path.resolve(".env");
  if (!fs.existsSync(file)) return;
  const parsed = dotenv.parse(fs.readFileSync(file));
  if (parsed.OPENAI_API_KEY || parsed.OPENAI_MODEL) {
    console.error("Remove OPENAI_API_KEY and OPENAI_MODEL from backend/.env. They belong only in backend/.env.cli, which the API server does not read.");
    process.exit(1);
  }
  for (const [key, value] of Object.entries(parsed)) {
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

export function loadCliEnv() {
  const file = path.resolve(".env.cli");
  if (!fs.existsSync(file)) {
    console.error("Create backend/.env.cli from .env.cli.example. The report command reads only that file.");
    process.exit(1);
  }
  const parsed = dotenv.parse(fs.readFileSync(file));
  for (const [key, value] of Object.entries(parsed)) process.env[key] = value;
}
