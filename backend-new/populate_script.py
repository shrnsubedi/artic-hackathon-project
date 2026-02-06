import os
import django
import requests
import random
from django.db import transaction
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "iot_dashboard.settings")
django.setup()

from sensor.models import Building, Sensor, SensorReading, BuildingNodes

def fetch_building_data(building_ids):
    """
    Fetches building latitude, longitude, and node ID from OpenStreetMap using building IDs.
    Returns a list of building data with nodes.
    """
    building_data = []

    for way_id in building_ids:
        way_url = f"https://www.openstreetmap.org/api/0.6/way/{way_id}"
        way_response = requests.get(way_url)

        if way_response.status_code == 200:
            way_root = ET.fromstring(way_response.content)
            node_refs = [nd.get("ref") for nd in way_root.findall(".//nd")]

            # Prepare the building data
            building_info = {
                "building_id": way_id,
                "floors": random.randint(1, 10),  # Random floors for simplicity
                "address": f"Address for {way_id}",
                "type": random.choice(["residential", "school", "commercial"]),
                "nodes": []  # List to hold the node information
            }

            # Fetch coordinates for each node
            for node_id in node_refs:
                node_url = f"https://www.openstreetmap.org/api/0.6/node/{node_id}"
                node_response = requests.get(node_url)

                if node_response.status_code == 200:
                    node_root = ET.fromstring(node_response.content)
                    node = node_root.find(".//node")
                    if node is not None:
                        lat = float(node.get("lat"))
                        lon = float(node.get("lon"))

                        # Add the node data to the building's node list
                        building_info["nodes"].append({
                            "node_id": int(node_id),
                            "lat": lat,
                            "lon": lon
                        })

            # Append the building data to the list
            building_data.append(building_info)

        else:
            print(f"Failed to fetch way {way_id}. HTTP status code: {way_response.status_code}")
    
    return building_data


def create_buildings_and_nodes(building_data):
    """
    Creates buildings and their associated nodes in the database.
    """
    for building_info in building_data:
        # Create the building
        building = Building.objects.create(
            building_id=building_info["building_id"],
            floors=building_info["floors"],
            address=building_info["address"],
            type=building_info["type"]
        )

        # Create BuildingNodes for the building
        building_nodes = [
            BuildingNodes(building_id=building, node_id=node["node_id"], lat=node["lat"], lon=node["lon"])
            for node in building_info["nodes"]
        ]
        BuildingNodes.objects.bulk_create(building_nodes)


def create_sensors():
    """
    Creates sensors for each building.
    """
    sensors = []
    sensor_types = [
        "Indoor Temperature",
        "Indoor CO2 Levels",
        "Electricity Consumption (kWh)",
        "Electricity Outage",
        "Active Lightbulbs",
        "Water Consumption (L/min)",
        "Noise Level (dB)",
        "Air Quality Index",
    ]

    for building in Building.objects.all():
        for sensor_type in sensor_types:
            sensors.append(Sensor(name=sensor_type, building=building))

    Sensor.objects.bulk_create(sensors)

    print(f"{len(sensors)} sensors created successfully.")

def populate_data():
    """
    Main function to populate the database.
    """
    with transaction.atomic():
        # Clear existing data
        Sensor.objects.all().delete()
        Building.objects.all().delete()
        BuildingNodes.objects.all().delete()

        building_ids = [
            "204047445", "204089178", "204089179", "204089180", "204089181", "204089182", "204089183", "204089184", 
            "204089185", "204089187", "204089188", "204089189", "204089190", "204089191", "204089192", "204089193", 
            "204089194", "204089195", "204089196", "204089197", "204089198", "204089199", "204089200", "204089201", 
            "204089202", "204089203", "204089204", "204089205", "204089206", "204089207", "204089208", "204089210", 
            "204089212", "204089213", "204089217", "204089218", "204089220", "204089221", "204089222", "204089223", 
            "204089228", "204089230", "204089231", "204089232", "204089233", "204089239", "204089240", "204089241", 
            "204089242", "204089244", "204089245", "204089247", "204089248", "204089249", "204089251", "204089253", 
            "204089254", "204089255", "204089256", "204089257", "204089258", "204089259", "204089260", "204089261", 
            "204089262", "204089265", "204089266", "204089267", "204089268", "204091180", "204094903"
        ]
        building_data = fetch_building_data(building_ids)
        create_buildings_and_nodes(building_data)

        # Populate sensors and readings
        create_sensors()
        print("Data populated successfully!")

if __name__ == "__main__":
    populate_data()