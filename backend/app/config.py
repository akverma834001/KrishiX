"""Single source of truth for filesystem paths and deployment settings.

Every path can be overridden with an environment variable so the same code runs
from a Windows dev checkout and from a container where the repo lives elsewhere.
"""
import os

APP_DIR = os.path.dirname(os.path.abspath(__file__))
BACKEND_DIR = os.path.dirname(APP_DIR)
PROJECT_ROOT = os.path.dirname(BACKEND_DIR)


def _path_from_env(var: str, default: str) -> str:
    value = os.environ.get(var, "").strip()
    return os.path.abspath(value) if value else default


ARTIFACTS_DIR = _path_from_env(
    "KRISHI_ARTIFACTS_DIR", os.path.join(BACKEND_DIR, "artifacts")
)
DATA_DIR = _path_from_env("KRISHI_DATA_DIR", os.path.join(PROJECT_ROOT, "data"))

PLANTVILLAGE_DIR = os.path.join(DATA_DIR, "plantvillage")
SAMPLES_DIR = os.path.join(PLANTVILLAGE_DIR, "samples")
DB_PATH = _path_from_env(
    "KRISHI_DB_PATH", os.path.join(DATA_DIR, "crop_production", "crop_production.db")
)

# Comma-separated list of allowed browser origins, e.g.
# "https://krishi360.vercel.app,https://www.krishi360.com". Defaults to "*" so a
# fresh checkout works without configuration; set it once the frontend has a URL.
_raw_origins = os.environ.get("KRISHI_CORS_ORIGINS", "*").strip()
CORS_ORIGINS = [o.strip() for o in _raw_origins.split(",") if o.strip()] or ["*"]

# Credentialed requests cannot be combined with a wildcard origin; browsers
# reject the pairing outright, so only enable it for an explicit allowlist.
CORS_ALLOW_CREDENTIALS = CORS_ORIGINS != ["*"]

HOST = os.environ.get("HOST", "127.0.0.1")
PORT = int(os.environ.get("PORT", "8000"))
