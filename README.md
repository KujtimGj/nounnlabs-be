# Business assessment

The website lives in `nounnlabs`. The API and the private report command live in `backend`.

Visitors complete `/assessment`. The API stores the submission and emails NounnLabs. A report is created only when you run the command below. Nothing is generated or emailed to the visitor automatically.

## Website

```bash
cd nounnlabs
npm install
npm run dev
```

The site runs at `http://localhost:8080`. In development, `/api` is proxied to the API, so `nounnlabs/.env` can leave `VITE_API_URL` empty. Copy `nounnlabs/.env.example` when you deploy, and set `VITE_API_URL` to the public API origin with no trailing slash.

## API

Use Node.js 20 or newer, plus a local or hosted MongoDB.

```bash
cd backend
npm install
npx playwright install chromium
copy .env.example .env
```

On macOS or Linux, use `cp` instead of `copy`.

Set `MONGODB_URI` and the SMTP settings. `NOTIFY_TO` is the internal address that receives a submission. The lead is saved even when email is not configured; the record then keeps `notification.sent` as `false`.

```bash
npm run dev
```

The API listens on port 4000.

`POST /api/assessments` checks the payload, rejects a filled honeypot without saying so, requires the form to have been open for a few seconds, and limits each network to 5 submissions in 15 minutes.

Do not put `OPENAI_API_KEY` in `.env`. The API exits if it finds that variable there.

## Questions

Industry, profile and technology questions are separate files in `nounnlabs/src/assessment/config`. Add an industry by creating a file, then registering it in `config/industries/index.ts`. The new industry id also needs to be added to `INDUSTRIES` in `backend/src/validate.js`.

## Reports

Reports are a manual step. Copy the private environment and put the key only in that file:

```bash
copy .env.cli.example .env.cli
```

`MONGODB_URI` in `.env.cli` should match the database the API uses. Then, from `backend`:

```bash
npm run generate-report -- <assessmentId>
```

The id is printed in the API log and in the notification email. The command reads the submission, asks OpenAI for a structured assessment, and writes:

- `reports/<assessmentId>.json`
- `reports/<assessmentId>.pdf`

Edit the JSON if you want to change the wording. Rebuild the PDF with no model call:

```bash
npm run render-report -- reports/<assessmentId>.json
```

Neither command sends email. Review the PDF and send it yourself.

The model is instructed to act as a senior business technology consultant, to stay inside the submitted answers, and to avoid invented facts and financial projections. `OPENAI_MODEL` defaults to `gpt-4.1-mini`.

## Sample

`samples/nounnlabs-business-assessment-sample.pdf` is a branded report for a fictional furniture studio, Helvora Atelier. Regenerate it from the checked-in JSON without calling OpenAI:

```bash
npm run sample-report
```

The first run needs Chromium, installed with `npx playwright install chromium`.
