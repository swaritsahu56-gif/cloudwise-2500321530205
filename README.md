# CloudWise — Service-Model, Cloud Economics & Elasticity Advisor

> **48-Hour Cloud Computing Hackathon (CIA Assessment — Units 1, 2 & 3)**  
> **Problem Statement 2:** CloudWise, a service-model and cost advisor

## Student & Submission Metadata

| Field | Value |
| :--- | :--- |
| **Student Name** | Swarit Sahu |
| **Roll Number** | `2500321530205` |
| **Section** | AIML-B |
| **Problem Chosen** | Problem 2 — CloudWise (Service-Model & Cost Advisor) |
| **Personal Variant Suffix** | `05` (last two digits of `2500321530205`) |
| **Public GitHub Repository** | [https://github.com/swaritsahu56-gif/cloudwise-2500321530205](https://github.com/swaritsahu56-gif/cloudwise-2500321530205) |
| **Architecture Diagram Link** | [https://github.com/swaritsahu56-gif/cloudwise-2500321530205/blob/main/docs/architecture.png](https://github.com/swaritsahu56-gif/cloudwise-2500321530205/blob/main/docs/architecture.png) |
| **Live Frontend URL (Vercel)** | [https://cloudwise-plum.vercel.app](https://cloudwise-plum.vercel.app) |
| **Backend `/health` URL (Render)** | [https://cloudwise-2500321530205.onrender.com/health](https://cloudwise-2500321530205.onrender.com/health) |
| **Evaluator Test Login** | Email: `evaluator@abescloud.edu` · Password: `Eval@Cloud2026!` |

---

## Architecture Diagram

![CloudWise Architecture Diagram](./docs/architecture.png)

*(Vector source also available at [`./docs/architecture.svg`](./docs/architecture.svg).)*

---

## Cloud Services Used Per Layer (Zero-Cost Approved Stack)

| Layer | Technology | Hosting Platform (Free Plan) |
| :--- | :--- | :--- |
| **Frontend / Presentation** | React 18, Vite, Custom SVG Charts | **Vercel** (Hobby Free Tier, no card) |
| **Backend / Compute** | Node.js 20+, Express REST API, JWT + bcryptjs | **Render** (Free Web Service, no card) |
| **Database / Persistence** | PostgreSQL (`pg` Pool, JSONB scenarios) + local seeded fallback | **Neon** / **Supabase** Free Tier (`DATABASE_URL`) |
| **Source Code & Diagram** | Git + GitHub CI/CD auto-deploys + PNG diagram hosting | **GitHub** (Public Repository) |

---

## Implemented Features (Units 1, 2 & 3)

1. **Service & Deployment Model Advisor (`/api/advisor/recommend`)**
   - Evaluates 8 workload inputs (workload category, DevOps expertise, OS control need, compliance sensitivity, traffic pattern, existing infra, consortium governance, time-to-market).
   - Recommends **Service Model** (**IaaS**, **PaaS**, or **SaaS**) and **Deployment Model** (**Public**, **Private**, **Hybrid**, or **Community Cloud**) with normalized fit scores and explanations.
   - Displays **Shared Responsibility Matrix** and alignment with the **5 NIST Essential Cloud Characteristics** (*On-Demand Self-Service, Broad Network Access, Resource Pooling, Rapid Elasticity, Measured Service*).
2. **ABES Cloud Monthly Cost & Economics Comparator (`/api/advisor/compare-costs`)**
   - Side-by-side comparison of **IaaS (`ABES Compute Engine`)**, **PaaS (`ABES App Engine`)**, **SaaS (`ABES Campus Suite`)**, and **On-Premises CapEx Baseline** in **USD (`$`)** and **INR (`₹`)**.
   - Demonstrates **Cloud Economics**: infrastructure bill vs Ops labor TCO, pay-as-you-go elasticity savings (`activeHoursPerDay` vs 24×7), and **12-Month Cumulative Cash Outflow** comparing Day-1 hardware CapEx vs smooth Cloud OpEx.
3. **24-Hour Auto-Scaling & Elasticity Simulator (`/api/advisor/simulate-scaling`)**
   - Simulates hourly traffic (`00:00`–`23:00`) across campus presets (*ABES Exam Portal*, *Steady Office Hours*, *Hackathon Burst*).
   - Contrasts **Static Fixed Provisioning** (sized for peak load 24 hours a day) against **Elastic Auto-Scaling** (`minInstances`..`maxInstances`, `scaleOutThresholdPct`, `scaleInThresholdPct`), outputting hourly telemetry, scale-out/scale-in event logs, SLA breach detection, and monthly savings %.
4. **Evaluator Auth & Multi-Tenant Scenario Persistence (`/api/auth/*`, `/api/scenarios`)**
   - JWT authentication with a 1-click seeded **Evaluator Test Account** (`evaluator@abescloud.edu` / `Eval@Cloud2026!`) plus student registration.
   - Scoped scenario saving and deletion per authenticated user.

---

## Personal Variant (`05`) Parameters

Configured centrally in [`backend/src/config/abesCloudConfig.js`](./backend/src/config/abesCloudConfig.js) from Roll No `2500321530205` (suffix `05`):

- `baselineVcpu`: `2 + (05 % 3) = 4 vCPUs`
- `baselineRamGb`: `8 + (05 % 3) * 4 = 16 GB`
- `baselineStorageGb`: `50 + (05 * 10) = 100 GB`
- `baselineBandwidthGb`: `200 + (05 * 10) = 250 GB/mo`
- `baselineUsers`: `500 + (05 * 50) = 750 users`
- `peakSpikeMultiplier`: `2.0 + (05 * 0.1) = 2.5x`

*(Note: Because `ABES_RATE_CARD` and `PERSONAL_VARIANT` are isolated in `backend/src/config/abesCloudConfig.js`, any rate-card figure from the faculty PDF can be updated in one place without touching application logic.)*

---

## Mandatory `/health` Endpoint

`GET /health` returns HTTP `200 OK` with JSON containing `roll_no`, `problem`, and `commit`:

```json
{
  "status": "ok",
  "roll_no": "2500321530205",
  "student_name": "Swarit Sahu",
  "section": "AIML-B",
  "problem": "Problem 2: CloudWise",
  "problem_code": "cloudwise",
  "variant_suffix": "05",
  "commit": "<git_commit_sha>",
  "database": "postgresql",
  "uptime_seconds": 12,
  "timestamp": "2026-12-20T03:30:00.000Z"
}
```

---

## Local Setup & Testing

```bash
# 1. Backend
cd backend
cp .env.example .env
npm install
npm test
npm start

# 2. Frontend (new terminal)
cd frontend
cp .env.example .env
npm install
npm run dev
```

---

## Zero-Cost & Originality Declaration

- Deployed strictly on free-tier plans (**Vercel**, **Render**, **Neon**, **GitHub**) with **zero credit/debit card** usage.
- I declare that this submission represents my own work built for the Cloud Computing 48-hour hackathon, with any AI assistance transparently disclosed in the submission form.
