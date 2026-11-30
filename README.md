# 🌾 AgriSense — AI-Powered Precision Farming Platform

**An intelligent agriculture system combining machine learning, IoT sensor networks, and a modern web dashboard to help farmers make data-driven decisions.**

## Status

**Working locally — deployment pending.** The full stack runs locally and all tests pass (see [Testing](#testing)). There is **no live deployment yet**: deployment is blocked on a TiDB sign-in and a weather API key. Do not treat any demo link as live until those are provided and the deployment is verified.

## What it does

A Flask + MySQL backend serves **10 trained machine-learning models** behind one API call, a React dashboard visualises trends and prediction history, and ESP32 firmware pulls live soil/weather data from the field.

| Problem | How AgriSense addresses it |
|---|---|
| Farmers don't know which crop suits their soil/climate | Recommends the best-fit crop from sensor + weather input |
| Yield is unpredictable until harvest | Predicts expected yield (kg/hectare) with a confidence score |
| Crop disease is caught too late | Flags disease risk from environmental patterns, before visible symptoms |
| Irrigation is guesswork | Classifies whether/when to irrigate based on soil moisture |
| Soil health erodes silently | Scores soil condition and recommends corrective fertiliser |
| No historical record to learn from | Logs every prediction with a full audit trail and CSV/Excel export |

## Features

### Machine learning

- **10 models in one inference call** — crop recommendation, yield prediction, disease detection, heat stress, soil health, fertiliser recommendation, irrigation decision, irrigation timing, rain impact, and farm efficiency rating
- Confidence scoring on every prediction, not just a bare label
- All models are `RandomForest` (9 classifiers + 1 regressor), trained via dedicated scripts in `training/`

### Dashboard

- Live stat cards (yield, irrigation status, soil health, efficiency, heat stress, rain impact)
- Chart.js trend visualisations — yield over time, crop distribution, disease breakdown
- Searchable, filterable, paginated prediction history (by region, crop, disease, date range)
- Dark/light theme, responsive layout

### Data layer

- MySQL 8.0 / InnoDB, 5 normalised tables with foreign-key constraints
- Automatic audit logging on every user action

### Weather

- Live weather + 5-day/3-hour forecast via OpenWeatherMap, cached to cut down on API calls
- Prediction inputs are automatically enriched with current weather context

### Reports

- CSV (UTF-8 BOM), Excel (`openpyxl`), and print-to-PDF export of prediction history

### Auth & security

- JWT auth (24h expiry), bcrypt-hashed passwords, role-based access (`admin` / `user`)
- Every auth event written to the audit log

### Hardware integration

- ESP32 firmware reading live soil/weather sensors, posting straight to the Flask API
- Auto-irrigation relay control triggered by soil moisture thresholds
- OLED readout on-device, offline buffering with retry when WiFi drops

## Tech stack

| Layer | Technologies |
|---|---|
| Frontend | Vite 6, React 19, Tailwind CSS 4, Chart.js |
| Backend | Python 3.11+, Flask 3.1.1, Flask-CORS, Flask-Bcrypt, Flask-JWT-Extended, Gunicorn |
| Database | MySQL 8.0 (InnoDB), 5-table schema |
| ML | scikit-learn 1.6.1, joblib, pandas, NumPy |
| Hardware | ESP32, DHT22, capacitive soil moisture, analog pH probe, rain sensor, BH1750, NEO-6M GPS, SSD1306 OLED, relay |
| Deployment | Docker Compose, Nginx, PlatformIO (firmware) |

## Folder structure

```text
├── backend/            # Flask API, DB manager, unit tests
├── dashboard/          # React + Vite frontend
├── model/              # 10 trained .pkl models + label encoders
├── training/           # One training script per model + cross-validation
├── prediction/         # Standalone inference scripts
├── data/               # Datasets (CSV)
├── process/            # Data cleaning / feature engineering
├── report/             # Model evaluation (accuracy, R², confusion matrix)
├── database/           # schema.sql + backup utility
├── esp32/              # PlatformIO firmware (main.cpp)
├── docker-compose.yml  # MySQL + backend + nginx orchestration
├── Dockerfile
├── nginx.conf
├── requirements.txt
└── README.md
```

## Getting started

### Prerequisites

- Python 3.9+, Node.js 18+, MySQL 8.0+, Git
- Optional: Docker & Docker Compose, PlatformIO (for ESP32 firmware)

### 1. Clone & set up the backend

```bash
git clone https://github.com/yadavshruti6/AgriSense-AI.git
cd AgriSense-AI

python -m venv venv
source venv/bin/activate      # Windows: .\venv\Scripts\Activate.ps1

pip install -r requirements.txt

cp .env.example .env          # add MySQL credentials + API keys
mysql -u root -p < database/schema.sql

python backend/app.py
```

### 2. Set up the frontend

```bash
cd dashboard
npm install
npm run dev
```

### 3. (Optional) One-command Docker deployment

```bash
cp .env.example .env
docker-compose up -d
docker-compose logs -f
```

This spins up three containers: `db` (MySQL, port 3307→3306), `backend` (Flask + Gunicorn), and `frontend` (Nginx serving the built dashboard + proxying `/api/`).

### 4. (Optional) Flash the ESP32

```bash
cd esp32
platformio run --target upload
platformio device monitor
```

Edit `esp32/src/main.cpp` for WiFi credentials, backend IP, and sensor calibration before flashing.

## API reference

All responses are JSON. Protected routes require an `Authorization: Bearer <jwt_token>` header.

**Auth**

- `POST /auth/register` — create an account
- `POST /auth/login` — returns a JWT
- `GET /auth/me` — current user profile

**Prediction**

- `POST /predict` — runs all 10 models on one payload (region, soil moisture, pH, temperature, rainfall, humidity, sunlight, irrigation/fertiliser type, pesticide usage, days, lat/lon, NDVI) and returns crop recommendation, yield, disease status, heat stress, soil health, fertiliser, irrigation decision/timing, rain impact, farm efficiency, and a confidence score.

**Dashboard & history**

- `GET /health` — service + DB + model-load status
- `GET /dashboard/stats` — aggregate metrics, crop distribution, daily trend
- `GET /history` — paginated, filterable prediction history
- `GET /history/meta` — available filter values
- `DELETE /history/<id>` — remove a record

**Weather**

- `GET /weather/current?lat=&lon=`
- `GET /weather/forecast?lat=&lon=`

**Reports**

- `GET /export/csv`
- `GET /export/excel`

Full request/response examples for every endpoint are documented inline in `backend/app.py`.

## ML models

All 10 models are `RandomForestClassifier` / `RandomForestRegressor` from scikit-learn, trained on engineered soil-climate-crop feature sets and serialised with `joblib`. **Holdout accuracy: 85.2%.**

| Model | Type | Output |
|---|---|
| Crop Recommendation | Classifier | Best-fit crop |
| Yield Prediction | Regressor | kg/hectare |
| Disease Detection | Classifier | Disease status |
| Heat Stress | Classifier | Low / Medium / High |
| Soil Health | Classifier | Excellent → Poor |
| Fertiliser Recommendation | Classifier | Fertiliser type |
| Irrigation Decision | Classifier | Start / No irrigation |
| Irrigation Timing | Classifier | Best time-of-day |
| Rain Impact | Classifier | Low / Medium / High |
| Farm Efficiency | Classifier | Excellent → Poor |

Retraining: drop a new dataset in `data/`, adjust the relevant script in `training/`, and re-run — `report/model_evaluation.py` gives accuracy, R², and confusion matrices for comparison against the existing `.pkl` files.

## Database design

5 tables, InnoDB, `utf8mb4`:

- **users** — auth + profile
- **prediction_history** — every ML run with its full input + output payload
- **user_settings** — theme, language, units, notification preferences (1:1 with users)
- **weather_cache** — OpenWeatherMap responses keyed by lat/lon
- **audit_logs** — JSON-detailed action log with IP, tied to users

Foreign keys use `ON DELETE CASCADE` for `user_settings` and `ON DELETE SET NULL` for `prediction_history`/`audit_logs`, so deleting a user doesn't silently wipe historical prediction data.

## Hardware (ESP32)

| Sensor | Measures | Interface |
|---|---|
| DHT22 | Temperature, humidity | 1-Wire |
| Capacitive soil moisture | Soil moisture % | Analog |
| Analog pH probe | Soil pH | Analog |
| Rain sensor | Rain detected (0/1) | Digital |
| BH1750 | Ambient light | I²C |
| NEO-6M | GPS lat/lon | UART |
| SSD1306 | On-device display | I²C |
| Relay | Pump control | GPIO |

Firmware supports three modes — **Online** (live upload every N seconds), **Offline** (buffers locally, retries on reconnect), and **Dummy** (simulated data for testing without hardware).

## Testing

Verified 30 Nov 2026 — all passing:

| Suite | File | Count |
|---|---|
| Unit tests | `backend/test_all.py` | 85/85 |
| Integration tests | `test_comprehensive.py` (requires a running Flask server) | 20/20 |
| Smoke test | `test_api.py` | Pass |

```bash
# From the repo root. The tests import the Flask app, so the two secret
# variables must be set (any value works for tests — never use these
# values in production). The unit tests do not need a running MySQL.
FLASK_SECRET_KEY=test-secret JWT_SECRET_KEY=test-secret \
  python -m unittest discover -s backend -p "test_*.py" -v
```

Coverage spans health checks, auth flows, prediction edge cases, history filtering/pagination, dashboard stats, weather proxy failures, export generation, and graceful degradation when MySQL is unreachable (every DB-dependent route returns a clean `503` rather than crashing).

## Performance

| Metric | Value |
|---|---|
| Prediction latency (all 10 models) | < 500 ms |
| Throughput | ~100 req/s (Flask + Gunicorn, 4 workers) |
| Model load time at startup | ~3 s for 10 `.pkl` files |
| Frontend bundle size | ~250 KB (Vite production build) |

_Indicative figures from development runs — not formal benchmarks; re-measure before quoting them._

## Known limitations

- **Not deployed.** Deployment is blocked on a TiDB sign-in and a weather API key. The 361 MB of model files vs 512 MB Render free-tier RAM is also an out-of-memory risk to check at deploy time.
- A `__RENDER_API_URL__` placeholder in the pushed dashboard JavaScript must be substituted at deploy time.

## Roadmap

- ✅ Core API, 10-model pipeline, MySQL schema, React dashboard, JWT auth, ESP32 firmware, Docker deployment, test suite, CI test workflow (GitHub Actions)
- 🚧 WebSocket live sensor streaming, i18n, PWA support
- 📋 Satellite NDVI integration, drone-based pest detection, WhatsApp/SMS alerts, retraining pipeline

## License

Distributed under the MIT License. See [`LICENSE`](./LICENSE) for details.

Copyright © 2026 Shruti Yadav

---

## Author

Built by **Shruti Yadav** — B.Tech ECE, IIIT Kota (Class of 2027). [GitHub](https://github.com/yadavshruti6) · [LinkedIn](https://www.linkedin.com/in/shruti-yadav-57108a2a3/)
