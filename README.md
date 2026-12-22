# Boston Food Safety Explorer

An interactive WebGIS application developed as part of the WebGIS Applications course at the University of Porto during the 2026/2027 academic year - Mini Project 2.

## Live Application

[Boston Food Safety Explorer](https://ptr779.github.io/boston-food-safety/)

## Project Objective

The application enables users to explore the spatial distribution of food establishment inspection records in Boston between 2006 and 2020 through interactive maps and dynamic filtering.

## Dataset

The Boston food establishment inspection dataset was provided through the WebGIS course and is stored in GeoJSON format.

Data characteristic:
- Total records: 625,927
- Records with geographic coordinates: 449,148
- Records without geographic coordinates: 176,779
- Unique geographic locations: 3,203
- Period covered: 2006–2020

The dataset is hosted externally on GitHub and retrieved dynamically by the application.

## Application Features

- Interactive map with zoom and pan controls
- Marker clustering to visualize the spatial distribution of geographic locations
- Proportional circles to represent the number of records per location
- Interactive filters by year, establishment category and inspection result
- Dynamic summary indicators
- Dynamic map legends
- Location-specific information popups
- Reset filters functionality
- Data loading and error handling

## Technologies Used

- HTML5
- CSS3
- JavaScript
- Leaflet
- Leaflet.markercluster
- MapLibre GL JS
- OpenFreeMap vector basemap
- GeoJSON
- GitHub and GitHub Pages

## Data Limitations

- Approximately 28.24% of records lack geographic coordinates and are excluded from the map.
- Record counts do not necessarily represent unique inspections or establishments.
- Some records have missing inspection dates.
- Historical records should not be interpreted as current food safety conditions.

## Use of Artificial Intelligence

ChatGPT was used as a development assistant to support code implementation, visualization design, troubleshooting and documentation.

The application was implemented, tested and refined iteratively by the author. AI-generated suggestions required manual verification and adjustments, particularly in relation to data processing, map readability and library integration.

## Author

Piotr Rabicki<br>
University of Porto<br>
WebGIS Applications — Mini Project 2<br>
Academic year 2026/2027