from django.urls import path
from . import views

urlpatterns = [
    path('create_readings/', views.create_readings, name='create_readings'),
]