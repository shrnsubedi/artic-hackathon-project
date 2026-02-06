from sensor.models import Building, SensorReading, BuildingNodes

# Helper function to classify energy consumption
def classify_energy_consumption(electricity_consumption):
    if electricity_consumption > 3.0:
        return "red"  # Low energy consumption


def get_buildings_with_sensors(request):
    """
    Fetches all buildings with their sensors, sensor readings, and associated nodes.
    Returns a JSON response with buildings, sensors, readings, and nodes.
    """
    # Get all buildings
    buildings = Building.objects.all()

    # Create a list to store building data
    buildings_data = []

    for building in buildings:
        building_info = {
            "building_id": building.building_id,
            "type": building.type,
            "address": building.address,
            "floors": building.floors,
            "sensors": {},
            "nodes": []
        }

        # Get the sensors for this building
        sensors = building.sensors.all()
        
        for sensor in sensors:
            # Fetch the latest reading for each sensor
            latest_reading = SensorReading.objects.filter(sensor=sensor).order_by('-time').first()
            if latest_reading:
                if sensor.name == "Electricity Consumption (kWh)":
                    building_info["energy_consumption_color"] = classify_energy_consumption(latest_reading.value)
                # Add the sensor reading to the dictionary
                building_info["sensors"][sensor.name] = {
                    "value": latest_reading.value,
                    "time": latest_reading.time.strftime('%Y-%m-%d %H:%M:%S')
                }
            else:
                building_info["sensors"][sensor.name] = {"value": None, "time": None}

        # Get the nodes associated with this building
        nodes = BuildingNodes.objects.filter(building_id=building)
        for node in nodes:
            building_info["nodes"].append({
                "node_id": node.node_id,
                "lat": node.lat,
                "lon": node.lon
            })
        buildings_data.append(building_info)

    # Return the data as a JSON response
    return buildings_data