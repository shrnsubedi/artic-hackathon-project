# Project: Energy & Infrastructure Monitoring Dashboard

![Arctic Challenge](https://img.shields.io/badge/Arctic-Challenge-blue)

## Overview
This project was developed for the **Arctic Challenge Hackathon** to address the "Operator Information Challenge." Its mission is to reduce excessive energy usage in society and simplify tracking across large communities.

Operators often struggle to identify anomalies in real-time due to scattered data. This tool integrates environmental, operational, and energy usage data to **visualize patterns, predict anomalies, and provide actionable recommendations**.

---

## Key Features

- **2D Interactive Map**  
  Overlay real-world maps with building polygons for intuitive visualization.

- **Anomaly Visualization**  
  Automatically highlights buildings with electricity disconnections or other critical issues using **red outlines**.

- **Detailed Analytics**  
  On-click popups provide **real-time and historical sensor data**.

- **Admin Dashboard**  
  Centralized interface for managing buildings, sensor nodes, and authentication/authorization.

- **Predictive Integration**  
  Combines **weather, scheduling, and historical data** to optimize energy usage.

---

## Tech Stack

- **Frontend:** HTML, CSS, Bootstrap, Javascript  
- **Mapping:** Leaflet, OpenStreetMap  
- **Backend:** Python (Django)  
- **Database:** Managed via Django admin for building and sensor data  

---

## Data Points Tracked

The system monitors a wide array of metrics per building:

- **Energy:** Power consumption (kWh), electricity outages, active lightbulb counts  
- **Environment:** Indoor temperature (°C), CO₂ levels (ppm), Air Quality Index (AQI)  
- **Utility:** Water consumption (L/min), noise levels (dB)  
- **Metadata:** Building type (residential, school, etc.), number of floors, geographic coordinates  

---

## Potential & Use Cases

- **Emergency Response:** Detect hazards and utility outages instantly  
- **Municipalities:** Monitor community well-being and identify energy-saving opportunities  
- **Scalability:** Add custom metrics or integrate with existing Building Information Modeling (BIM) systems  

---

## Demo / Screenshots

![Map View](/misc/map-highlight.png)  
*Interactive map highlighting buildings and anomalies.*

![Analytics Popup](/misc/building-information.png)  
*Building information and historical sensor data on-click.*

![Dashboard](/misc/admin-dashboard.png)  
*Admin dashboard.*

---
