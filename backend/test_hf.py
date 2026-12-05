
import os
from dotenv import load_dotenv
from gradio_client import Client

load_dotenv()

client = Client(
    "dfvdvdb34/atlas-edtech-chatbot",
    token=os.getenv("HF_TOKEN")
)

result = client.predict(
    message="Explain photosynthesis in simple words.",
    api_name="/chat"
)

print("\nATLAS RESPONSE:")
print(result)
