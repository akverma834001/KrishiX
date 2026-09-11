# Krishi360 backend container.
#
# Build from the REPOSITORY ROOT, not from backend/ — the API loads the SQLite
# production database and the PlantVillage model out of ./data:
#     docker build -t krishi360-api .
#     docker run -p 8000:8000 -e PORT=8000 krishi360-api
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    HOST=0.0.0.0 \
    PORT=8000

WORKDIR /app

# libgomp1 is required by scikit-learn/torch; the rest of the image stays slim.
RUN apt-get update \
    && apt-get install -y --no-install-recommends libgomp1 \
    && rm -rf /var/lib/apt/lists/*

# requirements.txt pins torch/torchvision to the +cpu builds, which live on the
# PyTorch CPU index rather than PyPI. Without this index the install fails, and
# without the +cpu pin pip would pull the multi-gigabyte CUDA wheels.
COPY backend/requirements.txt ./backend/requirements.txt
RUN pip install --upgrade pip \
    && pip install \
        --extra-index-url https://download.pytorch.org/whl/cpu \
        -r backend/requirements.txt

COPY backend/ ./backend/
COPY data/ ./data/

WORKDIR /app/backend

# Model artifacts and the SQLite DB are read-only at runtime, so a non-root user
# is safe and keeps the container off the default root account.
RUN useradd --create-home --uid 10001 krishi && chown -R krishi:krishi /app
USER krishi

EXPOSE 8000

# One worker on purpose: each worker loads MobileNetV2 plus two pickled
# scikit-learn models into memory, so extra workers multiply RAM rather than
# throughput. Scale with replicas instead.
CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000} --workers 1"]
