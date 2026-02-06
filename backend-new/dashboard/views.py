import json
from datetime import datetime
from typing import Any

from django.http import JsonResponse
from django.views import generic

from sensor.models import Building
from sensor.utils import get_buildings_with_sensors

# Create your views here.


class DashboardDataView(generic.TemplateView):
    template_name = "dashboard/landing.html"

    def get_context_data(self, **kwargs: Any) -> dict[str, Any]:
        context = super().get_context_data(**kwargs)
        context["building_names"] = [building.building_id for building in Building.objects.all()]
        context["today_date"] = datetime.now().date

        return context


class DashboardDataAPI(generic.View):
    def get(self, request, *args, **kwargs):
        building_data = get_buildings_with_sensors(request)
        if building_data:
            return JsonResponse({"buildingData": building_data})
        else:
            return JsonResponse(
                {"error": "No data available for the specified building"}, status=400
            )
