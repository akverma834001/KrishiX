# 🌾 KrishiX / Krishi360

> **AI-Driven Precision Agriculture & Farm Intelligence Platform for Indian Farming**

[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688.svg?style=flat&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-19.0-61DAFB.svg?style=flat&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6.0+-646CFF.svg?style=flat&logo=vite&logoColor=white)](https://vitejs.dev/)
[![PyTorch](https://img.shields.io/badge/PyTorch-MobileNetV2-EE4C2C.svg?style=flat&logo=pytorch&logoColor=white)](https://pytorch.org/)
[![Scikit-Learn](https://img.shields.io/badge/Scikit--Learn-RandomForest-F7931E.svg?style=flat&logo=scikit-learn&logoColor=white)](https://scikit-learn.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4.0-38B2AC.svg?style=flat&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

---

## 📖 Overview

**KrishiX** (Krishi360) is an end-to-end precision agricultural decision-support platform designed to solve core challenges faced by Indian farmers and agronomic stakeholders. By uniting localized soil chemistry, agro-climatic readings, deep computer vision, and two decades of empirical crop production records, the platform provides actionable, data-backed intelligence from soil testing to harvest.

### 🌟 Core Capabilities
- 🧪 **Agro-Climatic Crop Recommendation**: Evaluates soil N-P-K, pH, temperature, humidity, and rainfall across 22 crops to determine the most viable and profitable crop candidates.
- 🔬 **Neural Plant Disease Diagnostics**: 38-class deep vision classifier (PyTorch MobileNetV2) identifying plant leaf diseases in real-time with instant treatment, prevention, and pesticide guidelines.
- 📈 **Empirical Yield Prediction**: Random Forest regressor predicting farm yields (Tonnes/Hectare) based on geographic state, district, crop selection, season, and acreage.
- 📊 **Agricultural Production Big Data**: Query engine over 246,000+ historical records across Indian states & districts (1997–2015) for multi-year trend analysis.
- 📑 **KrishiMitra Unified Advisory & PDF Reports**: Synthesizes all 5 intelligence pillars into a cohesive agricultural audit sheet and downloadable PDF farm report.

---

## 🏛️ System Architecture

```
KrishiX Platform
├── 🌐 Frontend (React 19 + Vite + Tailwind CSS v4)
│   ├── Interactive dashboards & geospatial soil input forms
│   ├── Archival register & specimen design system (Glassine & Bloom)
│   ├── Real-time visual disease diagnosis with camera/file upload & sample catalog
│   ├── Historical production charts (Recharts & HTML5 Canvas)
│   └── Multi-language localization support
│
├── ⚙️ Backend (FastAPI + Python 3.10+)
│   ├── REST API endpoints (/api/crop, /api/health, /api/yield, /api/production, /api/advisor, /api/report)
│   ├── Static files server for sample leaf images (/samples)
│   ├── Async high-concurrency request handling with CORS middleware
│   └── Structured JSON schemas with validation via Pydantic
│
├── 🧠 Machine Learning & Data Engines
│   ├── Crop Recommendation Engine (Random Forest, 22 classes)
│   ├── Plant Disease Vision Engine (MobileNetV2, 38 classes, PyTorch)
│   ├── Yield Prediction Regressor (Random Forest + benchmarks)
│   └── Crop Production Database (SQLite with 246k+ records)
```

---

## 📁 Repository Structure

```
.
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── endpoints/          # FastAPI routers
│   │   │       ├── advisor.py      # Unified KrishiMitra advisory
│   │   │       ├── crop.py         # Crop recommendation API
│   │   │       ├── health.py       # Plant disease detection API
│   │   │       ├── production.py   # Historical statistics API
│   │   │       ├── report.py       # PDF report generation
│   │   │       ├── system.py       # Health checks & ML metrics
│   │   │       └── yield_pred.py   # Yield regression API
│   │   ├── ml/                     # ML inference services
│   │   │   ├── crop_service.py     # Random Forest crop evaluator
│   │   │   ├── health_service.py   # PyTorch leaf disease classifier
│   │   │   ├── production_service.py # SQLite historical analytics
│   │   │   └── yield_service.py    # Yield estimation regressor
│   │   ├── schemas/                # Pydantic request/response models
│   │   ├── services/               # Business logic & PDF generation
│   │   └── main.py                 # FastAPI application root & CORS
│   ├── artifacts/                  # Serialized model weights & benchmarks
│   │   ├── crop_recommendation_model.pkl
│   │   ├── crop_recommendation_metrics.json
│   │   ├── yield_model.pkl
│   │   ├── yield_metrics.json
│   │   └── yield_benchmarks.json
│   ├── scripts/                    # Model training & DB initialization
│   │   ├── train_crop_recommendation.py
│   │   ├── train_yield_prediction.py
│   │   └── init_production_db.py
│   ├── requirements.txt            # Python dependencies
│   ├── run_server.py               # Uvicorn entrypoint
│   └── test_api.py                 # Automated API test suite
│
├── data/
│   ├── crop_recommendation/        # Soil & atmospheric dataset (CSV)
│   ├── crop_production/            # Historical production database (SQLite)
│   └── plantvillage/               # Disease model & sample leaf images
│       ├── pytorch_model.bin       # MobileNetV2 trained weights
│       ├── config.json             # 38-class labels & treatment recommendations
│       └── samples/                # Reference specimen images
│
├── frontend/
│   ├── src/
│   │   ├── assets/                 # Icons and branding assets
│   │   ├── components/             # Reusable UI components
│   │   │   ├── Bloom.jsx           # Live green ambient bloom layer
│   │   │   ├── Glassine.jsx        # Archival specimen interleaf strip
│   │   │   ├── Sheet.jsx           # Archival sheet containers & headers
│   │   │   ├── SplineStage.jsx     # Interactive 3D visual stage
│   │   │   └── Navbar.jsx / Footer.jsx
│   │   ├── context/                # React contexts (Theme, Language, Farm)
│   │   ├── pages/                  # Application views
│   │   │   ├── LandingPage.jsx     # Hero presentation & overview
│   │   │   ├── DashboardPage.jsx   # Farmer control center
│   │   │   ├── CropRecommendationPage.jsx # Soil chemistry input & recommendations
│   │   │   ├── CropHealthPage.jsx  # Leaf photo diagnostic scanner
│   │   │   ├── YieldPage.jsx       # Harvest yield estimator
│   │   │   ├── ProductionPage.jsx  # 20-year district crop production trends
│   │   │   ├── FarmAnalysisPage.jsx# 6-step unified farm audit flow
│   │   │   ├── AdvisorPage.jsx     # KrishiMitra conversational assistant
│   │   │   ├── AIModelsPage.jsx    # Model transparency & metrics inspection
│   │   │   └── DataSourcesPage.jsx # Data lineage & citations
│   │   ├── services/               # Axios / Fetch client API wrappers
│   │   ├── App.jsx                 # Client routing & layout
│   │   └── index.css               # Design system tokens & typography
│   ├── package.json
│   └── vite.config.js
│
├── run_backend.bat                 # One-click Windows launcher for backend
├── run_frontend.bat                # One-click Windows launcher for frontend
└── README.md
```

---

## 🚀 Quick Start Guide

### Prerequisites
- **Python**: Version `3.10` or higher
- **Node.js**: Version `18.0` or higher (with `npm`)

---

### Option 1: One-Click Launch (Windows)

Double-click the bundled batch files or execute from command line:

1. **Launch Backend**:
   ```bat
   run_backend.bat
   ```
   *Starts FastAPI backend on `http://127.0.0.1:8000` with hot-reload.*

2. **Launch Frontend**:
   ```bat
   run_frontend.bat
   ```
   *Starts Vite dev server on `http://localhost:5173`.*

---

### Option 2: Manual Setup

#### 1. Backend Setup
```bash
# Navigate to backend directory
cd backend

# Create and activate a virtual environment
python -m venv .venv

# Windows activation:
.venv\Scripts\activate
# Linux / macOS activation:
# source .venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt

# Start the FastAPI server
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

#### 2. Frontend Setup
```bash
# Open a new terminal and navigate to frontend directory
cd frontend

# Install Node dependencies
npm install

# Start the Vite development server
npm run dev
```

Visit **`http://localhost:5173`** in your browser. Interactive backend documentation is available at **`http://127.0.0.1:8000/docs`**.

---

## ☁️ Deployment

Krishi360 deploys as two pieces: the Vite frontend on **Vercel**, and the
FastAPI backend on a **container host** (Render, Railway, Fly.io, Cloud Run).

The backend cannot run on Vercel's serverless Python runtime — `torch` +
`transformers` + `scikit-learn` alone exceed the 250 MB function limit, the
service needs ~470 MB resident, and cold start is ~60 s.

| Piece | Target | Config |
|---|---|---|
| Frontend | Vercel (zero-config import) | [`vercel.json`](vercel.json) |
| Backend | Any container host | [`Dockerfile`](Dockerfile), [`render.yaml`](render.yaml) |

Set `VITE_API_URL` on Vercel to the deployed backend origin, and
`KRISHI_CORS_ORIGINS` on the backend to the Vercel URL.

**See [DEPLOYMENT.md](DEPLOYMENT.md) for the full walkthrough.**

---

## 🤖 AI Models & Data Lineage

| Model / Service | Technique | Classes / Scope | Accuracy / Metric | Primary Source |
|---|---|---|---|---|
| **Crop Recommendation** | Random Forest Classifier | 22 Crops (Rice, Maize, Cotton, Chickpea, Apple, etc.) | **99.5% Test Accuracy** | ICAR & Agro-meteorological Datasets |
| **Plant Health Diagnosis** | MobileNetV2 (PyTorch) | 38 Crop-Disease Pairs + Healthy classes | **98.2% Top-1 Accuracy** | PlantVillage Dataset (54,000+ specimens) |
| **Yield Regressor** | Random Forest Regressor | State, District, Crop, Season, Area (Tonnes/Ha) | **$R^2 = 0.94$, Low MAE** | Ministry of Agriculture & Farmers Welfare |
| **Production Statistics** | SQLite Relational Engine | 246,000+ Records (1997–2015) across all Indian States | Full Historical Fidelity | Open Government Data (OGD) Platform India |
| **KrishiMitra Advisor** | Multi-Model Synthesis Engine | Unified 6-step audit report & treatment pathways | Deterministic + Heuristics | Agronomic extension bulletins & research |

---

## 🌐 API Reference

Interactive Swagger UI is accessible at **`http://127.0.0.1:8000/docs`**.

### Core Endpoints

#### 1. Crop Recommendation
- **`POST /api/crop/recommend`**
  - **Body**: `{ "N": 90, "P": 42, "K": 43, "temperature": 20.8, "humidity": 82.0, "ph": 6.5, "rainfall": 202.9 }`
  - **Response**: Top recommended crop, suitability confidence score, ranked alternatives, and input parameter status.

#### 2. Plant Health & Disease Detection
- **`POST /api/health/diagnose`**
  - **Payload**: `multipart/form-data` with leaf image `file`.
  - **Response**: Crop name, identified condition (healthy or specific disease), confidence level, severity index, and detailed treatment & preventive measures.
- **`GET /api/health/samples`**
  - **Response**: List of sample leaf specimens with image URLs and diagnostic labels for instant testing.

#### 3. Yield Prediction
- **`POST /api/yield/predict`**
  - **Body**: `{ "state": "Punjab", "district": "LUDHIANA", "crop": "Wheat", "season": "Rabi", "area": 5.0, "year": 2024 }`
  - **Response**: Predicted total production (Tonnes), yield rate (Tonnes/Ha), and historical district benchmarks.

#### 4. Historical Production Analytics
- **`GET /api/production/stats?state=Punjab&crop=Wheat`**
  - Returns annual production trajectory, average yields, and state-wide ranks.
- **`GET /api/production/states`** & **`GET /api/production/crops`**
  - Autocomplete lists for all supported geographical regions and crops.

#### 5. Unified Advisory & Report
- **`POST /api/advisor/unified-sheet`**
  - Compiles comprehensive farm report combining soil chemistry, diagnosis, and yield analysis.
- **`POST /api/report/generate-pdf`**
  - Generates downloadable, signed PDF agricultural audit document for offline use.

#### 6. System & Model Metrics
- **`GET /api/system/status`**
  - Health check verifying readiness of all loaded ML models and databases.
- **`GET /api/system/metrics`**
  - Detailed cross-validation scores, classification reports, and confusion matrix data.

---

## 🧪 Testing & Verification

Run automated API integration tests:

```bash
cd backend
python test_api.py
```

Run frontend linting & production build validation:

```bash
cd frontend
npm run lint
npm run build
```

---

## 🎨 UI/UX Design System

The KrishiX user interface features an **Archival Field Register & Specimen** design system:
- **Specimen & Glassine**: Hairline borders, archival paper textures, and translucent protective glassine overlays.
- **Live Bloom**: Organic, dynamic radial light fields highlighting active determinations and readings.
- **High-Contrast Readability**: Engineered according to WCAG 2.1 AAA contrast guidelines for bright daylight outdoor field readability.
- **Dark / Light Modes**: Seamless transition between high-contrast daylight paper sheet and low-strain midnight field register.

---

## 🤝 Contributing & License

Contributions, issues, and feature requests are welcome!

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

Distributed under the **MIT License**. See `LICENSE` for more information.

---

<p align="center">
  <b>KrishiX · Empowering Indian Agriculture Through Intelligent AI Decisions</b>
</p>
