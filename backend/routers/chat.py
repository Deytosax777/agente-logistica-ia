import asyncio
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from langchain_core.messages import HumanMessage
from backend.agents import supervisor

router = APIRouter()


class ChatRequest(BaseModel):
    mensaje: str
    thread_id: str = "default"


@router.post("/chat")
async def chat(body: ChatRequest):
    try:
        config = {"configurable": {"thread_id": body.thread_id}}
        respuesta = await asyncio.to_thread(
            supervisor.invoke,
            {"messages": [HumanMessage(content=body.mensaje)]},
            config,
        )
        return {"respuesta": respuesta["messages"][-1].content}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
