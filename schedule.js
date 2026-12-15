
document.addEventListener("DOMContentLoaded", function () {

    // SAMPLE CLASS SCHEDULE
    const scheduleData = [
        {
            day: "Monday / Tuesday",
            time: "Mon 1:00–2:00 PM (F2F) · Tue 5:00–7:00 AM (OL)",
            faculty: "Ms. Rachelle Mallari",
            subject: "Understanding the Self",
            units: 3,
            code: "GE 1102",
            hours: 3,
            type: "LEC",
            room: "MOR101"
        },
        {
            day: "Monday",
            time: "2:00–5:00 PM",
            faculty: "Mr. Mark Leonel Falla",
            subject: "National Service Training Program 1",
            units: 3,
            code: "NSTP1",
            hours: 3,
            type: "LEC",
            room: "Ground"
        },
        {
            day: "Monday",
            time: "5:30–7:30 PM (Online) · 7:30–8:30 PM (F2F)",
            faculty: "Ms. E. Banie Blades",
            subject: "Information Technology Fundamentals",
            units: 3,
            code: "CC1101",
            hours: 3,
            type: "LEC",
            room: "MOR201"
        },
        {
            day: "Tuesday",
            time: "7:00–8:00 AM (F2F) · 8:00–12:00 NN (OL)",
            faculty: "Ms. Rachelle Mallari",
            subject: "Filipino 1 – Kontekstuwalisadong Komunikasyon sa Filipino",
            units: 3,
            code: "GE1101",
            hours: 3,
            type: "LEC",
            room: "EQ102"
        },
        {
            day: "Thursday",
            time: "7:00–10:00 AM",
            faculty: "Ms. Hooy Len Rogon",
            subject: "Computer Programming 1",
            units: 1,
            code: "CC1102",
            hours: 3,
            type: "LAB",
            room: "Computer Lab 1"
        },
        {
            day: "Thursday",
            time: "10:00 AM–12:00 NN",
            faculty: "Ms. Hooy Len Rogon",
            subject: "Computer Programming 1",
            units: 2,
            code: "CC1102",
            hours: 2,
            type: "LEC",
            room: "MOR201"
        },
        {
            day: "Thursday",
            time: "3:00–5:00 PM",
            faculty: "Ms. Rose Ann Intano",
            subject: "Web Systems and Technology",
            units: 2,
            code: "PLT101",
            hours: 2,
            type: "LEC",
            room: "MOR201"
        }
    ];

    // ELEMENTS
    const scheduleBody = document.getElementById("scheduleBody");
    const searchInput = document.getElementById("searchSchedule");
    const dayFilter = document.getElementById("dayFilter");
    const emptyMessage = document.getElementById("emptyMessage");
    const scheduleCount = document.getElementById("scheduleCount");

    const classModal = document.getElementById("classModal");
    const modalSubject = document.getElementById("modalSubject");
    const modalDetails = document.getElementById("modalDetails");

    const logoutModal = document.getElementById("logoutModal");

    // DISPLAY SCHEDULE
    function displaySchedule(data) {

        scheduleBody.innerHTML = "";

        if (data.length === 0) {
            emptyMessage.hidden = false;
            scheduleCount.textContent = "0 classes found";
            return;
        }

        emptyMessage.hidden = true;

        data.forEach(function (item) {

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${item.day}</td>
                <td>${item.time}</td>
                <td>${item.faculty}</td>
                <td class="subject-cell">${item.subject}</td>
                <td>${item.units}</td>
                <td>${item.code}</td>
                <td>${item.hours}</td>
                <td>
                    <span class="type-badge ${item.type === "LAB" ? "lab" : ""}">
                        ${item.type}
                    </span>
                </td>
                <td>${item.room}</td>
            `;

            row.addEventListener("click", function () {
                showClassDetails(item);
            });

            scheduleBody.appendChild(row);
        });

        scheduleCount.textContent =
            `Showing ${data.length} of ${scheduleData.length} classes`;
    }

    // SEARCH AND FILTER
    function filterSchedule() {

        const searchValue = searchInput.value.toLowerCase().trim();
        const selectedDay = dayFilter.value;

        const filteredData = scheduleData.filter(function (item) {

            const searchableText = `
                ${item.day}
                ${item.time}
                ${item.faculty}
                ${item.subject}
                ${item.code}
                ${item.room}
                ${item.type}
            `.toLowerCase();

            const matchesSearch = searchableText.includes(searchValue);

            const matchesDay =
                selectedDay === "all" ||
                item.day.includes(selectedDay);

            return matchesSearch && matchesDay;
        });

        displaySchedule(filteredData);
    }

    searchInput.addEventListener("input", filterSchedule);
    dayFilter.addEventListener("change", filterSchedule);

    // RESET FILTERS
    document.getElementById("resetFilters").addEventListener("click", function () {
        searchInput.value = "";
        dayFilter.value = "all";
        displaySchedule(scheduleData);
    });

    // SHOW CLASS DETAILS
    function showClassDetails(item) {

        modalSubject.textContent = item.subject;

        modalDetails.innerHTML = `
            <div class="detail-row">
                <span>Day</span>
                <strong>${item.day}</strong>
            </div>

            <div class="detail-row">
                <span>Time</span>
                <strong>${item.time}</strong>
            </div>

            <div class="detail-row">
                <span>Faculty</span>
                <strong>${item.faculty}</strong>
            </div>

            <div class="detail-row">
                <span>Subject Code</span>
                <strong>${item.code}</strong>
            </div>

            <div class="detail-row">
                <span>Units</span>
                <strong>${item.units}</strong>
            </div>

            <div class="detail-row">
                <span>Hours</span>
                <strong>${item.hours}</strong>
            </div>

            <div class="detail-row">
                <span>Class Type</span>
                <strong>${item.type}</strong>
            </div>

            <div class="detail-row">
                <span>Room</span>
                <strong>${item.room}</strong>
            </div>
        `;

        classModal.classList.add("show");
    }

    // CLOSE CLASS DETAILS
    function closeClassModal() {
        classModal.classList.remove("show");
    }

    document.getElementById("closeClassModal")
        .addEventListener("click", closeClassModal);

    document.getElementById("closeDetailsButton")
        .addEventListener("click", closeClassModal);

    classModal.addEventListener("click", function (event) {
        if (event.target === classModal) {
            closeClassModal();
        }
    });

    // PRINT SCHEDULE
    document.getElementById("printButton").addEventListener("click", function () {
        window.print();
    });

    // DOWNLOAD SCHEDULE AS CSV
    document.getElementById("downloadButton").addEventListener("click", function () {

        const searchValue = searchInput.value.toLowerCase().trim();
        const selectedDay = dayFilter.value;

        const filteredData = scheduleData.filter(function (item) {

            const searchableText = `
                ${item.day} ${item.time} ${item.faculty}
                ${item.subject} ${item.code} ${item.room} ${item.type}
            `.toLowerCase();

            return searchableText.includes(searchValue) &&
                (selectedDay === "all" || item.day.includes(selectedDay));
        });

        if (filteredData.length === 0) {
            alert("Walang schedule na mada-download.");
            return;
        }

        const headers = [
            "Day",
            "Time",
            "Faculty",
            "Subject",
            "Units",
            "Code",
            "Hours",
            "Type",
            "Room"
        ];

        function escapeCSV(value) {
            return `"${String(value).replace(/"/g, '""')}"`;
        }

        const rows = filteredData.map(function (item) {
            return [
                item.day,
                item.time,
                item.faculty,
                item.subject,
                item.units,
                item.code,
                item.hours,
                item.type,
                item.room
            ].map(escapeCSV).join(",");
        });

        const csvContent = [
            headers.map(escapeCSV).join(","),
            ...rows
        ].join("\n");

        const blob = new Blob(["\uFEFF" + csvContent], {
            type: "text/csv;charset=utf-8;"
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "OMSU_Class_Schedule.csv";

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url);
    });

    // NOTIFICATION POPUP
    const notificationButton =
        document.getElementById("notificationButton");

    const notificationPopup =
        document.getElementById("notificationPopup");

    notificationButton.addEventListener("click", function (event) {
        event.stopPropagation();
        notificationPopup.classList.toggle("show");
    });

    document.addEventListener("click", function (event) {
        if (
            !notificationPopup.contains(event.target) &&
            event.target !== notificationButton
        ) {
            notificationPopup.classList.remove("show");
        }
    });

    // LOGOUT CONFIRMATION
    document.getElementById("logoutButton").addEventListener("click", function (event) {
        event.preventDefault();
        logoutModal.classList.add("show");
    });

    document.getElementById("cancelLogout").addEventListener("click", function () {
        logoutModal.classList.remove("show");
    });

    document.getElementById("confirmLogout").addEventListener("click", function () {
        window.location.href = "landing.html";
    });

    logoutModal.addEventListener("click", function (event) {
        if (event.target === logoutModal) {
            logoutModal.classList.remove("show");
        }
    });

    // CLOSE MODALS WITH ESCAPE KEY
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            classModal.classList.remove("show");
            logoutModal.classList.remove("show");
            notificationPopup.classList.remove("show");
        }
    });

    // INITIAL DISPLAY
    displaySchedule(scheduleData);

});
