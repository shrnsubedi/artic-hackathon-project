from datetime import datetime

from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError
from django.db import models

User = get_user_model()


class Building(models.Model):
    building_id = models.CharField(max_length=50, primary_key=True)
    floors = models.IntegerField(null=True, blank=True)
    address = models.CharField(max_length=50, null=True, blank=True)
    type = models.CharField(
        max_length=20,
        choices=[
            ('residential', 'Residential'),
            ('school', 'School'),
            ('commercial', 'Commercial'),
        ],
        default='residential',
    )

    def __str__(self):
        return f"{self.building_id}"

class BuildingNodes(models.Model):
    building_id = models.ForeignKey(Building, on_delete=models.CASCADE)
    node_id = models.BigIntegerField()
    lat = models.FloatField()
    lon = models.FloatField()

    def __str__(self):
        return f"{self.building_id} Node: {self.node_id}"

class Sensor(models.Model):
    name = models.CharField(max_length=50)
    building = models.ForeignKey(Building, on_delete=models.CASCADE, related_name="sensors")
    is_active = models.BooleanField(default=True)
    is_alive = models.BooleanField(default=True)

    def __str__(self) -> str:
        return f"{self.building}-{self.name}"


class SensorReading(models.Model):
    time = models.DateTimeField(default=datetime.now)
    sensor = models.ForeignKey(
        Sensor, on_delete=models.CASCADE, related_name="sensor_reading"
    )
    value = models.FloatField()

    def __str__(self) -> str:
        return f"{self.sensor}-{self.time}"

    def validate_unique(self, exclude=None):
        qs = SensorReading.objects.filter(sensor=self.sensor, time=self.time)
        if qs.exists():
            raise ValidationError(
                "Sensor Reading with this sensor and time already exists."
            )
        super().validate_unique(exclude)

    def save(self, *args, **kwargs):
        self.validate_unique()
        super(SensorReading, self).save(*args, **kwargs)
    
class Preferences(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    value = models.JSONField(null=True, blank=True)

    def __str__(self) -> str:
        return f"{self.user}-preferences"