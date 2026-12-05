
import modal

app = modal.App("atlas-edtech-chatbot")

ADAPTER_ID = "dfvdvdb34/atlas-edtech-7b-lora-v2"
BASE_MODEL = "unsloth/Qwen2.5-7B-Instruct-bnb-4bit"

image = (
    modal.Image.debian_slim(python_version="3.11")
    .pip_install(
        "torch",
        "transformers",
        "peft",
        "accelerate",
        "bitsandbytes",
        "safetensors",
        "fastapi",
        "pydantic"
    )
)

@app.function(
    image=image,
    gpu="A10G",
    timeout=600,
    scaledown_window=300,
)
@modal.asgi_app()
def fastapi_app():
    import torch
    from fastapi import FastAPI, HTTPException
    from fastapi.middleware.cors import CORSMiddleware
    from pydantic import BaseModel
    from transformers import AutoTokenizer, AutoModelForCausalLM
    from peft import PeftModel

    api = FastAPI(title="Atlas EdTech AI API")

    api.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],  # Restrict to your website domain later
        allow_credentials=False,
        allow_methods=["GET", "POST"],
        allow_headers=["Content-Type"],
    )

    # Load model once when the container starts
    tokenizer = AutoTokenizer.from_pretrained(ADAPTER_ID)

    base = AutoModelForCausalLM.from_pretrained(
        BASE_MODEL,
        device_map="auto",
        torch_dtype=torch.bfloat16,
    )

    model = PeftModel.from_pretrained(
        base,
        ADAPTER_ID,
    )

    model.eval()

    class ChatRequest(BaseModel):
        message: str
        history: list[dict] = []

    @api.get("/")
    def home():
        return {"status": "online", "model": "Atlas EdTech"}

    @api.get("/health")
    def health():
        return {"status": "healthy", "model_loaded": True}

    @api.post("/chat")
    def chat(request: ChatRequest):
        if not request.message.strip():
            raise HTTPException(400, "Message cannot be empty")

        messages = [
            {
                "role": "system",
                "content": "You are Atlas EdTech, a helpful educational AI assistant. Give clear, accurate and student-friendly explanations."
            }
        ]

        # Keep recent conversation history
        for item in request.history[-10:]:
            if item.get("role") in ["user", "assistant"]:
                messages.append({
                    "role": item["role"],
                    "content": str(item.get("content", ""))
                })

        messages.append({
            "role": "user",
            "content": request.message
        })

        try:
            prompt = tokenizer.apply_chat_template(
                messages,
                tokenize=False,
                add_generation_prompt=True
            )

            inputs = tokenizer(
                prompt,
                return_tensors="pt",
                truncation=True,
                max_length=4096
            ).to("cuda")

            with torch.inference_mode():
                output = model.generate(
                    **inputs,
                    max_new_tokens=512,
                    do_sample=True,
                    temperature=0.7,
                    top_p=0.9,
                    pad_token_id=tokenizer.eos_token_id
                )

            new_tokens = output[
                0, inputs["input_ids"].shape[1]:
            ]

            answer = tokenizer.decode(
                new_tokens,
                skip_special_tokens=True
            )

            return {"answer": answer}

        except Exception as e:
            raise HTTPException(
                status_code=500,
                detail="Model generation failed"
            )

    return api
