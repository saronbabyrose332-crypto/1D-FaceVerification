
"use strict";

document.addEventListener("DOMContentLoaded", function () {

    // ==========================================
    // 1. GET HTML ELEMENTS
    // ==========================================

    const video = document.getElementById("cameraVideo");
    const canvas = document.getElementById("scanCanvas");
    const ctx = canvas.getContext("2d", {
        willReadFrequently: true
    });

    const cameraContainer =
        document.getElementById("cameraContainer");

    const cameraStatus =
        document.getElementById("cameraStatus");

    const startButton =
        document.getElementById("startCameraButton");

    const switchButton =
        document.getElementById("switchCameraButton");

    const stopButton =
        document.getElementById("stopCameraButton");

    const timeInButton =
        document.getElementById("timeInButton");

    const timeOutButton =
        document.getElementById("timeOutButton");

    const imageButton =
        document.getElementById("imageScanButton");

    const imageInput =
        document.getElementById("qrImageInput");

    const scanResult =
        document.getElementById("scanResult");

    const confirmationText =
        document.getElementById("confirmationText");

    const confirmationResult =
        document.getElementById("confirmationResult");

    const cameraSelectionText =
        document.getElementById("cameraSelectionText");

    const historyTable =
        document.getElementById("historyTable");

    const emptyHistory =
        document.getElementById("emptyHistory");

    const clearHistoryButton =
        document.getElementById("clearHistoryButton");


    // ==========================================
    // 2. STUDENT INFORMATION
    // ==========================================

    // Demo student information.
    // Replace with the authenticated student
    // details after backend integration.

    const currentStudent = {
        name: "Maria A. Santos",
        studentId: "2024-00102"
    };


    // ==========================================
    // 3. SCANNER VARIABLES
    // ==========================================

    let cameraStream = null;

    let scanning = false;

    let animationId = null;

    let processingQR = false;

    let switchingCamera = false;

    let attendanceMode = "Time In";

    // environment = Back Camera
    // user = Front Camera

    let currentFacingMode = "environment";


    const STORAGE_KEY = "omsuQrHistory_v1";


    // ==========================================
    // 4. LOAD ATTENDANCE HISTORY
    // ==========================================

    let history = [];

    try {

        const savedHistory =
            localStorage.getItem(STORAGE_KEY);

        if (savedHistory) {

            const parsed = JSON.parse(savedHistory);

            if (Array.isArray(parsed)) {
                history = parsed;
            }

        }

    } catch (error) {

        console.error("History loading error:", error);

    }


    // ==========================================
    // 5. CAMERA LABELS
    // ==========================================

    function updateCameraLabels() {

        if (currentFacingMode === "environment") {

            switchButton.textContent =
                "↻ Use front camera";

            cameraSelectionText.textContent =
                "Selected camera: Back Camera";

        } else {

            switchButton.textContent =
                "↻ Use back camera";

            cameraSelectionText.textContent =
                "Selected camera: Front Camera";

        }

        cameraContainer.classList.toggle(
            "front-camera",
            currentFacingMode === "user"
        );

    }


    // ==========================================
    // 6. MESSAGE DISPLAY
    // ==========================================

    function setMessage(message, type = "") {

        scanResult.textContent = message;

        scanResult.className = "scan-result";

        if (type) {
            scanResult.classList.add(type);
        }

    }


    // ==========================================
    // 7. TIME IN / TIME OUT
    // ==========================================

    function setAttendanceMode(mode) {

        attendanceMode = mode;

        timeInButton.classList.toggle(
            "active",
            mode === "Time In"
        );

        timeOutButton.classList.toggle(
            "active",
            mode === "Time Out"
        );


        confirmationText.textContent =
            `Selected ${mode}. Scan your instructor's QR code.`;

        confirmationResult.textContent = "";

        confirmationResult.className =
            "confirmation-result";

    }


    timeInButton.addEventListener("click", function () {

        setAttendanceMode("Time In");

    });


    timeOutButton.addEventListener("click", function () {

        setAttendanceMode("Time Out");

    });


    // ==========================================
    // 8. REQUEST CAMERA
    // ==========================================

    async function requestCameraStream() {

        const cameraDimensions = {
            width: { ideal: 1280 },
            height: { ideal: 720 }
        };


        // FIRST: REQUEST SELECTED CAMERA
        // FRONT OR BACK

        try {

            return await navigator.mediaDevices.getUserMedia({

                audio: false,

                video: {
                    ...cameraDimensions,

                    facingMode: {
                        exact: currentFacingMode
                    }

                }

            });

        } catch (exactError) {

            // DO NOT RETRY IF PERMISSION WAS DENIED
            // OR THE CAMERA IS ALREADY IN USE.

            const blockingErrors = [
                "NotAllowedError",
                "NotReadableError",
                "AbortError",
                "SecurityError"
            ];

            if (blockingErrors.includes(exactError.name)) {
                throw exactError;
            }

            console.warn(
                "Exact camera unavailable. Trying fallback.",
                exactError
            );

        }


        // SECOND: TRY IDEAL CAMERA MODE

        try {

            return await navigator.mediaDevices.getUserMedia({

                audio: false,

                video: {
                    ...cameraDimensions,

                    facingMode: {
                        ideal: currentFacingMode
                    }

                }

            });

        } catch (idealError) {

            const blockingErrors = [
                "NotAllowedError",
                "NotReadableError",
                "AbortError",
                "SecurityError"
            ];

            if (blockingErrors.includes(idealError.name)) {
                throw idealError;
            }

            console.warn(
                "Preferred camera unavailable. Trying default camera.",
                idealError
            );

        }


        // THIRD: DEFAULT CAMERA FALLBACK

        return await navigator.mediaDevices.getUserMedia({

            audio: false,

            video: true

        });

    }


    // ==========================================
    // 9. START CAMERA
    // ==========================================

    async function startCamera() {

        if (scanning) return;

        // CHECK QR LIBRARY

        if (typeof window.jsQR !== "function") {

            setMessage(
                "QR decoder is unavailable. Check your internet connection.",
                "error"
            );

            return;

        }


        // CHECK SECURE CONTEXT

        const isLocalhost =
            location.hostname === "localhost" ||
            location.hostname === "127.0.0.1";

        if (!window.isSecureContext && !isLocalhost) {

            setMessage(
                "Camera requires HTTPS or localhost. Open using Live Server.",
                "error"
            );

            return;

        }


        // CHECK CAMERA SUPPORT

        if (
            !navigator.mediaDevices ||
            !navigator.mediaDevices.getUserMedia
        ) {

            setMessage(
                "Camera is not supported in this browser.",
                "error"
            );

            return;

        }


        startButton.disabled = true;

        startButton.textContent = "Opening camera...";

        setMessage("Requesting camera permission...");


        try {

            // REQUEST CAMERA

            cameraStream = await requestCameraStream();


            // CONNECT VIDEO STREAM

            video.srcObject = cameraStream;

            await video.play();


            // ACTIVATE CAMERA

            scanning = true;

            processingQR = false;

            cameraContainer.classList.add("scanning");


            // UPDATE BUTTONS

            startButton.disabled = true;

            startButton.textContent = "Camera running";

            switchButton.disabled = false;

            stopButton.disabled = false;


            updateCameraLabels();


            cameraStatus.textContent =
                currentFacingMode === "user"
                    ? "Front camera active"
                    : "Back camera active";


            setMessage(
                "Camera started. Point it at your instructor's QR code."
            );


            // START QR READING

            scanQRCode();


        } catch (error) {

            console.error("Camera error:", error);


            let message = "Unable to start the camera.";

            if (error.name === "NotAllowedError") {

                message =
                    "Camera access denied. Allow camera permission in your browser settings.";

            } else if (error.name === "NotFoundError") {

                message =
                    "No camera detected on this device.";

            } else if (error.name === "NotReadableError") {

                message =
                    "Camera is being used by another application. Close other camera apps.";

            } else if (error.name === "OverconstrainedError") {

                message =
                    "Selected camera is unavailable on this device.";

            } else if (error.name === "SecurityError") {

                message =
                    "Camera access requires HTTPS or localhost.";

            }

            setMessage(message, "error");

            stopCamera();

        }

    }


    // START BUTTON EVENT

    startButton.addEventListener("click", function () {

        startCamera();

    });


    // ==========================================
    // 10. STOP CAMERA
    // ==========================================

    function stopCamera() {

        scanning = false;

        processingQR = false;


        // CANCEL QR ANIMATION

        if (animationId !== null) {

            cancelAnimationFrame(animationId);

            animationId = null;

        }


        // STOP ALL VIDEO TRACKS

        if (cameraStream) {

            cameraStream.getTracks().forEach(function (track) {

                track.stop();

            });

            cameraStream = null;

        }


        // RESET VIDEO

        video.pause();

        video.srcObject = null;

        cameraContainer.classList.remove("scanning");


        // RESET CONTROLS

        startButton.disabled = false;

        startButton.textContent =
            "▣ Start camera scanner";

        switchButton.disabled = false;

        stopButton.disabled = true;


        cameraStatus.textContent =
            "Camera is currently off.";

    }


    stopButton.addEventListener("click", function () {

        stopCamera();

        setMessage("Camera scanner stopped.");

    });


    // ==========================================
    // 11. SWITCH FRONT / BACK CAMERA
    // ==========================================

    async function switchCamera() {

        if (switchingCamera) return;

        switchingCamera = true;

        switchButton.disabled = true;


        // REMEMBER CURRENT DEVICE

        const oldTrack =
            cameraStream?.getVideoTracks()[0];

        const oldDeviceId =
            oldTrack?.getSettings().deviceId || null;


        const wasScanning = scanning;


        // CHANGE PREFERRED CAMERA

        currentFacingMode =
            currentFacingMode === "environment"
                ? "user"
                : "environment";


        updateCameraLabels();


        // IF CAMERA IS OFF,
        // JUST CHANGE THE SELECTED CAMERA.

        if (!wasScanning) {

            setMessage(
                currentFacingMode === "user"
                    ? "Front camera selected. Press Start Camera Scanner."
                    : "Back camera selected. Press Start Camera Scanner."
            );

            switchButton.disabled = false;

            switchingCamera = false;

            return;

        }


        // STOP CURRENT CAMERA

        stopCamera();


        setMessage("Switching camera. Please wait...");


        // START SELECTED CAMERA

        await startCamera();


        // CHECK IF A DIFFERENT CAMERA WAS OPENED

        const newTrack =
            cameraStream?.getVideoTracks()[0];

        const newDeviceId =
            newTrack?.getSettings().deviceId || null;


        if (
            scanning &&
            oldDeviceId &&
            newDeviceId &&
            oldDeviceId === newDeviceId
        ) {

            setMessage(
                "Only one available camera was detected, so the same camera remains active.",
                "error"
            );

        } else if (scanning) {

            setMessage(
                currentFacingMode === "user"
                    ? "Front camera is now active."
                    : "Back camera is now active.",
                "success"
            );

        }


        switchButton.disabled = false;

        switchingCamera = false;

    }


    // SWITCH BUTTON EVENT

    switchButton.addEventListener("click", switchCamera);


    // INITIAL CAMERA LABEL

    updateCameraLabels();

    switchButton.disabled = false;


    // ==========================================
    // 12. READ QR FROM LIVE CAMERA
    // ==========================================

    function scanQRCode() {

        if (!scanning) return;


        if (
            video.readyState === video.HAVE_ENOUGH_DATA &&
            video.videoWidth > 0
        ) {

            canvas.width = video.videoWidth;

            canvas.height = video.videoHeight;


            // COPY LIVE CAMERA FRAME

            ctx.drawImage(
                video,
                0,
                0,
                canvas.width,
                canvas.height
            );


            const imageData = ctx.getImageData(
                0,
                0,
                canvas.width,
                canvas.height
            );


            // DECODE QR

            try {

                const code = window.jsQR(

                    imageData.data,

                    imageData.width,

                    imageData.height,

                    {
                        inversionAttempts: "attemptBoth"
                    }

                );


                if (
                    code &&
                    code.data &&
                    !processingQR
                ) {

                    processingQR = true;

                    handleQRCode(code.data);

                    return;

                }

            } catch (error) {

                console.error("QR scan error:", error);

            }

        }


        // CONTINUE SCANNING

        if (scanning) {

            animationId =
                requestAnimationFrame(scanQRCode);

        }

    }


    // ==========================================
    // 13. PROCESS SCANNED QR
    // ==========================================

    function handleQRCode(qrValue) {

        const qrContent = String(qrValue).trim();


        if (!qrContent) {

            processingQR = false;

            return;

        }


        // STOP CAMERA AFTER DETECTION

        stopCamera();


        const now = new Date();

        const date =
            now.toLocaleDateString("en-PH");

        const time =
            now.toLocaleTimeString("en-PH", {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit"
            });


        // CHECK DUPLICATE ATTENDANCE

        const alreadyScanned = history.some(function (record) {

            return (
                record.studentId === currentStudent.studentId &&
                record.date === date &&
                record.mode === attendanceMode
            );

        });


        if (alreadyScanned) {

            setMessage(
                `${attendanceMode} has already been recorded today.`,
                "error"
            );

            confirmationText.textContent =
                "Duplicate attendance scan detected.";

            confirmationResult.textContent =
                "This attendance type has already been recorded today.";

            confirmationResult.className =
                "confirmation-result error";

            return;

        }


        // CREATE RECORD

        const newRecord = {

            student: currentStudent.name,

            studentId: currentStudent.studentId,

            mode: attendanceMode,

            date: date,

            time: time,

            qrContent: qrContent,

            result: "Scanned",

            timestamp: now.getTime()

        };


        history.unshift(newRecord);


        // SAVE HISTORY

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(history)
            );

        } catch (error) {

            history.shift();

            console.error("Attendance saving error:", error);

            setMessage(
                "QR detected, but the browser could not save attendance.",
                "error"
            );

            return;

        }


        // UPDATE HISTORY TABLE

        renderHistory();


        // SHOW RESULT

        setMessage(
            `${attendanceMode} scan recorded. QR code detected successfully.`,
            "success"
        );


        confirmationText.textContent =
            `${attendanceMode} recorded for ${currentStudent.name}.`;

        confirmationResult.textContent =
            "✓ QR code detected. Demo attendance saved.";

        confirmationResult.className =
            "confirmation-result success";


        console.log("QR content:", qrContent);

    }


    // ==========================================
    // 14. SCAN QR FROM IMAGE
    // ==========================================

    imageButton.addEventListener("click", function () {

        imageInput.click();

    });


    imageInput.addEventListener("change", function () {

        const file = imageInput.files[0];

        if (!file) return;


        if (!file.type.startsWith("image/")) {

            setMessage(
                "Please select a valid image file.",
                "error"
            );

            imageInput.value = "";

            return;

        }


        if (typeof window.jsQR !== "function") {

            setMessage(
                "QR decoder is unavailable. Check your connection.",
                "error"
            );

            imageInput.value = "";

            return;

        }


        const imageURL =
            URL.createObjectURL(file);

        const image = new Image();


        image.onload = function () {

            try {

                canvas.width = image.naturalWidth;

                canvas.height = image.naturalHeight;


                ctx.drawImage(
                    image,
                    0,
                    0,
                    canvas.width,
                    canvas.height
                );


                const imageData = ctx.getImageData(
                    0,
                    0,
                    canvas.width,
                    canvas.height
                );


                const code = window.jsQR(

                    imageData.data,

                    imageData.width,

                    imageData.height,

                    {
                        inversionAttempts: "attemptBoth"
                    }

                );


                if (code && code.data) {

                    handleQRCode(code.data);

                } else {

                    setMessage(
                        "No QR code found in this image.",
                        "error"
                    );

                }

            } catch (error) {

                console.error("Image scan error:", error);

                setMessage(
                    "Unable to process this QR image.",
                    "error"
                );

            } finally {

                URL.revokeObjectURL(imageURL);

                imageInput.value = "";

            }

        };


        image.onerror = function () {

            URL.revokeObjectURL(imageURL);

            imageInput.value = "";

            setMessage(
                "Unable to open the selected image.",
                "error"
            );

        };


        image.src = imageURL;

    });


    // ==========================================
    // 15. DISPLAY ATTENDANCE HISTORY
    // ==========================================

    function renderHistory() {

        historyTable.innerHTML = "";


        history.forEach(function (record) {

            const row = document.createElement("tr");


            const values = [

                record.date,

                record.time,

                record.studentId,

                record.mode

            ];


            values.forEach(function (value) {

                const cell = document.createElement("td");

                cell.textContent = value || "—";

                row.appendChild(cell);

            });


            // QR RESULT BADGE

            const resultCell = document.createElement("td");

            const badge = document.createElement("span");

            badge.className = "result-badge";

            badge.textContent = "✓ Scanned";

            resultCell.appendChild(badge);

            row.appendChild(resultCell);


            historyTable.appendChild(row);

        });


        emptyHistory.style.display =
            history.length === 0
                ? "block"
                : "none";

    }


    // ==========================================
    // 16. CLEAR DEMO HISTORY
    // ==========================================

    clearHistoryButton.addEventListener("click", function () {

        const confirmed = confirm(
            "Are you sure you want to clear the demo attendance history?"
        );

        if (!confirmed) return;


        history = [];

        localStorage.removeItem(STORAGE_KEY);


        renderHistory();


        setMessage("Demo attendance history cleared.");

        confirmationText.textContent =
            "Attendance history has been cleared.";

        confirmationResult.textContent = "";

    });


    // ==========================================
    // 17. NOTIFICATIONS
    // ==========================================

    document
        .getElementById("notificationButton")
        .addEventListener("click", function () {

            alert("No new notifications.");

        });


    // ==========================================
    // 18. INITIALIZE
    // ==========================================

    renderHistory();

    setAttendanceMode("Time In");


    // STOP CAMERA WHEN LEAVING PAGE

    window.addEventListener("pagehide", stopCamera);

    
});
