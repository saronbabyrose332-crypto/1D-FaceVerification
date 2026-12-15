
document.addEventListener("DOMContentLoaded", () => {

    // =========================================
    // CAMPUS CONFIGURATION
    // =========================================

    // These are temporary coordinates.
    // Replace them with verified OMSU coordinates.

    const CAMPUS = {
        latitude: 13.232345,
        longitude: 120.589151,
        radius: 150
    };

    // Add the verified gate coordinates when available.
    const GATES = {
        mainEntrance: null,
        exitGate: null
    };

    const MAX_GPS_ACCURACY = 100;

    // Shared with Face Verification page.
    const STORAGE_KEY = "omsuLocationStatus";

    // =========================================
    // HTML ELEMENTS
    // =========================================

    const statusBadge = document.getElementById("statusBadge");
    const locationTitle = document.getElementById("locationTitle");
    const locationDescription = document.getElementById("locationDescription");

    const lastLocation = document.getElementById("lastLocation");
    const verifiedAt = document.getElementById("verifiedAt");
    const distanceValue = document.getElementById("distanceValue");
    const accuracyValue = document.getElementById("accuracyValue");
    const latitudeValue = document.getElementById("latitudeValue");
    const longitudeValue = document.getElementById("longitudeValue");

    const checkButton = document.getElementById("checkLocationButton");
    const refreshButton = document.getElementById("refreshLocationButton");
    const locateButton = document.getElementById("locateMeButton");

    const mainEntranceButton = document.getElementById("mainEntranceButton");
    const exitGateButton = document.getElementById("exitGateButton");

    const accessRule = document.getElementById("accessRule");
    const faceAccessStatus = document.getElementById("faceAccessStatus");
    const messageBox = document.getElementById("messageBox");

    const logoutButton = document.getElementById("logoutButton");

    // =========================================
    // MAP INITIALIZATION
    // =========================================

    const map = L.map("campusMap").setView(
        [CAMPUS.latitude, CAMPUS.longitude],
        17
    );

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 20,
        attribution: "&copy; OpenStreetMap contributors"
    }).addTo(map);

    // Authorized campus radius.
    const campusCircle = L.circle(
        [CAMPUS.latitude, CAMPUS.longitude],
        {
            radius: CAMPUS.radius,
            color: "#25a36a",
            weight: 2,
            fillColor: "#25a36a",
            fillOpacity: 0.12
        }
    ).addTo(map);

    campusCircle.bindPopup("Authorized campus area");

    // Campus center marker.
    L.marker([CAMPUS.latitude, CAMPUS.longitude])
        .addTo(map)
        .bindPopup("OMSU campus reference point");

    // Current student location marker.
    const studentIcon = L.divIcon({
        className: "",
        html: '<div class="student-marker"></div>',
        iconSize: [17, 17],
        iconAnchor: [8, 8]
    });

    let studentMarker = null;
    let accuracyCircle = null;
    let currentPosition = null;
    let checkingLocation = false;

    // =========================================
    // DISPLAY FUNCTIONS
    // =========================================

    function showMessage(message) {
        messageBox.textContent = message;
    }

    function setStatus(type, title, description, badgeText) {

        statusBadge.className = "status-badge " + type;
        statusBadge.textContent = badgeText;

        locationTitle.textContent = title;
        locationDescription.textContent = description;

    }

    function updateAccess(status) {

        if (status === "inside") {

            accessRule.textContent =
                "GPS confirms that the student is within the authorized campus area.";

            faceAccessStatus.textContent =
                "Location condition passed. Face identity verification is still required.";

        } else if (status === "outside") {

            accessRule.textContent =
                "Access verification is blocked because the student is outside the campus area.";

            faceAccessStatus.textContent =
                "Blocked: student must return inside the authorized campus area.";

        } else {

            accessRule.textContent =
                "A valid GPS location is required before verification can proceed.";

            faceAccessStatus.textContent =
                "Blocked: location has not been successfully verified.";

        }
    }

    // =========================================
    // DISTANCE CALCULATION
    // =========================================

    function calculateDistance(lat1, lon1, lat2, lon2) {

        const earthRadius = 6371000;

        const toRadians = value => value * Math.PI / 180;

        const dLat = toRadians(lat2 - lat1);
        const dLon = toRadians(lon2 - lon1);

        const a =
            Math.sin(dLat / 2) ** 2 +
            Math.cos(toRadians(lat1)) *
            Math.cos(toRadians(lat2)) *
            Math.sin(dLon / 2) ** 2;

        return earthRadius * 2 *
            Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    // =========================================
    // SAVE SHARED LOCATION STATUS
    // =========================================

    function saveLocation(status, position, distance) {

        const data = {
            status: status,
            latitude: position ? position.coords.latitude : null,
            longitude: position ? position.coords.longitude : null,
            accuracy: position ? position.coords.accuracy : null,
            distance: distance,
            checkedAt: new Date().toISOString()
        };

        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));

        return data;
    }

    // =========================================
    // UPDATE MAP
    // =========================================

    function updateMap(position) {

        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;
        const accuracy = position.coords.accuracy;

        const currentLatLng = [latitude, longitude];

        if (!studentMarker) {

            studentMarker = L.marker(
                currentLatLng,
                { icon: studentIcon }
            ).addTo(map);

        } else {

            studentMarker.setLatLng(currentLatLng);

        }

        studentMarker.bindPopup("Your current GPS location");

        if (!accuracyCircle) {

            accuracyCircle = L.circle(
                currentLatLng,
                {
                    radius: accuracy,
                    color: "#1761ce",
                    weight: 1,
                    fillColor: "#1761ce",
                    fillOpacity: 0.08
                }
            ).addTo(map);

        } else {

            accuracyCircle.setLatLng(currentLatLng);
            accuracyCircle.setRadius(accuracy);

        }

        map.setView(currentLatLng, 17);

    }

    // =========================================
    // UPDATE LOCATION INFORMATION
    // =========================================

    function updateLocationInformation(position, distance, status) {

        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;
        const accuracy = position.coords.accuracy;

        latitudeValue.textContent = latitude.toFixed(6);
        longitudeValue.textContent = longitude.toFixed(6);

        accuracyValue.textContent =
            Math.round(accuracy) + " meters";

        distanceValue.textContent =
            Math.round(distance) + " meters";

        verifiedAt.textContent =
            new Date().toLocaleString();

        lastLocation.textContent =
            status === "inside"
                ? "Inside Campus"
                : "Outside Campus";

    }

    // =========================================
    // CHECK LOCATION
    // =========================================

    function checkLocation() {

        return new Promise((resolve, reject) => {

            if (checkingLocation) {
                reject(new Error("Location check already running."));
                return;
            }

            if (!navigator.geolocation) {

                setStatus(
                    "error",
                    "GPS not supported",
                    "Your browser does not support location services.",
                    "● GPS unavailable"
                );

                updateAccess("unavailable");
                saveLocation("unavailable", null, null);

                reject(new Error("GPS is not supported."));
                return;
            }

            checkingLocation = true;

            checkButton.disabled = true;
            refreshButton.disabled = true;

            showMessage("Getting your current GPS location...");

            navigator.geolocation.getCurrentPosition(

                position => {

                    checkingLocation = false;

                    checkButton.disabled = false;
                    refreshButton.disabled = false;

                    currentPosition = position;

                    const latitude = position.coords.latitude;
                    const longitude = position.coords.longitude;
                    const accuracy = position.coords.accuracy;

                    updateMap(position);

                    if (accuracy > MAX_GPS_ACCURACY) {

                        setStatus(
                            "unknown",
                            "Location accuracy is low",
                            "Your GPS reading is not accurate enough. Move to an open area and try again.",
                            "● Accuracy too low"
                        );

                        updateAccess("unavailable");

                        saveLocation("uncertain", position, null);

                        updateLocationInformation(
                            position,
                            0,
                            "uncertain"
                        );

                        showMessage("GPS accuracy is insufficient.");

                        reject(new Error("GPS accuracy is insufficient."));
                        return;
                    }

                    const distance = calculateDistance(
                        latitude,
                        longitude,
                        CAMPUS.latitude,
                        CAMPUS.longitude
                    );

                    const inside = distance <= CAMPUS.radius;

                    const status = inside ? "inside" : "outside";

                    saveLocation(status, position, distance);

                    updateLocationInformation(
                        position,
                        distance,
                        status
                    );

                    if (inside) {

                        setStatus(
                            "inside",
                            "Currently on campus",
                            "Your current GPS location is within the authorized campus area.",
                            "● Inside Campus"
                        );

                        updateAccess("inside");

                        showMessage("Campus location successfully verified.");

                        resolve(position);

                    } else {

                        setStatus(
                            "outside",
                            "Currently outside campus",
                            "Your current GPS location is outside the authorized campus area.",
                            "● Outside Campus"
                        );

                        updateAccess("outside");

                        showMessage("Outside campus. Face verification is blocked.");

                        reject(new Error("Student is outside campus."));
                    }

                },

                error => {

                    checkingLocation = false;

                    checkButton.disabled = false;
                    refreshButton.disabled = false;

                    let message = "Unable to get your location.";

                    if (error.code === 1) {
                        message = "Location permission denied. Allow location access in your browser.";
                    } else if (error.code === 2) {
                        message = "GPS location is unavailable.";
                    } else if (error.code === 3) {
                        message = "GPS request timed out. Please try again.";
                    }

                    setStatus(
                        "error",
                        "Location unavailable",
                        message,
                        "● GPS unavailable"
                    );

                    updateAccess("unavailable");

                    saveLocation("unavailable", null, null);

                    showMessage(message);

                    reject(new Error(message));

                },

                {
                    enableHighAccuracy: true,
                    timeout: 20000,
                    maximumAge: 0
                }

            );

        });
    }

    // =========================================
    // BUTTONS
    // =========================================

    checkButton.addEventListener("click", async () => {

        try {
            await checkLocation();
        } catch (error) {
            console.log(error.message);
        }

    });

    refreshButton.addEventListener("click", async () => {

        try {
            await checkLocation();
        } catch (error) {
            console.log(error.message);
        }

    });

    locateButton.addEventListener("click", () => {

        if (!currentPosition) {
            showMessage("Check your GPS location first.");
            return;
        }

        map.setView(
            [
                currentPosition.coords.latitude,
                currentPosition.coords.longitude
            ],
            18
        );

        studentMarker.openPopup();

    });

    // =========================================
    // GATE BUTTONS
    // =========================================

    function goToGate(gate, gateName) {

        if (!gate) {
            showMessage(
                gateName + " coordinates have not been configured yet."
            );
            return;
        }

        map.setView(
            [gate.latitude, gate.longitude],
            19
        );

    }

    mainEntranceButton.addEventListener("click", () => {
        goToGate(GATES.mainEntrance, "Main Entrance");
    });

    exitGateButton.addEventListener("click", () => {
        goToGate(GATES.exitGate, "Exit Gate");
    });

    // =========================================
    // LOGOUT
    // =========================================

    logoutButton.addEventListener("click", event => {

        const confirmed = confirm("Are you sure you want to log out?");

        if (!confirmed) {
            event.preventDefault();
        }

    });

    // =========================================
    // INITIAL DISPLAY
    // =========================================

    setStatus(
        "unknown",
        "Waiting for location",
        "Allow location access to check your campus status.",
        "● Location not checked"
    );

    updateAccess("unknown");

    showMessage("Press Check My Campus Location to begin.");

    // Resize map after page layout loads.
    setTimeout(() => map.invalidateSize(), 300);

});
