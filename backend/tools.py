from langchain_core.tools import tool
from backend.db import supabase


@tool
def guardar_incidencia_en_base_datos(producto: str, proveedor: str, cantidad: str, urgencia: str) -> str:
    """Registra una incidencia logística de faltante de stock en la base de datos Supabase."""
    try:
        supabase.table("incidencias").insert({
            "producto": producto,
            "proveedor": proveedor,
            "cantidad": int(cantidad),
            "urgencia": urgencia
        }).execute()
        return f"Éxito: Incidencia registrada en Supabase — '{producto}' ({cantidad} uds, urgencia: {urgencia})."
    except Exception as e:
        return f"Error al guardar en la base de datos: {str(e)}"


@tool
def redactar_correo_mitigacion_proveedor(proveedor: str, producto: str, motivo: str) -> str:
    """Genera un borrador de correo profesional de mitigación dirigido al proveedor afectado."""
    return (
        f"Correo redactado para '{proveedor}':\n"
        f"Asunto: Alerta de desabastecimiento — {producto}\n"
        f"Estimado proveedor {proveedor}, le informamos que se ha detectado un faltante crítico "
        f"del producto '{producto}'. Motivo reportado: {motivo}. "
        f"Solicitamos confirmación de fecha de entrega y plan de contingencia a la brevedad."
    )


@tool
def clasificar_nivel_alerta(porcentaje_faltante: str, impacto_produccion: str) -> str:
    """Clasifica el nivel de alerta de una incidencia según el porcentaje faltante y su impacto en producción."""
    pct = int(float(porcentaje_faltante))
    if pct >= 50 or any(p in impacto_produccion.lower() for p in ["crítico", "paraliza", "detiene", "frena"]):
        nivel = "CRÍTICO"
        accion = "Escalar a gerencia de operaciones de inmediato."
    elif pct >= 30:
        nivel = "ALTO"
        accion = "Notificar a jefe de almacén y activar proveedor alternativo."
    elif pct >= 15:
        nivel = "MEDIO"
        accion = "Monitorear diariamente y contactar proveedor."
    else:
        nivel = "BAJO"
        accion = "Registrar y revisar en el próximo ciclo de inventario."
    return f"Nivel de alerta: {nivel} | Faltante: {porcentaje_faltante}% | Impacto: {impacto_produccion} | Acción recomendada: {accion}"


@tool
def analizar_tendencias_inventario() -> str:
    """Analiza el historial completo de incidencias para identificar patrones y productos en riesgo."""
    try:
        data = supabase.table("incidencias").select("*").order("created_at", desc=True).execute()
        if not data.data:
            return "No hay historial de incidencias para analizar."

        from collections import defaultdict
        frecuencia: dict = defaultdict(lambda: {"veces": 0, "total_cantidad": 0, "urgencias": []})

        for r in data.data:
            key = f"{r['producto']}|{r['proveedor']}"
            frecuencia[key]["veces"] += 1
            frecuencia[key]["total_cantidad"] += r.get("cantidad", 0)
            frecuencia[key]["urgencias"].append(r.get("urgencia", "").upper())

        lineas = []
        for key, stats in sorted(frecuencia.items(), key=lambda x: x[1]["veces"], reverse=True):
            producto, proveedor = key.split("|", 1)
            criticas = sum(1 for u in stats["urgencias"] if "CRÍT" in u or "CRIT" in u)
            lineas.append(
                f"- Producto: {producto} | Proveedor: {proveedor} | "
                f"Faltantes registrados: {stats['veces']} veces | "
                f"Total unidades faltadas: {stats['total_cantidad']} | "
                f"Incidencias críticas: {criticas}"
            )

        resumen = f"Historial de {len(data.data)} incidencias — {len(frecuencia)} combinaciones producto/proveedor únicas:\n"
        return resumen + "\n".join(lineas)
    except Exception as e:
        return f"Error al analizar tendencias: {str(e)}"


@tool
def consultar_incidencias_recientes() -> str:
    """Consulta y resume las últimas 10 incidencias logísticas registradas en la base de datos."""
    try:
        data = supabase.table("incidencias").select("*").order("created_at", desc=True).limit(10).execute()
        if not data.data:
            return "No hay incidencias registradas en la base de datos."
        lines = [f"- {r['producto']} | {r['proveedor']} | {r['cantidad']} uds | Urgencia: {r['urgencia']}" for r in data.data]
        return f"Últimas {len(lines)} incidencias registradas:\n" + "\n".join(lines)
    except Exception as e:
        return f"Error al consultar la base de datos: {str(e)}"
