import sys
import os
import uvicorn

# Ensure backend root is on sys.path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

if __name__ == "__main__":
    # Containers (Render, Railway, Fly, Cloud Run) inject $PORT and require the
    # server to listen on all interfaces; locally this stays on 127.0.0.1:8000.
    host = os.environ.get("HOST", "127.0.0.1")
    port = int(os.environ.get("PORT", "8000"))
    print(f"Starting Krishi360 Backend Server on http://{host}:{port} ...")
    uvicorn.run("app.main:app", host=host, port=port, reload=False)
