from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.deps import get_current_user, get_db
from app.core.rate_limit import (
    check_forgot_password_rate_limit,
    check_login_rate_limit,
    get_client_ip,
    record_forgot_password_request,
    record_login_failure,
)
from app.models.user import User
from app.schemas.auth import (
    ChangePasswordRequest,
    ForgotPasswordRequest,
    ForgotPasswordResponse,
    LoginRequest,
    RegisterRequest,
    ResetPasswordRequest,
    TokenResponse,
    TourCompleteRequest,
    UserRead,
    UserUpdate,
)
from app.services import auth_service

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])


@router.post("/login", response_model=TokenResponse)
def login(body: LoginRequest, request: Request, db: Session = Depends(get_db)) -> TokenResponse:
    settings = get_settings()
    client_ip = get_client_ip(request)
    check_login_rate_limit(
        client_ip,
        settings.login_rate_limit_max_failures,
        settings.login_rate_limit_window_seconds,
    )
    try:
        return auth_service.login(db, body.email, body.password)
    except HTTPException as exc:
        if exc.status_code == status.HTTP_401_UNAUTHORIZED:
            record_login_failure(client_ip, settings.login_rate_limit_window_seconds)
        raise


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(body: RegisterRequest, db: Session = Depends(get_db)) -> TokenResponse:
    return auth_service.register(db, body.email, body.password)


@router.post("/forgot-password", response_model=ForgotPasswordResponse)
def forgot_password(
    body: ForgotPasswordRequest,
    request: Request,
    db: Session = Depends(get_db),
) -> ForgotPasswordResponse:
    settings = get_settings()
    client_ip = get_client_ip(request)
    check_forgot_password_rate_limit(
        client_ip,
        settings.forgot_password_rate_limit_max,
        settings.forgot_password_rate_limit_window_seconds,
    )
    record_forgot_password_request(client_ip, settings.forgot_password_rate_limit_window_seconds)
    detail = auth_service.forgot_password(db, body.email)
    return ForgotPasswordResponse(detail=detail)


@router.post("/reset-password", status_code=status.HTTP_204_NO_CONTENT)
def reset_password(
    body: ResetPasswordRequest,
    request: Request,
    db: Session = Depends(get_db),
) -> None:
    settings = get_settings()
    client_ip = get_client_ip(request)
    check_forgot_password_rate_limit(
        client_ip,
        settings.forgot_password_rate_limit_max,
        settings.forgot_password_rate_limit_window_seconds,
    )
    record_forgot_password_request(client_ip, settings.forgot_password_rate_limit_window_seconds)
    auth_service.reset_password(db, body.token, body.new_password)


@router.get("/me", response_model=UserRead)
def me(current_user: User = Depends(get_current_user)) -> UserRead:
    return UserRead.model_validate(current_user)


@router.patch("/me", response_model=UserRead)
def update_me(
    body: UserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> UserRead:
    user = auth_service.update_profile(db, current_user, body)
    return UserRead.model_validate(user)


@router.post("/me/password", status_code=status.HTTP_204_NO_CONTENT)
def change_password(
    body: ChangePasswordRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> None:
    auth_service.change_password(db, current_user, body.current_password, body.new_password)


@router.patch("/me/tour", response_model=UserRead)
def complete_tour(
    body: TourCompleteRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> UserRead:
    """Mark the product tour as seen (complete or skip). Only sets true."""
    if body.tour_completed:
        current_user.tour_completed = True
        db.add(current_user)
        db.commit()
        db.refresh(current_user)
    return UserRead.model_validate(current_user)
