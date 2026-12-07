import json
import os
import re
from typing import List

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from groq import APIError, APITimeoutError, AuthenticationError, Groq
from pydantic import BaseModel, Field, field_validator

load_dotenv()

app = FastAPI(
    title="NagaEd AI Username Suggestion Microservice",
    description="Generates 3 unique, creative usernames from user interests using Groq LLM.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class SuggestUsernameRequest(BaseModel):
    interests: str = Field(
        ...,
        min_length=2,
        max_length=300,
        description="Comma-separated or natural language interests of the user",
        examples=["cloud computing, coffee, mountain hiking"],
    )

    @field_validator("interests")
    @classmethod
    def validate_interests_not_blank(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Interests cannot be empty or whitespace only.")
        return cleaned


class SuggestUsernameResponse(BaseModel):
    suggestions: List[str] = Field(
        ...,
        min_length=3,
        max_length=3,
        description="List of exactly 3 unique, creative usernames",
        examples=[["cloud_roaster", "summit_script", "alpine_byte"]],
    )


def sanitize_username(raw: str) -> str:
    cleaned = re.sub(r"[^a-zA-Z0-9_-]", "", raw.strip().lower().replace(" ", "_"))
    return cleaned[:30] if cleaned else "dev_explorer"


def resolve_available_model(client: Groq, preferred: str) -> str:
    try:
        models = client.models.list().data
        excluded_keywords = ("whisper", "guard", "tts", "playai", "compound", "r1", "distill")
        active_ids = [
            m.id for m in models
            if getattr(m, "active", True)
            and not any(kw in m.id.lower() for kw in excluded_keywords)
        ]
        if preferred in active_ids:
            return preferred
        for candidate in ("openai/gpt-oss-20b", "llama-3.1-8b-instant", "gemma2-9b-it"):
            if candidate in active_ids:
                return candidate
        if active_ids:
            return active_ids[0]
    except Exception:
        pass
    return preferred


@app.get("/health", tags=["System"])
def health_check():
    return {"status": "ok", "service": "fastapi-ai-service"}


@app.post(
    "/api/suggest-username",
    response_model=SuggestUsernameResponse,
    status_code=status.HTTP_200_OK,
    tags=["AI Features"],
    summary="Generate 3 username suggestions from interests",
)
def suggest_username(payload: SuggestUsernameRequest):
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key or api_key == "your_groq_api_key_here":
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="GROQ_API_KEY is not configured on the server.",
        )

    preferred_model = os.getenv("GROQ_MODEL", "openai/gpt-oss-20b")
    client = Groq(api_key=api_key, timeout=15.0)
    model_name = resolve_available_model(client, preferred_model)

    system_prompt = (
        "You are a creative username generator for a developer learning platform. "
        "Given a user's interests, generate exactly 3 unique, memorable, professional usernames. "
        "Rules:\n"
        "- Each username must be 4 to 24 characters long.\n"
        "- Use only lowercase letters, numbers, underscores (_), or hyphens (-).\n"
        "- Do not include spaces or special characters.\n"
        '- Output ONLY raw JSON with no markdown or commentary: {"suggestions": ["name1", "name2", "name3"]}'
    )

    try:
        chat_completion = client.chat.completions.create(
            model=model_name,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": f"Interests: {payload.interests}"},
            ],
            temperature=0.8,
            max_tokens=300,
        )

        raw_content = chat_completion.choices[0].message.content or ""
        json_match = re.search(r"\{.*\}", raw_content, re.DOTALL)
        if not json_match:
            raise ValueError("No JSON object found in LLM output.")

        parsed = json.loads(json_match.group(0))
        raw_suggestions = parsed.get("suggestions", [])

        if not isinstance(raw_suggestions, list) or len(raw_suggestions) < 3:
            raise ValueError("LLM did not return 3 valid suggestions.")

        sanitized = []
        for item in raw_suggestions:
            clean_name = sanitize_username(str(item))
            if clean_name and clean_name not in sanitized:
                sanitized.append(clean_name)
            if len(sanitized) == 3:
                break

        while len(sanitized) < 3:
            sanitized.append(f"naga_dev_{len(sanitized) + 1}")

        return SuggestUsernameResponse(suggestions=sanitized)

    except AuthenticationError:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Upstream AI service authentication failed. Verify GROQ_API_KEY.",
        )
    except APITimeoutError:
        raise HTTPException(
            status_code=status.HTTP_504_GATEWAY_TIMEOUT,
            detail="Upstream AI service timed out. Please try again.",
        )
    except APIError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Groq API error: {str(exc)}",
        )
    except (json.JSONDecodeError, ValueError, KeyError) as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Failed to parse AI response: {str(exc)}",
        )
