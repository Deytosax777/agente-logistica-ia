import asyncio
from fastapi import APIRouter, HTTPException
from backend.agents import ejecutar_agente_prediccion

router = APIRouter()


@router.get("/prediccion")
async def get_prediccion():
    try:
        resultado = await asyncio.to_thread(
            ejecutar_agente_prediccion.invoke,
            {"solicitud": "Analiza el historial y predice productos en riesgo."}
        )
        return {"prediccion": resultado}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
