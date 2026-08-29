from groq import Groq
from app.core.config import GROQ_API_KEY, GROQ_MODEL
from app.services.prompts import build_channel_prompt
from app.services.rag import retrieve_relevant_chunks

client = Groq(api_key=GROQ_API_KEY)


def generate_asset(
    channel: str,
    source_text: str,
    style_profile: dict,
    custom_instructions: str = "",
    tenant_id: str = "",
) -> str:
    brand_context_chunks = []
    if tenant_id:
        brand_context_chunks = retrieve_relevant_chunks(tenant_id, source_text, top_k=3)

    prompt = build_channel_prompt(
        channel, source_text, style_profile, custom_instructions, brand_context_chunks
    )
    response = client.chat.completions.create(
        model=GROQ_MODEL,
        messages=[{"role": "user", "content": prompt}],
    )
    return response.choices[0].message.content