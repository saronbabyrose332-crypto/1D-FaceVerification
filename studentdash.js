
"use strict";

/*
  OMSU STUDENT DASHBOARD
  Campus coordinates supplied for this project.
  Attendance and identity verification require server integration.
*/

const CAMPUS = {
  latitude: 13.232181,
  longitude: 120.589280,
  radiusMeters: 150
};

const $ = id => document.getElementById(id);

let qrScanner = null;
let faceStream = null;
let lastGPS = null;

const pageTitles = {
  dashboard: "Dashboard",
  scanner: "QR Attendance",
  campus: "Campus Status",
  history: "Attendance History",
  face: "Face Verification",
  schedule: "Class Schedule",
  notifications: "Notifications",
  messages: "Messages",
  profile: "My Profile",
  settings: "Settings"
};

// Read student information only if supplied by the authenticated login flow.
function getStudentSession() {
  try {
    const raw = sessionStorage.getItem("studentSession");
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

const student = getStudentSession();

function displayValue(value) {
  return typeof value === "string" && value.trim() ? value.trim() : "Not provided";
}

function loadStudentProfile() {
  const name = displayValue(student.fullName || student.name);
  const id = displayValue(student.studentId);
  const course = displayValue(student.course);
  const section = displayValue(student.yearSection || student.section);
  const email = displayValue(student.email);
  const initial = name === "Not provided" ? "S" : name.charAt(0).toUpperCase();

  $("welcomeName").textContent = name === "Not provided" ? "Student" : name;
  $("topAvatar").textContent = initial;
  $("profileAvatar").textContent = initial;
  $("profileName").textContent = name;
  $("profileEmail").textContent = email;
  $("profileId").textContent = id;
  $("profileCourse").textContent = course;
  $("profileSection").textContent = section;
  $("dashStudentId").textContent = id;
  $("dashCourse").textContent = course;
  $("dashSection").textContent = section;
}

// Navigation
function showPage(pageId) {
  if (!pageTitles[pageId] || !$(pageId)) return;

  document.querySelectorAll(".page").forEach(page => {
    page.classList.toggle("active", page.id === pageId);
  });

  document.querySelectorAll(".nav-link[data-page]").forEach(link => {
    link.classList.toggle("active", link.dataset.page === pageId);
  });

  $("pageHeading").textContent = pageTitles[pageId];
  history.replaceState(null, "", "#" + pageId);
  closeMenu();

  if (pageId !== "scanner") stopQRScanner();
  if (pageId !== "face") stopFaceCamera();
}

function closeMenu() {
  $("sidebar").classList.remove("open");
  $("overlay").classList.remove("show");
}

document.querySelectorAll("[data-page]").forEach(button => {
  button.addEventListener("click", () => showPage(button.dataset.page));
});

document.querySelectorAll("[data-go]").forEach(button => {
  button.addEventListener("click", () => showPage(button.dataset.go));
});

$("menuToggle").addEventListener("click", () => {
  $("sidebar").classList.add("open");
  $("overlay").classList.add("show");
});

$("closeSidebar").addEventListener("click", closeMenu);
$("overlay").addEventListener("click", closeMenu);

// Clock
function updateClock() {
  const now = new Date();
  $("liveClock").textContent = now.toLocaleTimeString();
  $("liveDate").textContent = now.toLocaleDateString();
  $("todayDate").textContent = now.toLocaleDateString(undefined, {
    weekday: "long", year: "numeric", month: "long", day: "numeric"
  });
}
updateClock();
setInterval(updateClock, 1000);

// GPS calculation
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const rad = degrees => degrees * Math.PI / 180;
  const dLat = rad(lat2 - lat1);
  const dLon = rad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) *
    Math.sin(dLon / 2) ** 2;

  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getCurrentLocation() {
  if (!navigator.geolocation) {
    $("locationMessage").textContent = "This browser does not support GPS location.";
    return Promise.reject(new Error("Geolocation unsupported"));
  }

  $("gpsProgress").hidden = false;
  $("locationMessage").textContent = "Requesting your device location...";

  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(position => {
      const coords = position.coords;
      const distance = calculateDistance(
        coords.latitude,
        coords.longitude,
        CAMPUS.latitude,
        CAMPUS.longitude
      );

      const accuracy = coords.accuracy;
      const insideRadius = distance <= CAMPUS.radiusMeters;
      const reliableAccuracy = accuracy <= 100;

      lastGPS = {
        latitude: coords.latitude,
        longitude: coords.longitude,
        distance,
        accuracy,
        insideRadius,
        timestamp: new Date(position.timestamp).toISOString()
      };

      $("latitude").textContent = coords.latitude.toFixed(6);
      $("longitude").textContent = coords.longitude.toFixed(6);
      $("distance").textContent = Math.round(distance) + " meters";
      $("accuracy").textContent = "±" + Math.round(accuracy) + " meters";
      $("gpsUpdated").textContent = new Date(position.timestamp).toLocaleTimeString();

      let status;
      let message;

      if (!reliableAccuracy) {
        status = "GPS Accuracy Low";
        message = "Your GPS accuracy is too low for a reliable campus location estimate. Try again outdoors.";
      } else if (insideRadius) {
        status = "Inside Campus";
        message = "Your reported GPS position is within the configured campus radius.";
      } else {
        status = "Outside Campus";
        message = "Your reported GPS position is outside the configured campus radius.";
      }

      $("campusStatus").textContent = status;
      $("dashboardCampus").textContent = status;
      $("dashboardGpsTime").textContent = "Updated " + new Date(position.timestamp).toLocaleTimeString();
      $("locationMessage").textContent = message;
      $("gpsProgress").hidden = true;

      resolve(lastGPS);
    }, error => {
      const errorMessages = {
        1: "Location permission was denied. Allow location access in your browser settings.",
        2: "Your device could not determine your location. Check GPS settings.",
        3: "The location request timed out. Please try again."
      };

      const message = errorMessages[error.code] || "Unable to retrieve location.";
      $("locationMessage").textContent = message;
      $("gpsProgress").hidden = true;
      $("campusStatus").textContent = "Location Unavailable";
      $("dashboardCampus").textContent = "Unavailable";
      reject(error);
    }, {
      enableHighAccuracy: true,
      timeout: 20000,
      maximumAge: 0
    });
  });
}

