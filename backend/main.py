import os
from functools import lru_cache

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from gradio_client import Client
from starlette.concurrency import run_in_threadpool

load_dotenv()

HF_TOKEN = os.getenv("HF_TOKEN")
SPACE_ID = "dfvdvdb34/atlas-edtech-chatbot"

app = FastAPI(title="Atlas EdTech API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


class ChatRequest(BaseModel):
    message: str


@lru_cache(maxsize=1)
def get_client():
    if not HF_TOKEN:
        raise RuntimeError("HF_TOKEN is missing")

    return Client(
        SPACE_ID,
        token=HF_TOKEN
    )


@app.get("/")
def home():
    return {
        "status": "running",
        "message": "Atlas EdTech API is ready"
    }


@app.post("/chat")
async def chat(request: ChatRequest):

    if not request.message.strip():
        raise HTTPException(
            status_code=400,
            detail="Please enter a message."
        )

    try:
        client = get_client()

        result = await run_in_threadpool(
            client.predict,
            message=request.message,
            api_name="/chat"
        )

        return {
            "answer": result
        }

    except Exception as error:
        print("Atlas API error:", repr(error))

        raise HTTPException(
            status_code=503,
            detail="Atlas AI is temporarily unavailable. Please try again."
        )
