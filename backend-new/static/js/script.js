// Initialize the map
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

document.addEventListener("DOMContentLoaded", function () {
    const map = L.map('map').setView([64.754468, 20.894411], 17);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
    }).addTo(map);

    function fetchBuildingDataAndRender() {
        $.ajax({
            url: 'http://127.0.0.1:8000/get_dashboard_data/',
            method: 'GET',
            dataType: 'json',
            success: function (data) {
                const buildings = data.buildingData;

                // Clear existing layers before adding new ones
                map.eachLayer((layer) => {
                    if (layer instanceof L.Polygon) {
                        map.removeLayer(layer);
                    }
                });

                buildings.forEach(building => {
                    // Extract nodes to form polygon coordinates
                    const nodes = building.nodes.map(coord => [coord.lat, coord.lon]);

                    // Create a polygon for the building
                    const buildingPolygon = L.polygon(nodes, {
                        color: getEnergyColor(building.energy_consumption_color)
                    }).addTo(map);

                    // Bind click event to display metadata and 3D model in a popup
                    buildingPolygon.on('click', () => showBuildingMetadataPopup(building, buildingPolygon));
                });
            },
            error: function (xhr, status, error) {
                console.error('Error fetching building data:', error);
            }
        });
    }

    // Fetch and render data every 10 seconds
    setInterval(fetchBuildingDataAndRender, 10000);

    // Initial fetch to render immediately on page load
    fetchBuildingDataAndRender();

    // Function to map energy color classifications to actual colors
    function getEnergyColor(energyClassification) {
        switch (energyClassification) {
            case 'red': return 'red';
            default: return 'gray';
        }
    }

    function getBuildingModel(type) {
        switch (type) {
            case 'residential': return 'static/models/Building.glb';
            case 'commercial': return 'static/models/Large Building.glb';
            case 'school': return 'static/models/Schoolhouse.glb';
            default: return 'static/models/Large Building.glb';
        }
    }

    function showBuildingMetadataPopup(building, buildingPolygon) {
        const metadata = building;

        // Start building the popup content
        let popupContent = `
            <div style="width: 100%; height: 400px;">
                <!-- Scrollable Content -->
                <div class="scrollable-tabs">
                    <div id="Sensors" class="tabcontent">
                        <h4>Sensors</h4>
                    <div style="max-height: 400px; overflow-y: auto;">
        `;

        // Check if there are sensors and loop through them
        if (metadata.sensors) {
            for (const [sensorName, sensorData] of Object.entries(metadata.sensors)) {
                const sensorValue = sensorData?.value ?? 'N/A';

                // Check if this is the energy consumption sensor
                if (sensorName === 'Electricity Consumption (kWh)' && sensorValue > 3.0) {
                    // Highlight energy consumption in red
                    popupContent += `
                        <p style="color: red;"><strong>${sensorName}:</strong> <span">${sensorValue} kWh</span></p>
                    `;
                } else {
                    // Add other sensors normally
                    popupContent += `
                        <p><strong>${sensorName}:</strong> ${sensorValue}</p>
                    `;
                }
            }
        } else {
            popupContent += `<p>No sensor data available.</p>`;
        }

        // Closing tag for sensors content
        popupContent += `</div></div>`;

        popupContent += `
        <div id="Info" class="tabcontent">
        <h3>Building ${metadata.building_id}</h3>
        <p><strong>Building Type:</strong> ${metadata.type}</p>
        <p><strong>Address:</strong> ${metadata.address}</p>
        <p><strong>Floors:</strong> ${metadata.floors}</p>
        <hr>
        <div id="popup-3d" style="height: 200px; background-color: lightgray;"></div>
        </div>
        `;

        // Historical Data with Placeholder Graphs
        popupContent += `
            <div id="History" class="tabcontent">
                <h4>Historical Sensor Data</h4>
                <div style="max-height: 300px; overflow-y: auto;">
                    <canvas id="electricityChart" style="width: 100%; height: 300px;"></canvas>
                </div>
            </div>
        </div>
        `;

        // Bind the popup to the polygon and open it
        buildingPolygon.bindPopup(popupContent).openPopup();

        render3DModel(metadata.type);
        renderPlaceholderGraphs();
    }

    function render3DModel(building_type) {
        const popup3dContainer = document.getElementById('popup-3d');

        popup3dContainer.innerHTML = '';

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(300, 300);
        popup3dContainer.appendChild(renderer.domElement);

        const loader = new GLTFLoader();
        const modelsPath = getBuildingModel(building_type);

        loader.load(modelsPath, (gltf) => {
            const model = gltf.scene;
            scene.add(model);

            model.scale.set(0.5, 0.5, 0.5);
            model.position.set(0, -0.5, 0);

            const ambientLight = new THREE.AmbientLight(0x888888, 1.5);
            scene.add(ambientLight);

            const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
            directionalLight.position.set(5, 10, 7.5).normalize();
            scene.add(directionalLight);

            const boundingBox = new THREE.Box3().setFromObject(model);
            const modelSize = boundingBox.getSize(new THREE.Vector3());
            const maxDimension = Math.max(modelSize.x, modelSize.y, modelSize.z);
            camera.position.set(0, maxDimension, maxDimension * 2);
            camera.lookAt(scene.position);

            animate(model);
        });

        function animate(model) {
            requestAnimationFrame(() => animate(model));
            model.rotation.y += 0.01;
            renderer.render(scene, camera);
        }
    }

    function renderPlaceholderGraphs() {
        const electricityCtx = document.getElementById('electricityChart').getContext('2d');
        new Chart(electricityCtx, {
            type: 'line',
            data: {
                labels: ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5'],
                datasets: [{
                    label: 'Electricity Consumption (kWh)',
                    data: [5.2, 6.1, 4.8, 5.3, 6.5],
                    fill: false,
                    borderColor: 'rgba(54, 162, 235, 1)',
                    tension: 0.1
                }]
            },
            options: {
                scales: {
                    y: { beginAtZero: true }
                }
            }
        });
    }
});