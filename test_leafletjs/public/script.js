const map = L.map('map').setView([0, 0], 15);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19
}).addTo(map);

const marker = L.marker([0, 0]).addTo(map);

function updateLocation(position) {
    const lat = position.coords.latitude;
    const lng = position.coords.longitude;
    marker.setLatLng([lat, lng]);
    map.setView([lat, lng]);
}

function error(err) {
    console.warn(`ERROR(${err.code}): ${err.message}`);
}

if (navigator.geolocation) {
    navigator.geolocation.watchPosition(updateLocation, error, {
        enableHighAccuracy: true
    });
} else {
    alert("Geolocation is not supported by your browser.");
}
