import hashlib
import logging
import secrets
from datetime import UTC, datetime, timedelta

from fastapi import HTTPException, status
from sqlalchemy import select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.security import create_access_token, hash_password, verify_password
from app.mail import SMTPNotConfiguredError, send_password_reset_email
from app.models.password_reset_token import PasswordResetToken
from app.models.user import User
from app.schemas.auth import TokenResponse, UserRead, UserUpdate

logger = logging.getLogger(__name__)

INVALID_CREDENTIALS_MESSAGE = "Email o contraseña incorrectos"
EMAIL_EXISTS_MESSAGE = "Ya existe una cuenta con ese email"
FORGOT_PASSWORD_MESSAGE = (
    "Si el correo existe, recibirás un enlace para elegir una contraseña nueva. "
    "Caduca en 30 minutos."
)
INVALID_RESET_TOKEN_MESSAGE = "El enlace no es válido o ha caducado. Pide uno nuevo."


def normalize_email(email: str) -> str:
    return email.strip().lower()


def get_user_by_email(db: Session, email: str) -> User | None:
    return db.scalar(select(User).where(User.email == normalize_email(email)))


def create_user(db: Session, email: str, password: str) -> User:
    normalized = normalize_email(email)
    existing = get_user_by_email(db, normalized)
    if existing:
        raise ValueError(f"El usuario {normalized} ya existe")

    user = User(email=normalized, password_hash=hash_password(password))
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def bootstrap_user_if_missing(db: Session, email: str, password: str) -> User | None:
    normalized = normalize_email(email)
    existing = get_user_by_email(db, normalized)
    if existing:
        logger.info("Usuario bootstrap ya existe: %s", normalized)
        return existing

    user = create_user(db, normalized, password)
    logger.info("Usuario bootstrap creado: %s", normalized)
    return user


def _token_for_user(user: User) -> TokenResponse:
    token = create_access_token(str(user.id), user.token_version)
    return TokenResponse(
        access_token=token,
        user=UserRead.model_validate(user),
    )


def login(db: Session, email: str, password: str) -> TokenResponse:
    user = get_user_by_email(db, email)
    if user is None or not verify_password(password, user.password_hash):
        logger.warning("Intento de login fallido para email=%s", normalize_email(email))
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=INVALID_CREDENTIALS_MESSAGE,
        )
    return _token_for_user(user)


def register(db: Session, email: str, password: str) -> TokenResponse:
    """Crea la cuenta y devuelve token (sesión inmediata, como GastoDeHoy)."""
    normalized = normalize_email(email)
    if get_user_by_email(db, normalized):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=EMAIL_EXISTS_MESSAGE,
        )

    user = User(
        email=normalized,
        password_hash=hash_password(password),
        terms_accepted_at=datetime.now(UTC),
        terms_version=get_settings().legal_terms_version,
    )
    db.add(user)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        logger.warning("Registro duplicado para email=%s", normalized)
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=EMAIL_EXISTS_MESSAGE,
        ) from exc

    db.refresh(user)
    logger.info("Usuario registrado: %s", normalized)
    return _token_for_user(user)


def update_profile(db: Session, user: User, data: UserUpdate) -> User:
    payload = data.model_dump(exclude_unset=True)
    if "display_name" in payload:
        name = payload["display_name"]
        user.display_name = name.strip() if isinstance(name, str) and name.strip() else None
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def change_password(db: Session, user: User, current_password: str, new_password: str) -> None:
    if not verify_password(current_password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="La contraseña actual no es correcta",
        )
    user.password_hash = hash_password(new_password)
    db.add(user)
    db.commit()


def _hash_reset_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def _as_utc(value: datetime) -> datetime:
    # SQLite devuelve datetimes sin zona horaria.
    return value if value.tzinfo else value.replace(tzinfo=UTC)


def forgot_password(db: Session, email: str) -> str:
    """Envía un enlace de un solo uso. No toca la contraseña actual.

    La respuesta es idéntica exista o no el correo.
    """
    settings = get_settings()
    if not (settings.smtp_host and settings.smtp_host.strip()):
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "La recuperación por correo no está disponible: falta configuración SMTP "
                "en el servidor (SMTP_HOST, remitente, credenciales)."
            ),
        )

    user = get_user_by_email(db, email)
    if user is None:
        return FORGOT_PASSWORD_MESSAGE

    now = datetime.now(UTC)
    # Solo vale el último enlace pedido.
    db.execute(
        update(PasswordResetToken)
        .where(PasswordResetToken.user_id == user.id, PasswordResetToken.used_at.is_(None))
        .values(used_at=now)
    )
    token = secrets.token_urlsafe(32)
    db.add(
        PasswordResetToken(
            user_id=user.id,
            token_hash=_hash_reset_token(token),
            expires_at=now + timedelta(minutes=settings.password_reset_expire_minutes),
        )
    )
    db.commit()

    # El token va tras # para que no quede en los registros del servidor.
    link = f"{settings.app_base_url.rstrip('/')}/restablecer#token={token}"
    try:
        send_password_reset_email(user.email, link, settings.password_reset_expire_minutes)
    except SMTPNotConfiguredError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc
    except Exception:
        # No se revela al cliente (evita distinguir correos existentes).
        logger.exception("forgot-password: fallo al enviar correo")
    return FORGOT_PASSWORD_MESSAGE


def reset_password(db: Session, token: str, new_password: str) -> None:
    now = datetime.now(UTC)
    row = db.scalar(
        select(PasswordResetToken).where(PasswordResetToken.token_hash == _hash_reset_token(token))
    )
    if row is None or row.used_at is not None or _as_utc(row.expires_at) <= now:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=INVALID_RESET_TOKEN_MESSAGE,
        )
    user = db.get(User, row.user_id)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=INVALID_RESET_TOKEN_MESSAGE,
        )

    # Marca de uso atómica: si dos peticiones compiten, solo una gana.
    claimed = db.execute(
        update(PasswordResetToken)
        .where(PasswordResetToken.id == row.id, PasswordResetToken.used_at.is_(None))
        .values(used_at=now)
    )
    if claimed.rowcount != 1:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=INVALID_RESET_TOKEN_MESSAGE,
        )
    user.password_hash = hash_password(new_password)
    user.token_version = (user.token_version or 0) + 1
    db.add(user)
    db.commit()
