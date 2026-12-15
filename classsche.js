// =====================================
// STUDENT SELECTOR
// =====================================

const studentSelect = document.getElementById("studentSelect");
const studentTitle = document.getElementById("studentTitle");

studentSelect.addEventListener("change", function () {
    const selectedStudent = studentSelect.value;

    studentTitle.textContent = selectedStudent + "'s Class Schedule";

    // Sample prototype behavior:
    // The selected student name updates the page heading.
});


// =====================================
// SEARCH SCHEDULE
// =====================================

const searchSchedule = document.getElementById("searchSchedule");
const scheduleBody = document.getElementById("scheduleBody");
const resultCount = document.getElementById("resultCount");

function filterSchedule() {
    const searchValue = searchSchedule.value.toLowerCase().trim();

    const rows = scheduleBody.querySelectorAll("tr");
    let visibleCount = 0;

    rows.forEach(function (row) {
        const rowText = row.textContent.toLowerCase();

        if (rowText.includes(searchValue)) {
            row.style.display = "";
            visibleCount++;
        } else {
            row.style.display = "none";
        }
    });

    resultCount.textContent = "Showing " + visibleCount + " class schedules";
}

searchSchedule.addEventListener("input", filterSchedule);


// =====================================
// RESET SEARCH
// =====================================

const resetSearch = document.getElementById("resetSearch");

resetSearch.addEventListener("click", function () {
    searchSchedule.value = "";

    const rows = scheduleBody.querySelectorAll("tr");

    rows.forEach(function (row) {
        row.style.display = "";
    });

    resultCount.textContent = "Showing " + rows.length + " class schedules";
});


// =====================================
// NOTIFICATIONS BUTTON
// =====================================

const notificationBtn = document.getElementById("notificationBtn");

notificationBtn.addEventListener("click", function () {
    window.location.href = "notifications.html";
});


// =====================================
// LOGOUT MODAL
// =====================================

const logoutBtn = document.getElementById("logoutBtn");
const logoutModal = document.getElementById("logoutModal");

const cancelLogout = document.getElementById("cancelLogout");
const confirmLogout = document.getElementById("confirmLogout");

logoutBtn.addEventListener("click", function () {
    logoutModal.classList.add("show");
});

cancelLogout.addEventListener("click", function () {
    logoutModal.classList.remove("show");
});

confirmLogout.addEventListener("click", function () {
    window.location.href = "parent-login.html";
});


// =====================================
// CLOSE MODAL WHEN CLICKING OUTSIDE
// =====================================

logoutModal.addEventListener("click", function (event) {
    if (event.target === logoutModal) {
        logoutModal.classList.remove("show");
    }
});


// =====================================
// ESCAPE KEY
// =====================================

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        logoutModal.classList.remove("show");
    }
});