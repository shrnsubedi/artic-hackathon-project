// Initialize the map
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createPopup } from './data/popup.js';

const map = L.map('map').setView([64.741514, 20.921727], 17); // Center it around the area of your buildings

// Add OpenStreetMap tile layer
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
}).addTo(map);

// Fetch buildings data from backend
fetch('http://127.0.0.1:5000/buildings')
    .then(response => response.json())
    .then(buildings => {
        console.log(buildings);
        buildings.forEach(building => {
            const nodes = building.nodes.map(coord => [coord[0], coord[1]]);

            const buildingPolygon = L.polygon(nodes, {
                color: getEnergyColor(building.metadata.energy_consumption_color)
            }).addTo(map);

            // Bind click event to display metadata and 3D model in a popup
            buildingPolygon.on('click', () => showBuildingMetadataPopup(building, buildingPolygon));
        });
    })
    .catch(error => console.error('Error fetching building data:', error));

// Function to map energy color classifications to actual colors
function getEnergyColor(energyClassification) {
    switch (energyClassification) {
        case 'green': return 'green';
        case 'orange': return 'orange';
        case 'red': return 'red';
        default: return 'gray';
    }
}

function getBuildingModel(type) {
    switch (type) {
        case 'residential': return 'Building.glb';
        case 'commercial': return 'Large Building.glb';
        case 'school': return 'Schoolhouse.glb';
        default: return 'Large Building.glb';
    }
}

// Display building metadata and 3D model in a popup when clicked
function showBuildingMetadataPopup(building, buildingPolygon) {
    const metadata = building.metadata;

    // const popupContent = `
  
    //     <div class="popup-header">
    //         <button onclick="popupOnClick(this, this.parentElement.parentElement.getElementsByClassName('popup-body').item(0))">General</button>
    //         <button onclick="popupOnClick(this, this.parentElement.parentElement.getElementsByClassName('popup-body').item(1))">Graph</button>
    //         <button onclick="popupOnClick(this, this.parentElement.parentElement.getElementsByClassName('popup-body').item(2))">Yearly</button>
    //     </div>
    
    //     <div class="popup-body first-page">
    //         <h1 class="house-address"><output class="house-address-out">${metadata.address}</output></h1>    
    //         <p class="data-row temperature"><b>Temperature (ºC):</b> <output class="data templerature">${metadata.temperature}</output></p>
    //         <p class="data-row power-consumption"><b>Power consumption (kWh):</b> <output class="data power">${metadata.electricity_consumption}</output></p>
    //         <p class="data-row floors"><b>Floors:</b> <output class="data floor">${metadata.floors}</output></p>

    //     </div>
            
    //     <div class="popup-body second-page" style="display: none;">
    //         <h1 class="house-address"><output class="house-address-out">${metadata.address}</output></h1>
    //         <h2 class="graph-title">30-day power usage</h2>
    //         <img src="" alt="Graph" class="house-view-image">
    //         <div class="popup-graph-menu">
    //         <button>Temperature</button>
    //         <button>Power Usage</button>
    //         </div>
    //     </div>
        
    //     <div class="popup-body third-page" style="display: none;">
    //         <h1 class="house-address"><output class="house-address-out">${metadata.address}</output></h1>
    //         <p class="data-row house-id"><b>House id:</b> <output class="house-id-out">${building.building_id}</output></p>
    //         <h2 class="data-title">Avarage in 365 days</h2>
    //         <p class="data-row temperature"><b>Temperature (ºC):</b> <output class="data templerature">${metadata.temperature}</output></p>
    //         <p class="data-row power-consumption"><b>Power consumption (kWh):</b> <output class="data power">${metadata.electricity_consumption}</output></p>
    //         <p class="data-row floors"><b>Floors:</b> <output class="data floor">${metadata.floors}</output></p>
    //         <p class="data-row building-type"><b>Building Type:</b> <output class="data floor">${metadata.type}</output></p>
    //     </div>
    //     <div id="popup-3d"></div> <!-- 3D model container -->`
            
            
            // const popupContent = `
            //     <h3>Building ${building.building_id}</h3>
            //     <p><strong>Temperature:</strong> ${metadata.temperature}°C</p>
            //     <p><strong>Floors:</strong> ${metadata.floors}</p>
            //     <p><strong>Electricity Consumption:</strong> ${metadata.electricity_consumption.toFixed(2)} kWh</p>
            //     <p><strong>Address:</strong> ${metadata.address}</p>
            //     <p><strong>Building Type:</strong> ${metadata.type}</p>
            //     <p><strong>Energy Consumption Level:</strong> <span style="color: ${getEnergyColor(metadata.energy_consumption_color)}">${metadata.energy_consumption_color}</span></p>
            
            //     <div id="popup-3d"></div> <!-- 3D model container -->
    // `;

    // Bind the popup to the polygon and open it
    buildingPolygon.bindPopup(createPopup().getHTML().toString() ).openPopup();

    // Render the 3D model
    render3DModel(metadata.type);
}

// Function to render 3D model inside the popup
function render3DModel(building_type) {
    const popup3dContainer = document.getElementById('popup-3d');

    // Clear any previous renderer (important if popup is reopened)
    popup3dContainer.innerHTML = '';

    // Set up Three.js scene, camera, and renderer
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(300, 300, true);
    popup3dContainer.appendChild(renderer.domElement);

    // renderer.domElement.style.width = "200%";
    // renderer.domElement.style.height = "75%";

    // Load the GLTF model (ensure the path is correct)
    /**
     * @type {GLTFLoader}
     */
    const loader = new GLTFLoader(); // Corrected GLTFLoader usage
    const modelPath = 'public/' + getBuildingModel(building_type)

    loader.load(modelPath, (gltf) => {
        const model = gltf.scene;
        scene.add(model);

        // Scale and position the model
        model.scale.set(0.5, 0.5, 0.5);
        model.position.set(0, -0.5, 0);

        // Set up lighting
        const ambientLight = new THREE.AmbientLight(0x888888, 1.5);
        scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
        directionalLight.position.set(5, 10, 7.5).normalize();
        scene.add(directionalLight);

        // Adjust the camera position to fit the model in view
        const boundingBox = new THREE.Box3().setFromObject(model);
        const modelSize = boundingBox.getSize(new THREE.Vector3());
        const maxDimension = Math.max(modelSize.x, modelSize.y, modelSize.z);
        camera.position.set(0, maxDimension, maxDimension * 2);
        camera.lookAt(scene.position);

        // Start the animation loop
        animate(model);
    });

    

    function animate(model) {
        requestAnimationFrame(() => animate(model));

        // Rotate the model around its Y axis (like viewing a house from different angles)
        model.rotation.y += 0.01;

        renderer.render(scene, camera);
    }
}