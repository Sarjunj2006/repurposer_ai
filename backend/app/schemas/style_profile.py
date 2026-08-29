from pydantic import BaseModel


class StyleProfileRequest(BaseModel):
    tone: str
    vocabulary_rules: str = ""
    formatting_rules: str = ""


class StyleProfileResponse(BaseModel):
    tone: str
    vocabulary_rules: str
    formatting_rules: str

    class Config:
        from_attributes = True