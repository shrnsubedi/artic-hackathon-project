import json
from datetime import datetime

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.core.exceptions import ObjectDoesNotExist
from django.shortcuts import get_object_or_404
from .models import Building, Sensor, SensorReading

@csrf_exempt
def create_readings(request):
    """
    Handle the incoming sensor data and save readings to the database.
    Assumes the request body contains a JSON object with sensor data.
    """
    if request.method == 'POST':
        try:
            # Parse the JSON data from the request body
            data = json.loads(request.body)

            # Extract the building ID from the received data
            building_id = data.get('building_id')
            if not building_id:
                return JsonResponse({'error': 'Building ID is required'}, status=400)

            # Get the building object or return an error if not found
            building = get_object_or_404(Building, building_id=building_id)

            # Iterate through all sensors in the data and save their readings
            for sensor_name, sensor_value in data.items():
                if sensor_name == 'building_id':  # Skip the building_id field
                    continue
                
                # Get or create the sensor for the building
                sensor, created = Sensor.objects.get_or_create(
                    name=sensor_name, building=building
                )
                
                # Create and save the sensor reading
                sensor_reading = SensorReading(
                    sensor=sensor,
                    value=sensor_value,
                    time=datetime.now()  # You can adjust the time if needed
                )
                sensor_reading.save()

            return JsonResponse({'message': 'Sensor readings successfully created'}, status=201)

        except json.JSONDecodeError:
            return JsonResponse({'error': 'Invalid JSON format'}, status=400)
        except ObjectDoesNotExist as e:
            return JsonResponse({'error': str(e)}, status=404)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)
    else:
        return JsonResponse({'error': 'Method not allowed'}, status=405)