from django.apps import AppConfig


class SensorConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "sensor"

    def ready(self) -> None:
        from . import mqtt  # noqa
        return super().ready()
