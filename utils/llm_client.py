from openai import OpenAI
import os
from dotenv import load_dotenv

load_dotenv()

print("API KEY:", os.getenv("GROQ_API_KEY"))

client = OpenAI(
    api_key=os.getenv("GROQ_API_KEY"),
    base_url="https://api.groq.com/openai/v1"
)