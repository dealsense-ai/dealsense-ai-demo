# DealSense AI — Business Deal Evaluation & Financial Feasibility System
**Academic Partnership:** Al Yamamah University × Elm Company (شركة علم) — Graduation Project  
**Team Members:** Fajer Alfarhan • Alanoud Almutref • Layan Albalood • Wasan Alhamid  
**Academic Supervisor:** Dr. Mohammed Albakri  
**Deliverable Phase:** Stage 6 — Documentation and Final Reports (Due 24 December 2026 • Engine `v5.0.0`)

---

## 1. Executive Project Summary

**DealSense AI** is an AI-Based Decision Support System for Business Deal Evaluation and Financial Feasibility tailored to Elm Company's consulting and digital transformation engagements in Saudi Riyals (SAR).

Across **Stages 1 through 6**, we engineered, tested, and documented a complete 4-tier hybrid platform (`React 18 + TypeScript + Tailwind Material You` + `Python FastAPI v5.0` + `OpenAI gpt-4o-mini` + `MySQL 8.0`):
- **Strict Separation of Concerns:** All financial math (`Gross Margin %`, `Net Profit SAR`, `62%/23%/15%` delivery cost pillars, `ROI %`, `8.0%` multi-year WACC/NPV discounting, `10%/15%/20%` partner-share scenarios across `VAS Revenue Pool`, `Net Profit`, and `Gross Revenue`, and `Go >= 15.0%` / `Conditional 10.0%–14.99%` / `No-Go < 10.0%` threshold verdicts) executes 100% deterministically in `backend/financial_engine.py` (`0.00%` mathematical variance across 52 benchmark assertions).
- **Guardrailed Live OpenAI Integration:** `backend/ai_service.py` uses OpenAI Structured Outputs (`gpt-4o-mini`, `strict: true`) with verbatim source citations, missing-budget null-hint anti-hallucination, and automatic zero-key offline fallback.
- **Dual Human-in-the-Loop Governance:** Mandatory Step 2 consultant verification & stepper gate (`HITL-xxxx`) plus Step 5 executive authorization sealed with deterministic **`SHA-256` verification hashes (`SIG-xxxx`)** on printable A4 Investment Committee Memoranda.
- **Verified Production QA Baseline:** `14 / 14` Pytest suites (`220` assertions passing 100%), HTTP `POST /api/v1/evaluate` **`p95 = 4.48 ms`** (**22× faster** than the `<100 ms` SLA target), `6 / 6` closed integration defects (`DEF-501`–`DEF-506`), and `100%` simulated SAR data isolation (`is_simulated_data = 1`).

---

## 2. Stage 6 Final Documentation & Presentation Suite

All final capstone documents, database schemas, and presentation decks are located in **`Milestone_6_Deliverables_and_Guides/`**:
- **Unified Complete Report (Technical Report + User Manual):** `Milestone_6_Complete_Combined_Report.docx`
- **Standalone Final Technical Report:** `Milestone_6_Deliverables_and_Guides/Milestone_6_Final_Technical_Report.docx`
- **Comprehensive End-User & Admin Guide:** `Milestone_6_Deliverables_and_Guides/DealSense_AI_Comprehensive_User_and_Admin_Guide.docx`
- **12-Slide Final Capstone Presentation Deck (3 Formats):**
  - Editable PowerPoint + Speaker Notes: `Milestone_6_Deliverables_and_Guides/DealSense_AI_Final_Capstone_Presentation.pptx`
  - Widescreen Vector PDF Deck: `Milestone_6_Deliverables_and_Guides/DealSense_AI_Final_Capstone_Presentation.pdf`
  - Interactive Web Deck (`←`/`→`, `N` for Notes, `F` for Fullscreen): `Milestone_6_Deliverables_and_Guides/DealSense_AI_Interactive_Presentation_Deck.html`
- **Master 11-Table MySQL 8.0 Database Schema:** `Milestone_6_Deliverables_and_Guides/MySQL_Stage6_Master_Complete_Database_Schema.sql`
- **A1 Print Exhibition Poster:** `Exhibition_Poster/DealSense_AI_Exhibition_Poster_Print_A1.pdf`

---

## 3. Environment Setup & Quick Launch

### Step 1: Optional OpenAI `.env` Configuration
Copy `.env.example` to `.env` in the project root (omit `.env` to run 100% offline using the deterministic fallback engine):
```ini
OPENAI_API_KEY=sk-proj-...
OPENAI_MODEL=gpt-4o-mini
```

### Step 2: Launch the Full System
- **One-Click Windows Launcher:** Double-click **`start_stage6_final_demo.bat`**
- **Manual Terminal Commands:**
  ```bash
  # Run all 14 automated Financial, Live OpenAI & Stage 5/6 Integration Pytest suites
  npm test

  # Terminal 1 — Start Python FastAPI v5.0 Backend (http://127.0.0.1:8000)
  npm run backend

  # Terminal 2 — Start React + Vite Dashboard (http://localhost:5173)
  npm run dev
  ```
Open **`http://localhost:5173/`** in your browser.
