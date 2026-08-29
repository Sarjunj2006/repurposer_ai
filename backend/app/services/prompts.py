def build_channel_prompt(
    channel: str,
    source_text: str,
    style_profile: dict,
    custom_instructions: str = "",
    brand_context_chunks: list[str] | None = None,
) -> str:
    tone = style_profile.get("tone", "professional")
    vocabulary_rules = style_profile.get("vocabulary_rules", "")
    formatting_rules = style_profile.get("formatting_rules", "")

    style_block = f"""
Brand voice instructions (follow strictly):
- Tone: {tone}
- Vocabulary preferences: {vocabulary_rules or "none specified"}
- Formatting preferences: {formatting_rules or "none specified"}
"""

    brand_context_block = ""
    if brand_context_chunks:
        joined = "\n---\n".join(brand_context_chunks)
        brand_context_block = f"""
Relevant brand guideline excerpts (use these facts/rules exactly, do not invent placeholders like "[Your Name]" if real brand facts are given here):
\"\"\"
{joined}
\"\"\"
"""

    channel_instructions = {
        "tweet": """
Write a 5-10 tweet X/Twitter thread from the source content below.
Structure: a hook tweet (1), key point tweets (3-8), a closing CTA tweet.
Number each tweet like "1/", "2/", etc. Keep each tweet under 280 characters.
""",
        "linkedin": """
Write a single LinkedIn post (150-300 words) from the source content below.
Structure: a narrative hook opening, a key insight, a structured takeaway, and a closing CTA.
Use short paragraphs and line breaks for readability.
""",
        "email": """
Write a single email newsletter from the source content below.
Structure: a subject line, a one-line preview text, then a body with clear sections, and a closing CTA.
Format as:
Subject: ...
Preview: ...
Body:
...
""",
        "instagram": """
Write an Instagram caption (100-150 words) from the source content below.
Structure: a scroll-stopping first line, a short conversational body, a call to action.
End with 5-8 relevant hashtags on a new line.
""",
        "facebook": """
Write a Facebook post (80-150 words) from the source content below.
Structure: a relatable hook, a short body with the key value, a simple call to action.
Slightly more conversational and community-oriented than LinkedIn.
""",
        "tiktok": """
Write a 30-45 second TikTok/Reels video script from the source content below.
Structure: [HOOK] (first 2 seconds, spoken line), [BODY] (key points as short spoken lines),
[CTA] (closing line). Label each section clearly. Keep language spoken, punchy, and casual.
""",
        "youtube": """
Write a YouTube video description (100-200 words) from the source content below.
Structure: a 1-2 sentence hook summarizing the video, a short body expanding on the value,
a call to action, then 3-5 relevant hashtags on a final line.
""",
        "pinterest": """
Write a Pinterest pin title (under 100 characters) and pin description (200-500 characters)
from the source content below. Format as:
Title: ...
Description: ...
Include natural keywords a searcher would use.
""",
    }

    if channel not in channel_instructions:
        raise ValueError(f"Unsupported channel: {channel}")

    extra = f"\nAdditional instructions from the user: {custom_instructions}\n" if custom_instructions else ""

    return f"""{channel_instructions[channel]}
{style_block}
{brand_context_block}
{extra}
Source content:
\"\"\"
{source_text}
\"\"\"
"""