from typing import Optional
from sqlmodel import Field, SQLModel

class Lead(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str
    email: str
    company: str
    notes: Optional[str] = None
    status: str = Field(default="New")
    estimated_value: int = Field(default=0) # <--- NEW FIELD (Tracks Money)