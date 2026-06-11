import csv
import io
from datetime import datetime, timedelta, timezone
from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from backend.db import supabase

router = APIRouter()


@router.get("/incidencias")
async def get_incidencias():
    data = supabase.table("incidencias").select("*").order("created_at", desc=True).limit(50).execute()
    return data.data


@router.get("/stats")
async def get_stats():
    data = supabase.table("incidencias").select("*").execute()
    incidencias = data.data

    total = len(incidencias)
    criticas = sum(1 for i in incidencias if i.get("urgencia", "").upper() in ["CRÍTICA", "CRITICA", "CRÍTICO", "CRITICO"])

    hace_7_dias = (datetime.now(timezone.utc) - timedelta(days=7)).isoformat()
    esta_semana_data = supabase.table("incidencias").select("id", count="exact").gte("created_at", hace_7_dias).execute()
    esta_semana = esta_semana_data.count or 0

    proveedores = len({i.get("proveedor") for i in incidencias if i.get("proveedor")})

    return {
        "total": total,
        "criticas": criticas,
        "esta_semana": esta_semana,
        "proveedores_afectados": proveedores,
    }


@router.get("/incidencias/export")
async def export_csv():
    data = supabase.table("incidencias").select("*").order("created_at", desc=True).execute()
    output = io.StringIO()
    writer = csv.DictWriter(output, fieldnames=["id", "producto", "proveedor", "cantidad", "urgencia", "created_at"])
    writer.writeheader()
    for row in data.data:
        writer.writerow({k: row.get(k, "") for k in writer.fieldnames})
    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=incidencias.csv"},
    )
