import os
from dotenv import load_dotenv
from langchain_core.tools import tool
from langchain_core.messages import SystemMessage, HumanMessage
from langchain_groq import ChatGroq
from langgraph.prebuilt import create_react_agent
from langgraph.checkpoint.memory import MemorySaver

from backend.tools import (
    guardar_incidencia_en_base_datos,
    redactar_correo_mitigacion_proveedor,
    clasificar_nivel_alerta,
    consultar_incidencias_recientes,
    analizar_tendencias_inventario,
)

load_dotenv()

llm = ChatGroq(
    model="meta-llama/llama-4-scout-17b-16e-instruct",
    temperature=0.0,
    groq_api_key=os.getenv("GROQ_API_KEY")
)

# ---------------------------------------------------------------------------
# Sub-agentes: una sola llamada LLM con bind_tools (sin bucle ReAct)
# Esto evita GraphRecursionError y minimiza tokens consumidos por request.
# ---------------------------------------------------------------------------

def _llamar_agente(system: str, reporte: str, herramienta) -> str:
    """Hace una sola llamada LLM para extraer parámetros y ejecutar la herramienta."""
    llm_con_tool = llm.bind_tools([herramienta], tool_choice="required")
    response = llm_con_tool.invoke([
        SystemMessage(content=system),
        HumanMessage(content=reporte),
    ])
    if response.tool_calls:
        return herramienta.invoke(response.tool_calls[0]["args"])
    return response.content


@tool
def ejecutar_agente_inventario(reporte: str) -> str:
    """Registra la incidencia de faltante de stock en Supabase. Úsalo cuando el reporte mencione productos faltantes."""
    return _llamar_agente(
        system=(
            "Eres el Agente de Inventario. Extrae del reporte: nombre del producto, proveedor, "
            "cantidad faltante (número entero) y nivel de urgencia, luego llama a la herramienta."
        ),
        reporte=reporte,
        herramienta=guardar_incidencia_en_base_datos,
    )


@tool
def ejecutar_agente_compras(reporte: str) -> str:
    """Redacta el correo de mitigación al proveedor. Úsalo siempre que haya un faltante que notificar."""
    return _llamar_agente(
        system=(
            "Eres el Agente de Compras. Extrae del reporte: nombre del proveedor, producto afectado "
            "y motivo del faltante, luego llama a la herramienta para redactar el correo."
        ),
        reporte=reporte,
        herramienta=redactar_correo_mitigacion_proveedor,
    )


@tool
def ejecutar_agente_auditoria(reporte: str) -> str:
    """Clasifica el nivel de alerta de la incidencia. Úsalo siempre para determinar la criticidad."""
    return _llamar_agente(
        system=(
            "Eres el Agente de Auditoría. Calcula el porcentaje faltante (unidades_faltantes / unidades_esperadas * 100, "
            "como entero), evalúa el impacto en producción según el reporte y llama a la herramienta."
        ),
        reporte=reporte,
        herramienta=clasificar_nivel_alerta,
    )


@tool
def ejecutar_agente_reportes(solicitud: str) -> str:
    """Consulta y resume las incidencias registradas. Úsalo cuando el usuario pida un reporte o resumen."""
    return consultar_incidencias_recientes.invoke({})


@tool
def ejecutar_agente_prediccion(solicitud: str) -> str:
    """Predice productos en riesgo de faltante basándose en el historial. Úsalo cuando pidan predicciones o análisis de riesgo."""
    tendencias = analizar_tendencias_inventario.invoke({})
    response = llm.invoke([
        SystemMessage(content=(
            "Eres el Agente de Predicción Logística. Recibirás un historial de incidencias agrupado por producto y proveedor. "
            "Tu tarea es:\n"
            "1. Identificar los 3-5 productos con mayor riesgo de faltante futuro (los que más veces han fallado o tienen más críticas).\n"
            "2. Para cada uno, estimar el nivel de riesgo (ALTO/MEDIO/BAJO) y justificarlo brevemente.\n"
            "3. Recomendar una acción preventiva concreta (negociar stock de seguridad, buscar proveedor alternativo, etc.).\n"
            "Responde de forma estructurada y ejecutiva, en español."
        )),
        HumanMessage(content=tendencias),
    ])
    return response.content


# ---------------------------------------------------------------------------
# Supervisor orquestador (único agente ReAct del sistema)
# ---------------------------------------------------------------------------

memory = MemorySaver()

supervisor = create_react_agent(
    llm,
    tools=[
        ejecutar_agente_inventario,
        ejecutar_agente_compras,
        ejecutar_agente_auditoria,
        ejecutar_agente_reportes,
        ejecutar_agente_prediccion,
    ],
    checkpointer=memory,
    prompt=SystemMessage(content=(
        "Eres el Supervisor de Operaciones Logísticas. Coordinas un equipo de agentes especializados.\n\n"
        "Cuando recibas un reporte con faltantes de productos, ejecuta SIEMPRE estos tres agentes en orden:\n"
        "1. ejecutar_agente_auditoria — clasifica el nivel de alerta.\n"
        "2. ejecutar_agente_inventario — registra la incidencia en la base de datos.\n"
        "3. ejecutar_agente_compras — redacta el correo al proveedor.\n\n"
        "Cuando el usuario pida un resumen o reporte, usa ejecutar_agente_reportes.\n"
        "Cuando el usuario pida predicciones, análisis de riesgo o tendencias futuras, usa ejecutar_agente_prediccion.\n\n"
        "Al final sintetiza todos los resultados en una respuesta ejecutiva clara y profesional."
    )),
)
