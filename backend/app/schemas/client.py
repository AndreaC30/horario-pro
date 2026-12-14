from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field, field_validator

HEX_COLOR_PATTERN = r"^#[0-9A-Fa-f]{6}$"


def _clean_name(value: str | None) -> str:
    # Se recorta antes de validar: un nombre solo de espacios queda vacío y se rechaza.
    if value is None:
        raise ValueError("El nombre no puede ser nulo")
    value = value.strip()
    if not value:
        raise ValueError("El nombre no puede estar vacío")
    return value


class ClientCreate(BaseModel):
    name: str = Field(min_length=1, max_length=255)

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str) -> str:
        return _clean_name(value)

    color: str = Field(default="#2563eb", max_length=32)
    hourly_rate: Decimal | None = Field(default=None, ge=0)

    @field_validator("color")
    @classmethod
    def validate_color(cls, value: str) -> str:
        import re

        if not re.match(HEX_COLOR_PATTERN, value):
            raise ValueError("El color debe ser hexadecimal (#RRGGBB)")
        return value.lower()


class ClientUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=255)
    color: str | None = Field(default=None, max_length=32)
    hourly_rate: Decimal | None = Field(default=None, ge=0)

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str | None) -> str:
        return _clean_name(value)

    @field_validator("color")
    @classmethod
    def validate_color(cls, value: str | None) -> str:
        if value is None:
            raise ValueError("El color no puede ser nulo")
        import re

        if not re.match(HEX_COLOR_PATTERN, value):
            raise ValueError("El color debe ser hexadecimal (#RRGGBB)")
        return value.lower()


class ClientRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    color: str
    hourly_rate: Decimal | None
    archived_at: datetime | None = None
    created_at: datetime
