// Initialize the map centered on Boston
const map = L.map("map", {
    scrollWheelZoom: false,
    minZoom: 1,
    maxZoom: 19
}).setView([42.315, -71.085], 12);

// Add OpenStreetMap basemap
L.maplibreGL({
    style: "https://tiles.openfreemap.org/styles/liberty"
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

        // Access filter controls
        const yearFilter = document.getElementById("yearFilter");
        const categoryFilter = document.getElementById("categoryFilter");
        const resultFilter = document.getElementById("resultFilter");
        const resetFilters = document.getElementById("resetFilters");

        // Access category and result catalogs
        const catalogs = data.metadata.catalogos;

        // Populate year filter
        for (let year = 2006; year <= 2020; year++) {
            yearFilter.add(new Option(year, year));
        }

        yearFilter.add(new Option("Unknown year", "unknown"));

        // Populate category filter
        catalogs.categoria.forEach((category, index) => {
            categoryFilter.add(new Option(category, index));
        });

        // Populate result filter
        catalogs.resultado.forEach((result, index) => {
            resultFilter.add(new Option(result, index));
        });
        // Create a popup for each geographic location
        function createLocationPopup(feature) {
            const [longitude, latitude] = feature.geometry.coordinates;
            const records = feature.properties.registos;

            return `
                <h3>Inspection location</h3>

                <strong>Matching records:</strong>
                ${records.toLocaleString("en-US")}<br>

                <strong>Latitude:</strong> ${latitude.toFixed(5)}<br>
                <strong>Longitude:</strong> ${longitude.toFixed(5)}<br><br>

                <small>Record count reflects the selected filters.</small>
            `;
        }
        // Create marker cluster group
        const markers = L.markerClusterGroup().addTo(map);

        // Create proportional circle layer
        const proportionalLayer = L.geoJSON(null, {
            pointToLayer: function (feature, latlng) {
                return L.circleMarker(latlng, {
                    radius: Math.sqrt(feature.properties.registos) * 0.65,
                    color: "#2E75B6",
                    weight: 1,
                    fillColor: "#2E75B6",
                    fillOpacity: 0.55
                });
            },

            onEachFeature: function (feature, layer) {
                layer.bindPopup(createLocationPopup(feature));
            }
        });

        // Add visualization selector
        L.control.layers({
            "Cluster map": markers,
            "Proportional circles": proportionalLayer
        }, null, {
            collapsed: false
        }).addTo(map);

        // Create dynamic map legend
        const legend = L.control({ position: "bottomright" });

        legend.onAdd = function () {
            return L.DomUtil.create("div", "map-legend");
        };

        legend.addTo(map);

        function updateLegend() {

            const container = legend.getContainer();

            if (map.hasLayer(markers)) {

                container.innerHTML = `
                    <strong>Geographic locations</strong>

                    <div class="legend-row">
                        <span class="legend-dot" style="background:#93c5fd"></span>
                        2–9 locations
                    </div>

                    <div class="legend-row">
                        <span class="legend-dot" style="background:#60a5fa"></span>
                        10–99 locations
                    </div>

                    <div class="legend-row">
                        <span class="legend-dot" style="background:#2563a6"></span>
                        100+ locations
                    </div>

                    <small>Blue pin: individual location</small>
                `;

            } else {

                container.innerHTML = `
                    <strong>Records per location</strong>

                    ${[25, 100, 1000].map(count => {
                    const diameter = Math.sqrt(count) * 1.3;

                    return `
                            <div class="legend-row">
                                <span class="legend-symbol">
                                    <span class="legend-circle"
                                        style="width:${diameter}px;
                                            height:${diameter}px">
                                    </span>
                                </span>
                                ${count.toLocaleString("en-US")} records
                            </div>
                        `;
                }).join("")}

                    <small>Circle area represents record count.</small>
                `;
            }
        }

        // Update legend when visualization changes
        map.on("baselayerchange", updateLegend);

        // Display initial legend
        updateLegend();

        // Update both map layers according to selected filters
        function updateMap() {

            const selectedYear = yearFilter.value;
            const selectedCategory = categoryFilter.value;
            const selectedResult = resultFilter.value;

            const filteredFeatures = [];

            // Process each geographic location
            data.features.forEach(feature => {

                if (feature.geometry === null) return;

                let recordCount = 0;

                // Process individual inspection record groups
                feature.properties.detalhe.forEach(record => {

                    const year = String(record[0] ?? "")
                        .trim().slice(0, 4) || "unknown";

                    const category = String(record[1]);
                    const result = String(record[2]);
                    const count = record[4];

                    const matchesYear =
                        selectedYear === "all" ||
                        year === selectedYear;

                    const matchesCategory =
                        selectedCategory === "all" ||
                        category === selectedCategory;

                    const matchesResult =
                        selectedResult === "all" ||
                        result === selectedResult;

                    if (matchesYear &&
                        matchesCategory &&
                        matchesResult) {

                        recordCount += count;
                    }
                });

                // Retain locations with matching records
                if (recordCount > 0) {
                    filteredFeatures.push({
                        type: "Feature",
                        geometry: feature.geometry,
                        properties: {
                            registos: recordCount
                        }
                    });
                }
            });

            // Create filtered GeoJSON
            const filteredData = {
                type: "FeatureCollection",
                features: filteredFeatures
            };

            // Clear previous map layers
            markers.clearLayers();
            proportionalLayer.clearLayers();

            // Update cluster layer
            const inspectionLayer = L.geoJSON(filteredData, {
                onEachFeature: function (feature, layer) {
                    layer.bindPopup(createLocationPopup(feature));
                }
            });

            markers.addLayer(inspectionLayer);

            // Update proportional circles
            proportionalLayer.addData(filteredData);

            // Calculate summary statistics
            const totalRecords = filteredFeatures.reduce(
                (sum, feature) => sum + feature.properties.registos, 0
            );

            console.log("Matching locations:", filteredFeatures.length);
            console.log("Matching records:", totalRecords);
            // Update summary indicators
            document.getElementById("totalRecords").textContent =
                totalRecords.toLocaleString("en-US");

            document.getElementById("totalLocations").textContent =
                filteredFeatures.length.toLocaleString("en-US");
        }

        // Listen for filter changes
        yearFilter.addEventListener("change", updateMap);
        categoryFilter.addEventListener("change", updateMap);
        resultFilter.addEventListener("change", updateMap);

        // Reset all filters
        resetFilters.addEventListener("click", function () {
            yearFilter.value = "all";
            categoryFilter.value = "all";
            resultFilter.value = "all";
            updateMap();
        });

        // Initial map display
        updateMap();

        // Hide loading message after successful data loading
        document.getElementById("mapStatus").hidden = true;
        map.invalidateSize();

        if (markers.getBounds().isValid()) {
            map.fitBounds(markers.getBounds());
        }

    } catch (error) {
        console.error("Error loading dataset:", error);

        const status = document.getElementById("mapStatus");

        status.textContent =
            "Unable to load inspection data. Please refresh the page.";
        status.classList.add("error");
        status.hidden = false;
    }
}

// Execute the function
loadData();