# CloudWise — Deployment & Google Form Submission Sheet

**Student:** Swarit Sahu | **Roll No:** `2500321530205` | **Section:** AIML-B  
**Problem:** Problem 2 — CloudWise (Service-Model and Cost Advisor)

> **Important Check Before Pushing:**  
> If your faculty PDF specifies exact numbers for the **ABES Cloud Rate Card** or **Variant `05`**, open [`backend/src/config/abesCloudConfig.js`](./backend/src/config/abesCloudConfig.js), adjust those constants if needed, and re-run `npm test` inside `backend/`.

---

## Part 1: Deploy in ~10 Minutes (100% Free, Zero Card)

### Step 1 — Public GitHub Repository (Created & Pushed!)
Your public repository is hosted at:
`https://github.com/swaritsahu56-gif/cloudwise-2500321530205`

If you edit `backend/src/config/abesCloudConfig.js` or `README.md`, push updates with:
```powershell
git add .
git commit -m "Update configuration or live URLs"
git push
```

### Step 2 — Create Free Database on Neon (2 minutes, no card)
1. Sign into [neon.tech](https://neon.tech) with GitHub.
2. Create a free project (`cloudwise-db`).
3. Copy the **Connection String** (`postgresql://...sslmode=require`).

### Step 3 — Deploy Backend on Render (3 minutes, no card)
1. Sign into [render.com](https://render.com) with GitHub.
2. Click **New + → Web Service** → connect `cloudwise-2500321530205`.
3. Configure:
   - **Root Directory:** `backend`
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Plan:** `Free`
4. Add Environment Variables:
   - `NODE_ENV` = `production`
   - `JWT_SECRET` = `<any-long-random-string>`
   - `DATABASE_URL` = `<your-neon-postgresql-connection-string>`
   - `CORS_ORIGIN` = `*` (you can tighten to your Vercel URL once deployed)
5. Deploy and verify `https://<your-render-service>.onrender.com/health` returns JSON with `roll_no`, `problem`, and `commit`.

### Step 4 — Deploy Frontend on Vercel (2 minutes, no card)
1. Sign into [vercel.com](https://vercel.com) with GitHub.
2. Click **Add New → Project** → import `cloudwise-2500321530205`.
3. Configure:
   - **Root Directory:** `frontend`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add Environment Variable:
   - `VITE_API_URL` = `https://<your-render-service>.onrender.com` *(no trailing slash)*
5. Click **Deploy**. Open your Vercel URL, wait for the green `API OK` pill in the top bar, and test the 1-click Evaluator Login!
6. *(Optional)* Update `README.md` with your live Vercel & Render URLs and commit/push.

---

## Part 2: Copy-Paste Answers for Every Google Form Field

| Google Form Field | Exact Value to Enter |
| :--- | :--- |
| **Roll Number** | `2500321530205` |
| **Name** | `Swarit Sahu` |
| **Section** | `AIML-B` |
| **Problem Chosen** | `Problem 2: CloudWise` |
| **Deployed frontend URL** | `https://<your-vercel-app>.vercel.app` *(copy from Vercel dashboard)* |
| **Backend /health endpoint URL** | `https://<your-render-service>.onrender.com/health` *(copy from Render dashboard)* |
| **Public GitHub repository URL** | `https://github.com/swaritsahu56-gif/cloudwise-2500321530205` |
| **Demo video link (2 to 3 minutes)** | Upload your screen recording (see script below) to YouTube (Unlisted) or Google Drive ("Anyone with the link can view") |
| **Architecture diagram link (PNG or PDF)** | `https://github.com/swaritsahu56-gif/cloudwise-2500321530205/blob/main/docs/architecture.png` |
| **Cloud services used for each layer** | `Frontend: React 18 + Vite hosted on Vercel (Hobby Free). Backend: Node.js + Express REST API hosted on Render (Free Web Service). Database: Serverless PostgreSQL on Neon (Free Tier) with automatic JSON fallback. Source & Architecture Diagram: Public GitHub Repository.` |
| **Test login for evaluators** | `Email: evaluator@abescloud.edu | Password: Eval@Cloud2026! (1-click Evaluator Sign-In button also provided on login modal)` |
| **AI tools used and what for** | `Antigravity AI assistant — used for scaffolding full-stack Express/React architecture, ABES Cloud rate-card cost formulas, SVG charts, automated tests, and documentation, verified locally.` |
| **Declaration** | Tick/accept: work is my own and deployed strictly on free-tier plans with zero payment. |

---

## Part 3: 2 to 3 Minute Demo Video Script

Record your screen at `1280×720` or `1920×1080` using OBS / Windows Game Bar (`Win + G`) / Loom:

- **0:00 – 0:25 | Intro & Live Health Check:**  
  Show your Vercel frontend URL (`CloudWise`), highlight your header (`Swarit Sahu · 2500321530205 · AIML-B · Variant #05` and the green `API OK` pill). Open a browser tab to `https://<your-render-service>.onrender.com/health` and show the live JSON (`roll_no`, `problem`, `commit`, `database`).
- **0:25 – 0:55 | Service & Deployment Advisor (Units 1 & 2):**  
  Select `ABES Exam Portal (Variant #05)` → show **PaaS on Community/Public Cloud** recommendation, score bars, **Shared Responsibility Matrix**, and **5 NIST Essential Characteristics**. Switch to `Department SaaS Suite` or `AI/ML GPU Lab Migration` to prove live recalculation.
- **0:55 – 1:35 | ABES Cloud Cost Comparator (Cloud Economics):**  
  Click **Compare Monthly Cost**. Show `IaaS`, `PaaS`, `SaaS`, and `On-Premises` side-by-side. Toggle `USD ($)` ↔ `INR (₹)`. Adjust **SaaS User Seats** (from `15` to `250`) to show the SaaS vs PaaS cost crossover, and point to the **12-Month Cumulative TCO** chart proving Day-1 On-Prem CapEx vs smooth Cloud OpEx.
- **1:35 – 2:20 | 24-Hour Auto-Scaling Simulator (Rapid Elasticity & Measured Service):**  
  Open **24h Auto-Scaling Simulator**. Point to the red dashed **Static Provisioning** line vs blue **Elastic Auto-Scaled** bars and green **Traffic RPS** curve. Show the **Scale-Out / Scale-In Event Log** and highlight the **Monthly Cost Savings %**.
- **2:20 – 2:45 | Evaluator Auth & Persistence + Wrap-up:**  
  Click **Evaluator / Sign In** → click **1-Click Sign In as Evaluator**, save the simulation, open **Saved Scenarios & Rate Card** to show it persisted in PostgreSQL, and show the ABES Cloud Rate Card & Variant #05 formulas. Thank evaluators!

---

## Part 4: Viva Quick-Prep (Units 1, 2 & 3)

1. **What are the 5 NIST Essential Characteristics?**  
   On-Demand Self-Service, Broad Network Access, Resource Pooling, Rapid Elasticity, and Measured Service.
2. **How does Shared Responsibility change from IaaS → PaaS → SaaS?**  
   In **IaaS**, the customer patches the Guest OS, runtime, and apps while the provider manages hypervisor/hardware. In **PaaS**, the provider also manages the OS & runtime so developers only manage apps & data. In **SaaS**, the provider manages everything except user accounts/RBAC and tenant data.
3. **Why did you choose Public / Community / Hybrid vs Private?**  
   Public Cloud maximizes resource pooling and OpEx elasticity for bursty campus apps; Community Cloud fits inter-college/ABES academic policies; Hybrid lets on-prem core data burst to public cloud during exam peaks; Private gives strict single-tenant isolation.
4. **CapEx vs OpEx & Auto-Scaling Economics?**  
   On-Premises requires large Day-1 hardware CapEx and fixed 24×7 provisioning for peak load. Cloud converts CapEx to metered OpEx and uses auto-scaling so you only pay for active instance-hours during traffic peaks.