$("getLocation").addEventListener("click", () => {
  getCurrentLocation().catch(() => {});
});

// QR camera scanner
async function startQRScanner() {
  if (!window.Html5Qrcode) {
    $("scannerMessage").textContent = "QR scanner library could not load. Check your internet connection.";
    return;
  }

  if (qrScanner) return;

  $("scannerMessage").textContent = "Requesting camera permission...";
  $("cameraStatus").textContent = "Starting...";

  qrScanner = new Html5Qrcode("reader");

  try {
    await qrScanner.start(
      { facingMode: "environment" },
      {
        fps: 10,
        qrbox: { width: 240, height: 240 },
        aspectRatio: 1
      },
      handleQRDetected,
      () => {}
    );

    $("cameraStatus").textContent = "Camera On";
    $("scannerMessage").textContent = "Camera is active. Point it at the official campus QR code.";
    $("startScanner").disabled = true;
    $("stopScanner").disabled = false;
  } catch (error) {
    qrScanner = null;
    $("cameraStatus").textContent = "Camera Off";
    $("scannerMessage").textContent = "Camera could not start. Allow camera access and open this website using HTTPS.";
  }
}

async function handleQRDetected(decodedText) {
  $("scanResultTitle").textContent = "QR Code Detected";
  $("scanResultText").textContent = "The QR content was read. Official server validation is still required.";
  $("scanDate").textContent = new Date().toLocaleDateString();
  $("scanTime").textContent = new Date().toLocaleTimeString();
  $("qrResult").textContent = decodedText;
  $("scannerMessage").textContent = "QR detected. Attendance has not been recorded.";

  try {
    const gps = await getCurrentLocation();
    $("scanGpsStatus").textContent =
      gps.accuracy <= 100
        ? (gps.insideRadius ? "Within campus radius" : "Outside campus radius")
        : "Low accuracy";
  } catch {
    $("scanGpsStatus").textContent = "Location unavailable";
  }

  await stopQRScanner();

  // Intentionally no attendance write here:
  // The server must validate the official QR token, student identity,
  // event type, time window, and location before saving attendance.
}

