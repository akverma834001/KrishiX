# Deploying Krishi360

Krishi360 is a split deployment: the Vite frontend goes to **Vercel**, the
FastAPI backend goes to a **container host**.

## Why the backend is not on Vercel

The API is not a candidate for Vercel's Python runtime:

| Constraint | Krishi360 API | Vercel serverless limit |
|---|---|---|
| Dependency size | `torch` + `transformers` + `scikit-learn` + `pandas` + `scipy` ≈ 700 MB installed | 250 MB uncompressed per function |
| Bundled assets | 47 MB SQLite DB, 9 MB MobileNetV2, 17 MB of pickled models | counts against the same 250 MB |
| Cold start | ~60 s to load all four model services | 10 s init budget |
| Resident memory | ~470 MB before serving a request | 1 GB (Pro), cold every invocation |

The models are loaded once at process start and reused, which is the opposite of
the serverless execution model. Run it as a long-lived container instead.

---

## 1. Frontend on Vercel

The repository root already contains [`vercel.json`](vercel.json), so importing
the repo needs no dashboard build configuration:

- Install: `npm --prefix frontend ci`
- Build: `npm --prefix frontend run build`
- Output: `frontend/dist`
- SPA fallback rewrite, immutable asset caching, and baseline security headers
  are all declared in that file.

**Set one environment variable** in Project Settings → Environment Variables:

```
VITE_API_URL = https://<your-backend-host>
```

No trailing slash and no `/api` suffix — [`src/services/api.js`](frontend/src/services/api.js)
appends `/api` itself. Vite inlines env vars at build time, so **changing it
requires a redeploy**, not just a restart.

If `VITE_API_URL` is left unset, the built app falls back to relative `/api`
paths, every API call 404s against the static site, and the browser console
prints a warning explaining exactly that.

Deploy:

```bash
npm i -g vercel
vercel            # preview
vercel --prod     # production
```

Sample leaf images ship in `frontend/public/samples/`, so they are served by
Vercel's CDN and do not depend on the backend being reachable.

## 2. Backend on a container host

[`Dockerfile`](Dockerfile) builds from the **repository root** (it needs `data/`,
which lives outside `backend/`):

```bash
docker build -t krishi360-api .
docker run -p 8000:8000 -e KRISHI_CORS_ORIGINS=https://your-app.vercel.app krishi360-api
```

`requirements.txt` pins `torch==2.14.0+cpu` / `torchvision==0.29.0+cpu`, which
are published on the PyTorch CPU index rather than PyPI. The Dockerfile passes
`--extra-index-url https://download.pytorch.org/whl/cpu` for exactly this reason
— dropping it either fails the resolve or pulls multi-gigabyte CUDA wheels.

### Render

[`render.yaml`](render.yaml) is a ready blueprint (New → Blueprint → point at
this repo). Use the **standard** plan or larger: the service sits at ~470 MB
resident before its first request, so a 512 MB instance OOMs on startup.

### Railway / Fly.io / Cloud Run

All three consume the same Dockerfile. Requirements:

- build context = repository root
- allocate **≥ 1 GB RAM** (2 GB comfortable)
- health check on `/`
- do **not** scale to zero — a cold start is ~60 s

### Backend environment variables

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `8000` | Injected by most hosts; the server binds to it. |
| `HOST` | `127.0.0.1` (`0.0.0.0` in Docker) | Bind address. |
| `KRISHI_CORS_ORIGINS` | `*` | Comma-separated allowed frontend origins. Set this to your Vercel URL in production. |
| `GEMINI_API_KEY` | unset | Enables the Gemini-backed KrishiMitra advisor; without it the advisor uses its rule-based fallback. |
| `KRISHI_DATA_DIR` | `<repo>/data` | Override if datasets are mounted elsewhere. |
| `KRISHI_ARTIFACTS_DIR` | `backend/artifacts` | Override if model artifacts are mounted elsewhere. |
| `KRISHI_DB_PATH` | `<data>/crop_production/crop_production.db` | Override for an external SQLite path. |

Note that `KRISHI_CORS_ORIGINS` also controls credentialed CORS: while it is
`*`, `allow_credentials` is forced off, because browsers reject a wildcard
origin paired with credentials. Setting an explicit allowlist turns it on.

## 3. Wiring the two together

1. Deploy the backend, note its URL (e.g. `https://krishi360-api.onrender.com`).
2. Set `VITE_API_URL` to that URL in Vercel, and redeploy the frontend.
3. Set `KRISHI_CORS_ORIGINS` to the Vercel URL on the backend, and restart it.

Verify:

```bash
curl https://<backend>/                       # {"status":"online",...}
curl https://<backend>/api/system/stats       # dataset counts
```

Then load the deployed frontend and open the Crop Recommendation page — it hits
`/api/crop/metrics` on mount, so a populated page means the wiring is correct.

## Local development

```bash
# terminal 1 — API on http://127.0.0.1:8000
cd backend && .venv/Scripts/python run_server.py

# terminal 2 — frontend on http://localhost:5173
cd frontend && npm run dev
```

With `VITE_API_URL` unset, Vite proxies `/api` to the local backend
(override the target with `VITE_DEV_API_PROXY`). See
[`frontend/.env.example`](frontend/.env.example).
