from fastapi import APIRouter
from pydantic import BaseModel
from langchain_core.messages import HumanMessage
from backend.agents import supervisor

router = APIRouter()


class ChatRequest(BaseModel):
    mensaje: str


@router.post("/chat")
async def chat(body: ChatRequest):
    respuesta = supervisor.invoke({
        "messages": [HumanMessage(content=body.mensaje)]
    })
    return {"respuesta": respuesta["messages"][-1].content}
