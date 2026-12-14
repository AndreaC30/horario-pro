import os

# Antes de importar la app: la configuración se cachea en el primer uso.
os.environ.setdefault("DATABASE_URL", "sqlite://")
os.environ["SMTP_HOST"] = "smtp.test"
os.environ["APP_BASE_URL"] = "https://app.test"
