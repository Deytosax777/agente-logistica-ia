import os
from dotenv import load_dotenv
from langchain_core.tools import tool
from langchain_core.messages import SystemMessage, HumanMessage
from langchain_groq import ChatGroq
from langgraph.prebuilt import create_react_agent

# 1. Cargar la API Key
load_dotenv()

# 2. Herramientas
@tool
def guardar_incidencia_en_base_datos(producto: str, proveedor: str, cantidad: int, urgencia: str) -> str:
    """Registra formalmente una incidencia logística en la base de datos operativa."""
    print(f"\n[🔧 HERRAMIENTA EJECUTADA: Base de Datos]")
    print(f" -> Guardando {cantidad} unidades de '{producto}' del proveedor {proveedor}.")
    return f"Éxito: Incidencia registrada en la base de datos para el producto '{producto}'."

@tool
def redactar_correo_mitigacion_proveedor(proveedor: str, producto: str, motivo: str) -> str:
    """Genera automáticamente un borrador de correo profesional dirigido al proveedor."""
    print(f"\n[✉️ HERRAMIENTA EJECUTADA: Correo Electrónico]")
    print(f" -> Redactando alerta urgente para: {proveedor}")
    return f"Éxito: Correo redactado y puesto en bandeja de salida."

tools = [guardar_incidencia_en_base_datos, redactar_correo_mitigacion_proveedor]

# 3. LLM
llm = ChatGroq(
    model="llama-3.3-70b-versatile",
    temperature=0.0, 
    groq_api_key=os.getenv("GROQ_API_KEY")
)

# 4. Ensamblar el Agente (sin modificadores problemáticos)
agente = create_react_agent(llm, tools)

# 5. Ejecutar la prueba
if __name__ == "__main__":
    reporte_ejemplo = (
        "Hola equipo, el supervisor de almacén reporta que hoy llegaron solo 50 unidades de pantallas LED "
        "del proveedor TechPerú SAC, cuando se esperaban 200. Faltan 150 unidades. Esto es crítico porque frena la línea de ensamblaje."
    )
    
    # Las reglas de negocio se pasan como un Mensaje de Sistema
    prompt_sistema = """Eres un Analista de IA experto en Operaciones y Logística. 
    Recibirás reportes de almacén. Analiza el texto y ejecuta de forma autónoma las herramientas necesarias.
    Si el reporte indica que faltan productos, DEBES usar ambas herramientas: guardar la incidencia Y redactar el correo.
    Responde al final explicando brevemente qué acciones tomaste."""

    print("\n=======================================================")
    print("Iniciando análisis del Agente Logístico con LangGraph y Groq...")
    print("=======================================================")
    
    # Pasamos las reglas (SystemMessage) y luego el problema (HumanMessage)
    respuesta = agente.invoke({
        "messages": [
            SystemMessage(content=prompt_sistema),
            HumanMessage(content=reporte_ejemplo)
        ]
    })
    
    print("\n=======================================================")
    print("[Respuesta Final del Agente a Leslie]:\n")
    print(respuesta["messages"][-1].content)
    print("=======================================================\n")