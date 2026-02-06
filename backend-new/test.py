import os
import random
import requests
import json
from dotenv import load_dotenv
from time import sleep

# Load environment variables
load_dotenv()

# Endpoint to post the data to
API_ENDPOINT = "http://127.0.0.1:8000/sensor/create_readings/"

# Shared data structure for storing sensor data
sensor_data = {}

# Counter for buildings with high electricity consumption
red_building_count = 0

def generate_indoor_data(current_red_count):
    global red_building_count
    # Ensure no more than 3 buildings have high electricity consumption
    if current_red_count < 3 and random.random() < 0.5:  # 50% chance of being "red"
        electricity_consumption = round(random.uniform(3.1, 5.0), 2)  # High electricity consumption
        red_building_count += 1
    else:
        electricity_consumption = round(random.uniform(0.1, 3.0), 2)  # Normal consumption

    # Other sensor data
    indoor_temperature = round(random.uniform(15.0, 60.0), 1)
    indoor_co2_levels = random.randint(400, 5000)
    electricity_outage = random.choice([0, 1])
    active_lightbulbs = random.randint(0, 20)
    water_consumption = round(random.uniform(0.0, 50.0), 1)
    noise_level = round(random.uniform(30.0, 100.0), 1)
    air_quality_index = random.randint(0, 500)

    # Create the dictionary
    data_dict = {
        "Indoor Temperature": indoor_temperature,
        "Indoor CO2 Levels": indoor_co2_levels,
        "Electricity Consumption (kWh)": electricity_consumption,
        "Electricity Outage": electricity_outage,
        "Active Lightbulbs": active_lightbulbs,
        "Water Consumption (L/min)": water_consumption,
        "Noise Level (dB)": noise_level,
        "Air Quality Index": air_quality_index,
    }

    return data_dict

def update_sensor_data(building_id, current_red_count):
    """Update the global sensor data every 10 seconds and send to the provided endpoint."""
    global sensor_data
    try:
        # Generate indoor data
        indoor_data = generate_indoor_data(current_red_count)

        # Combine data and add building ID
        sensor_data = {**indoor_data}
        sensor_data["building_id"] = building_id
        print("Sensor data updated:", sensor_data)

        # Send the data to the provided endpoint
        response = requests.post(API_ENDPOINT, json=sensor_data)

        if response.status_code == 200:
            print("Data successfully posted to the endpoint.")
        else:
            print(f"Failed to post data. HTTP Status Code: {response.status_code}")
            
    except Exception as e:
        print(f"Error updating sensor data: {e}")

if __name__ == "__main__":
    try:
        # Start the data update and posting process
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
        while True:
            red_building_count = 0  # Reset the red building count for each loop
            for building_id in building_ids:
                update_sensor_data(building_id, red_building_count)
            sleep(10)
    except KeyboardInterrupt:
        print("\nProcess stopped.")