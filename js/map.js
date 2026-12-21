// Initialize the map centered on Boston
const map = L.map("map").setView([42.315, -71.085], 12);

// Add OpenStreetMap basemap
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors",
    maxZoom: 19
}).addTo(map);

// Add map scale
L.control.scale().addTo(map);
// External GeoJSON data source
const dataURL = "https://raw.githubusercontent.com/ptr779/boston-food-safety/main/data/boston_inspecoes_data_hora.geojson";

// Load and display inspection records
async function loadData() {
    try {
        const response = await fetch(dataURL);

        if (!response.ok) {
            throw new Error("HTTP error: " + response.status);
        }

        const data = await response.json();

        // Create a marker cluster group
        const markers = L.markerClusterGroup();

        // Create the inspection layer
        const inspectionLayer = L.geoJSON(data, {
            filter: feature => feature.geometry !== null,

            onEachFeature: function (feature, layer) {
                layer.bindPopup(
                    "Inspection records: " +
                    feature.properties.registos.toLocaleString("en-US")
                );
            }
        });

        // Add inspection locations to the cluster group
        markers.addLayer(inspectionLayer);
        markers.addTo(map);

        // Create proportional circle layer
        const proportionalLayer = L.geoJSON(data, {
            filter: feature => feature.geometry !== null,

            pointToLayer: function (feature, latlng) {
                const records = feature.properties.registos;

                return L.circleMarker(latlng, {
                    radius: Math.sqrt(records) * 0.65,
                    color: "#2E75B6",
                    weight: 1,
                    fillColor: "#2E75B6",
                    fillOpacity: 0.55
                });
            },

            onEachFeature: function (feature, layer) {
                layer.bindPopup(
                    "Inspection records: " +
                    feature.properties.registos.toLocaleString("en-US")
                );
            }
        });

        // Add visualization selector
        L.control.layers({
            "Cluster map": markers,
            "Proportional circles": proportionalLayer
        }, null, {
            collapsed: false
        }).addTo(map);

        // Adjust the map to the dataset's geographic extent
        map.fitBounds(markers.getBounds());

        console.log("Dataset loaded successfully.");
        console.log("Mapped locations:", inspectionLayer.getLayers().length);

    } catch (error) {
        console.error("Error loading dataset:", error);
    }
}

// Execute the function
loadData();