async function stopQRScanner() {
  if (!qrScanner) return;

  const scanner = qrScanner;
  qrScanner = null;

  try {
    if (scanner.isScanning) await scanner.stop();
    await scanner.clear();
  } catch (error) {
    console.error("Unable to stop QR camera:", error);
  }

  $("cameraStatus").textContent = "Camera Off";
  $("startScanner").disabled = false;
  $("stopScanner").disabled = true;
}

$("startScanner").addEventListener("click", startQRScanner);
$("stopScanner").addEventListener("click", stopQRScanner);

// Face camera preview only. This is not face recognition.
async function startFaceCamera() {
  if (!navigator.mediaDevices?.getUserMedia) {
    $("faceMessage").textContent = "Camera access is unavailable in this browser or connection.";
    return;
  }

  try {
    faceStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user" },
      audio: false
    });

    $("faceVideo").srcObject = faceStream;
    $("faceCameraStatus").textContent = "Camera On";
    $("startFaceCamera").disabled = true;
    $("stopFaceCamera").disabled = false;
    $("faceMessage").textContent = "Camera preview is active. Identity matching is not connected.";
  } catch (error) {
    $("faceCameraStatus").textContent = "Camera Off";
    $("faceMessage").textContent = "Camera access failed. Allow camera permission and use an HTTPS connection.";
  }
}

function stopFaceCamera() {
  if (faceStream) {
    faceStream.getTracks().forEach(track => track.stop());
    faceStream = null;
  }

  $("faceVideo").srcObject = null;
  $("faceCameraStatus").textContent = "Camera Off";
  $("startFaceCamera").disabled = false;
  $("stopFaceCamera").disabled = true;
}

$("startFaceCamera").addEventListener("click", startFaceCamera);
$("stopFaceCamera").addEventListener("click", stopFaceCamera);

// Attendance history filters.
// This page intentionally displays no fabricated records.
function applyHistoryFilters() {
  $("historyTable").innerHTML =
    '<tr><td colspan="5" class="empty-cell">No official attendance records available. Connect the attendance server to load records.</td></tr>';
}

$("historyDate").addEventListener("change", applyHistoryFilters);
$("historyType").addEventListener("change", applyHistoryFilters);
$("clearFilters").addEventListener("click", () => {
  $("historyDate").value = "";
  $("historyType").value = "";
  applyHistoryFilters();
});

// Permission checks
async function checkPermission(name) {
  if (!navigator.permissions?.query) {
    $("permissionStatus").textContent = "Permission status is not supported by this browser. Use the page controls to request access.";
    return;
  }

  try {
    const result = await navigator.permissions.query({ name });
    $("permissionStatus").textContent =
      name + " permission: " + result.state;
  } catch {
    $("permissionStatus").textContent =
      "Unable to check " + name + " permission. Use the related feature to request access.";
  }
}

$("checkCameraPermission").addEventListener("click", () => checkPermission("camera"));
$("checkLocationPermission").addEventListener("click", () => checkPermission("geolocation"));

// Logout
function logout() {
  stopQRScanner();
  stopFaceCamera();
  sessionStorage.removeItem("studentSession");
  window.location.href = "login.html";
}

$("logoutBtn").addEventListener("click", logout);
$("settingsLogout").addEventListener("click", logout);

// Initial display
loadStudentProfile();
const requestedPage = location.hash.replace("#", "");
showPage(pageTitles[requestedPage] ? requestedPage : "dashboard");
