from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.routers import chat, incidencias, prediccion, stream

app = FastAPI(
    title="Agente Logístico API",
    description="API multi-agente para operaciones y logística con LangGraph + Groq.",
    version="2.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(chat.router, prefix="/api", tags=["Chat"])
app.include_router(incidencias.router, prefix="/api", tags=["Incidencias"])
app.include_router(prediccion.router, prefix="/api", tags=["Predicción"])
app.include_router(stream.router, prefix="/api", tags=["Stream"])


@app.get("/")
async def root():
    return {"status": "ok", "mensaje": "Agente Logístico API v2.0 activa."}
