
document.addEventListener("DOMContentLoaded", () => {

    const STORAGE_KEY = "omsuAttendanceHistory_v1";

    const tableBody = document.getElementById("attendanceTableBody");
    const searchInput = document.getElementById("searchInput");
    const statusFilter = document.getElementById("statusFilter");

    const exportButton = document.getElementById("exportButton");
    const resetFilterButton = document.getElementById("resetFilterButton");

    const totalRecords = document.getElementById("totalRecords");
    const presentCount = document.getElementById("presentCount");
    const lateCount = document.getElementById("lateCount");
    const absentCount = document.getElementById("absentCount");

    const recordCount = document.getElementById("recordCount");
    const emptyMessage = document.getElementById("emptyMessage");

    const modal = document.getElementById("recordModal");
    const recordDetails = document.getElementById("recordDetails");

    const closeModalButton = document.getElementById("closeModalButton");
    const modalCloseButton = document.getElementById("modalCloseButton");

    const toast = document.getElementById("toast");

    // =====================================
    // SAMPLE ATTENDANCE DATA
    // =====================================

    const sampleRecords = [
        {
            id: "ATT-001",
            date: "2025-06-19",
            subject: "Computer Programming 1",
            instructor: "Ms. Honey Lei Ragon",
            scheduledStart: "8:00 AM",
            timeIn: "7:35 AM",
            timeOut: "4:55 PM",
            status: "Present"
        },
        {
            id: "ATT-002",
            date: "2025-06-19",
            subject: "Web Systems and Technology",
            instructor: "Ms. Rose Ann Manzano",
            scheduledStart: "8:00 AM",
            timeIn: "8:17 AM",
            timeOut: "4:55 PM",
            status: "Late"
        },
        {
            id: "ATT-003",
            date: "2025-06-14",
            subject: "Introduction to Computing",
            instructor: "Mr. Clarence Amoyan",
            scheduledStart: "8:00 AM",
            timeIn: "7:22 AM",
            timeOut: "4:55 PM",
            status: "Present"
        },
        {
            id: "ATT-004",
            date: "2025-06-12",
            subject: "Computer Programming 1",
            instructor: "Ms. Honey Lei Ragon",
            scheduledStart: "8:00 AM",
            timeIn: "No scan recorded",
            timeOut: "4:55 PM",
            status: "Absent"
        }
    ];

    // =====================================
    // LOAD AND SAVE RECORDS
    // =====================================

    function getRecords() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);

            if (saved === null) {
                localStorage.setItem(
                    STORAGE_KEY,
                    JSON.stringify(sampleRecords)
                );

                return [...sampleRecords];
            }

            const parsed = JSON.parse(saved);

            return Array.isArray(parsed) ? parsed : [];
        } catch (error) {
            console.error("Unable to load attendance:", error);
            return [];
        }
    }

    function saveRecords(records) {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(records)
        );
    }

    let records = getRecords();

    // =====================================
    // FORMAT DATE
    // =====================================

    function formatDate(dateString) {
        if (!dateString) return "--";

        const date = new Date(dateString + "T00:00:00");

        if (Number.isNaN(date.getTime())) return dateString;

        return date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric"
        });
    }

    // =====================================
    // SHOW TOAST
    // =====================================

    let toastTimer;

    function showToast(message) {
        toast.textContent = message;
        toast.classList.add("show");

        clearTimeout(toastTimer);

        toastTimer = setTimeout(() => {
            toast.classList.remove("show");
        }, 2500);
    }

    // =====================================
    // UPDATE SUMMARY
    // =====================================

    function updateSummary() {
        totalRecords.textContent = records.length;

        presentCount.textContent =
            records.filter(r => r.status === "Present").length;

        lateCount.textContent =
            records.filter(r => r.status === "Late").length;

        absentCount.textContent =
            records.filter(r => r.status === "Absent").length;
    }

    // =====================================
    // FILTER RECORDS
    // =====================================

    function getFilteredRecords() {

        const search = searchInput.value.toLowerCase().trim();
        const selectedStatus = statusFilter.value;

        return records.filter(record => {

            const matchesSearch =
                (record.subject || "").toLowerCase().includes(search) ||
                (record.instructor || "").toLowerCase().includes(search);

            const matchesStatus =
                selectedStatus === "all" ||
                record.status === selectedStatus;

            return matchesSearch && matchesStatus;

        });
    }

    // =====================================
    // RENDER TABLE
    // =====================================

    function renderTable() {

        const filteredRecords = getFilteredRecords();

        tableBody.innerHTML = "";

        filteredRecords.forEach(record => {

            const row = document.createElement("tr");

            const values = [
                formatDate(record.date),
                record.subject || "--",
                record.instructor || "--",
                record.scheduledStart || "--",
                record.timeIn || "--",
                record.timeOut || "--"
            ];

            values.forEach((value, index) => {

                const cell = document.createElement("td");

                cell.textContent = value;

                if (index === 1) {
                    cell.className = "subject";
                }

                row.appendChild(cell);

            });

            const statusCell = document.createElement("td");

            const statusBadge = document.createElement("span");

            statusBadge.className =
                "status " + record.status;

            statusBadge.textContent = record.status || "Unknown";

            statusCell.appendChild(statusBadge);
            row.appendChild(statusCell);

            const actionCell = document.createElement("td");

            const viewButton = document.createElement("button");

            viewButton.className = "view-button";
            viewButton.textContent = "View";

            viewButton.addEventListener("click", () => {
                openRecord(record.id);
            });

            actionCell.appendChild(viewButton);
            row.appendChild(actionCell);

            tableBody.appendChild(row);

        });

        emptyMessage.hidden = filteredRecords.length !== 0;

        recordCount.textContent =
            `Showing ${filteredRecords.length} of ${records.length} records`;

        updateSummary();
    }

    // =====================================
    // VIEW RECORD DETAILS
    // =====================================

    function openRecord(id) {

        const record = records.find(item => item.id === id);

        if (!record) {
            showToast("Attendance record not found.");
            return;
        }

        const details = [
            ["Record ID", record.id],
            ["Date", formatDate(record.date)],
            ["Subject", record.subject],
            ["Instructor", record.instructor],
            ["Scheduled Start", record.scheduledStart],
            ["Time In", record.timeIn],
            ["Time Out", record.timeOut],
            ["Status", record.status]
        ];

        recordDetails.innerHTML = "";

        details.forEach(([label, value]) => {

            const row = document.createElement("div");
            row.className = "detail-row";

            const name = document.createElement("span");
            name.textContent = label;

            const content = document.createElement("strong");
            content.textContent = value || "--";

            row.appendChild(name);
            row.appendChild(content);

            recordDetails.appendChild(row);

        });

        modal.classList.add("show");
    }

    // =====================================
    // CLOSE MODAL
    // =====================================

    function closeModal() {
        modal.classList.remove("show");
    }

    closeModalButton.addEventListener("click", closeModal);
    modalCloseButton.addEventListener("click", closeModal);

    modal.addEventListener("click", event => {
        if (event.target === modal) {
            closeModal();
        }
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeModal();
        }
    });

    // =====================================
    // EXPORT CSV
    // =====================================

    function exportCSV() {

        const filteredRecords = getFilteredRecords();

        if (filteredRecords.length === 0) {
            showToast("There are no records to export.");
            return;
        }

        const headers = [
            "Record ID",
            "Date",
            "Subject",
            "Instructor",
            "Scheduled Start",
            "Time In",
            "Time Out",
            "Status"
        ];

        function escapeCSV(value) {
            const text = String(value ?? "");

            return '"' + text.replace(/"/g, '""') + '"';
        }

        const rows = filteredRecords.map(record => [
            record.id,
            record.date,
            record.subject,
            record.instructor,
            record.scheduledStart,
            record.timeIn,
            record.timeOut,
            record.status
        ]);

        const csvContent = [
            headers,
            ...rows
        ].map(row => row.map(escapeCSV).join(",")).join("\r\n");

        const blob = new Blob(
            ["\uFEFF" + csvContent],
            { type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;
        link.download = "OMSU_Attendance_History.csv";

        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(url);

        showToast("Attendance history exported successfully.");
    }

    exportButton.addEventListener("click", exportCSV);

    // =====================================
    // SEARCH AND FILTER
    // =====================================

    searchInput.addEventListener("input", renderTable);
    statusFilter.addEventListener("change", renderTable);

    resetFilterButton.addEventListener("click", () => {

        searchInput.value = "";
        statusFilter.value = "all";

        renderTable();

        showToast("Filters have been reset.");

    });

    // =====================================
    // LOGOUT
    // =====================================

    document.getElementById("logoutButton").addEventListener("click", event => {

        const confirmed = confirm("Are you sure you want to log out?");

        if (!confirmed) {
            event.preventDefault();
        }

    });

    // =====================================
    // NAVIGATION FOR UNBUILT PAGES
    // =====================================

    document.querySelectorAll(".sidebar nav a").forEach(link => {

        link.addEventListener("click", event => {

            const destination = link.getAttribute("href");

            if (
                destination === "campus.html" ||
                destination === "schedule.html" ||
                destination === "activity.html" ||
                destination === "notifications.html" ||
                destination === "messages.html"
            ) {
                // These pages must exist in your project.
                // If they do not exist yet, show a message instead.
                const knownPages = [
                    "campus.html",
                    "schedule.html",
                    "activity.html",
                    "notifications.html",
                    "messages.html"
                ];

                const pageExists = false;

                if (!pageExists && knownPages.includes(destination)) {
                    event.preventDefault();
                    showToast("This page is not connected yet.");
                }
            }

        });

    });

    // =====================================
    // INITIAL DISPLAY
    // =====================================

    renderTable();

});
