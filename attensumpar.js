
/* =========================================
   OMSU PARENT PORTAL - ATTENDANCE SUMMARY JS
   ========================================= */

document.addEventListener("DOMContentLoaded", function () {

    const studentSelect = document.getElementById("studentSelect");
    const dateFilter = document.getElementById("dateFilter");
    const statusFilter = document.getElementById("statusFilter");
    const clearFilters = document.getElementById("clearFilters");
    const exportBtn = document.getElementById("exportBtn");

    const attendanceTableBody = document.getElementById("attendanceTableBody");
    const emptyState = document.getElementById("emptyState");
    const recordCount = document.getElementById("recordCount");

    const presentCount = document.getElementById("presentCount");
    const lateCount = document.getElementById("lateCount");
    const absentCount = document.getElementById("absentCount");
    const attendanceRate = document.getElementById("attendanceRate");

    const campusStudentName = document.getElementById("campusStudentName");
    const campusStatus = document.getElementById("campusStatus");

    const logoutBtn = document.getElementById("logoutBtn");
    const logoutModal = document.getElementById("logoutModal");
    const cancelLogout = document.getElementById("cancelLogout");
    const confirmLogout = document.getElementById("confirmLogout");
    const bellBtn = document.getElementById("bellBtn");

    // SAMPLE ATTENDANCE DATA
    // Prototype only. Replace with real database records later.

    const attendanceData = {

        student1: {
            name: "Juan Elena Santos",
            campus: "Inside Campus",

            records: [
                {
                    date: "2026-12-14",
                    timeIn: "07:32 AM",
                    timeOut: "04:15 PM",
                    campus: "Inside Campus",
                    status: "Present"
                },
                {
                    date: "2026-12-13",
                    timeIn: "07:48 AM",
                    timeOut: "04:10 PM",
                    campus: "Outside Campus",
                    status: "Late"
                },
                {
                    date: "2026-12-12",
                    timeIn: "07:25 AM",
                    timeOut: "04:20 PM",
                    campus: "Outside Campus",
                    status: "Present"
                },
                {
                    date: "2026-12-11",
                    timeIn: "--",
                    timeOut: "--",
                    campus: "Outside Campus",
                    status: "Absent"
                },
                {
                    date: "2026-12-10",
                    timeIn: "07:40 AM",
                    timeOut: "04:05 PM",
                    campus: "Outside Campus",
                    status: "Late"
                },
                {
                    date: "2026-12-09",
                    timeIn: "07:20 AM",
                    timeOut: "04:00 PM",
                    campus: "Outside Campus",
                    status: "Present"
                }
            ]
        },

        student2: {
            name: "Maria Elena Santos",
            campus: "Outside Campus",

            records: [
                {
                    date: "2026-12-14",
                    timeIn: "07:15 AM",
                    timeOut: "04:00 PM",
                    campus: "Outside Campus",
                    status: "Present"
                },
                {
                    date: "2026-12-13",
                    timeIn: "08:05 AM",
                    timeOut: "04:10 PM",
                    campus: "Outside Campus",
                    status: "Late"
                },
                {
                    date: "2026-12-12",
                    timeIn: "--",
                    timeOut: "--",
                    campus: "Outside Campus",
                    status: "Absent"
                },
                {
                    date: "2026-12-11",
                    timeIn: "07:28 AM",
                    timeOut: "04:15 PM",
                    campus: "Outside Campus",
                    status: "Present"
                },
                {
                    date: "2026-12-10",
                    timeIn: "07:35 AM",
                    timeOut: "04:05 PM",
                    campus: "Outside Campus",
                    status: "Present"
                }
            ]
        }

    };

    // GET CURRENT STUDENT
    function getCurrentStudent() {
        return attendanceData[studentSelect.value];
    }

    // UPDATE SUMMARY CARDS
    function updateSummary() {

        const student = getCurrentStudent();
        const records = student.records;

        const present = records.filter(
            record => record.status === "Present"
        ).length;

        const late = records.filter(
            record => record.status === "Late"
        ).length;

        const absent = records.filter(
            record => record.status === "Absent"
        ).length;

        const total = records.length;

        const rate = total > 0
            ? Math.round(((present + late) / total) * 100)
            : 0;

        presentCount.textContent = present;
        lateCount.textContent = late;
        absentCount.textContent = absent;
        attendanceRate.textContent = rate + "%";

        campusStudentName.textContent = student.name;

        campusStatus.innerHTML =
            '<span class="status-dot"></span>' + student.campus;

        if (student.campus === "Outside Campus") {
            campusStatus.classList.add("outside");
        } else {
            campusStatus.classList.remove("outside");
        }

    }

    // FILTER ATTENDANCE RECORDS
    function getFilteredRecords() {

        const student = getCurrentStudent();

        let records = student.records;

        const selectedDate = dateFilter.value;
        const selectedStatus = statusFilter.value;

        if (selectedDate !== "") {

            records = records.filter(
                record => record.date === selectedDate
            );

        }

        if (selectedStatus !== "all") {

            records = records.filter(
                record => record.status === selectedStatus
            );

        }

        return records;

    }

    // FORMAT DATE
    function formatDate(dateString) {

        const date = new Date(dateString + "T00:00:00");

        return date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric"
        });

    }

    // GET STATUS CLASS
    function getStatusClass(status) {

        if (status === "Present") {
            return "present";
        }

        if (status === "Late") {
            return "late";
        }

        return "absent";

    }

    // RENDER TABLE
    function renderAttendanceTable() {

        const student = getCurrentStudent();
        const records = getFilteredRecords();

        attendanceTableBody.innerHTML = "";

        if (records.length === 0) {

            emptyState.classList.add("show");

            recordCount.textContent = "Showing 0 records";

            return;

        }

        emptyState.classList.remove("show");

        records.forEach(function (record) {

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${formatDate(record.date)}</td>

                <td>${student.name}</td>

                <td>${record.timeIn}</td>

                <td>${record.timeOut}</td>

                <td>${record.campus}</td>

                <td>
                    <span class="status-badge ${getStatusClass(record.status)}">
                        ${record.status}
                    </span>
                </td>
            `;

            attendanceTableBody.appendChild(row);

        });

        recordCount.textContent =
            "Showing " + records.length + " records";

    }

    // REFRESH PAGE DATA
    function refreshAttendance() {

        updateSummary();
        renderAttendanceTable();

    }

    // STUDENT SELECTION
    studentSelect.addEventListener("change", function () {

        refreshAttendance();

    });

    // DATE FILTER
    dateFilter.addEventListener("change", function () {

        renderAttendanceTable();

    });

    // STATUS FILTER
    statusFilter.addEventListener("change", function () {

        renderAttendanceTable();

    });

    // CLEAR FILTERS
    clearFilters.addEventListener("click", function () {

        dateFilter.value = "";
        statusFilter.value = "all";

        renderAttendanceTable();

    });

    // EXPORT CSV
    exportBtn.addEventListener("click", function () {

        const student = getCurrentStudent();
        const records = getFilteredRecords();

        if (records.length === 0) {

            alert("No attendance records available to export.");

            return;

        }

        const csvHeader = [
            "Date",
            "Student",
            "Time In",
            "Time Out",
            "Campus Status",
            "Attendance Status"
        ];

        const csvRows = records.map(function (record) {

            return [
                record.date,
                student.name,
                record.timeIn,
                record.timeOut,
                record.campus,
                record.status
            ];

        });

        const csvContent = [csvHeader, ...csvRows]
            .map(row =>
                row.map(value =>
                    '"' + String(value).replace(/"/g, '""') + '"'
                ).join(",")
            )
            .join("\n");

        const blob = new Blob(
            ["\uFEFF" + csvContent],
            { type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;
        link.download = "OMSU_Attendance_Summary.csv";

        document.body.appendChild(link);

        link.click();

        document.body.removeChild(link);

        URL.revokeObjectURL(url);

    });

    // NOTIFICATION BELL
    bellBtn.addEventListener("click", function () {

        window.location.href = "notifications.html";

    });

    // LOGOUT MODAL
    logoutBtn.addEventListener("click", function () {

        logoutModal.classList.add("show");

    });

    cancelLogout.addEventListener("click", function () {

        logoutModal.classList.remove("show");

    });

    confirmLogout.addEventListener("click", function () {

        window.location.href = "index.html";

    });

    logoutModal.addEventListener("click", function (event) {

        if (event.target === logoutModal) {

            logoutModal.classList.remove("show");

        }

    });

    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape") {

            logoutModal.classList.remove("show");

        }

    });

    // INITIAL LOAD
    refreshAttendance();

});
