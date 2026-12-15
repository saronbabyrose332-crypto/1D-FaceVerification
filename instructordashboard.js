
"use strict";

/*
 * OMSU INSTRUCTOR DASHBOARD
 *
 * Reads student records from these possible localStorage keys:
 * students
 * registeredStudents
 * studentRecords
 *
 * Reads attendance records from:
 * attendanceRecords
 * attendance
 * studentAttendance
 *
 * IMPORTANT:
 * This is browser localStorage integration.
 * For shared Admin and Instructor records, use the same database/API.
 */

const $ = id => document.getElementById(id);

const DATA_KEYS = {
    students: [
        "students",
        "registeredStudents",
        "studentRecords",
        "omsuStudents"
    ],

    attendance: [
        "attendanceRecords",
        "attendance",
        "studentAttendance",
        "omsuAttendance"
    ],

    instructor: "instructorProfile",
    notifications: "instructorNotifications",
    session: "activeInstructorQRSession"
};

const COURSE_OPTIONS = {
    Mamburao: ["BSIT", "BSBA-FM", "BSBA-OM", "BEED"],
    "San Jose": ["BSIT", "BSBA-FM", "BSBA-OM", "BEED"],
    Sablayan: ["BSIT", "BSBA-FM", "BSBA-OM", "BEED"]
};

const PAGE_TITLES = {
    dashboard: "Dashboard",
    qrattendance: "QR Attendance",
    attendance: "Attendance Records",
    students: "My Students",
    sections: "Sections & Classes",
    reports: "Attendance Reports",
    notifications: "Notifications",
    profile: "My Profile",
    settings: "Settings"
};

let activeGender = "All";
let activeSession = null;
let sessionTimer = null;
let currentReport = [];


/* =====================================================
   BASIC HELPERS
===================================================== */

function safeJSON(value, fallback = []) {
    try {
        const parsed = JSON.parse(value);
        return parsed ?? fallback;
    } catch {
        return fallback;
    }
}

function readFirstArray(keys) {
    for (const key of keys) {
        const value = safeJSON(localStorage.getItem(key), null);

        if (Array.isArray(value)) {
            return value;
        }
    }

    return [];
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    }[character]));
}

function emptyRow(columns, message) {
    return `
        <tr>
            <td colspan="${columns}" class="empty-cell">
                ${escapeHTML(message)}
            </td>
        </tr>
    `;
}

function toast(message, type = "success") {
    const node = document.createElement("div");

    node.className = `toast ${type}`;
    node.textContent = message;

    $("toastContainer").appendChild(node);

    setTimeout(() => {
        node.remove();
    }, 3500);
}

function unique(values) {
    return [...new Set(
        values
            .map(value => String(value || "").trim())
            .filter(Boolean)
    )].sort((a, b) =>
        a.localeCompare(b, undefined, {
            numeric: true,
            sensitivity: "base"
        })
    );
}

function localDateKey(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


/* =====================================================
   STUDENT DATA
===================================================== */

function normalizeSex(value) {
    const sex = String(value || "").toLowerCase();

    if (sex === "f" || sex.startsWith("female")) {
        return "Female";
    }

    if (sex === "m" || sex.startsWith("male")) {
        return "Male";
    }

    return "";
}

function normalizeStudent(student = {}) {
    return {
        name: String(
            student.name ||
            student.fullName ||
            student.studentName ||
            student.full_name ||
            ""
        ).trim(),

        id: String(
            student.id ||
            student.studentId ||
            student.studentID ||
            student.student_id ||
            ""
        ).trim(),

        campus: String(
            student.campus ||
            student.schoolCampus ||
            ""
        ).trim(),

        course: String(
            student.course ||
            student.program ||
            ""
        ).trim(),

        year: String(
            student.year ||
            student.yearLevel ||
            student.year_level ||
            ""
        ).trim(),

        section: String(
            student.section ||
            student.sectionName ||
            ""
        ).trim(),

        sex: normalizeSex(student.sex || student.gender)
    };
}

function readStudents() {
    return readFirstArray(DATA_KEYS.students)
        .map(normalizeStudent)
        .filter(student => student.name || student.id);
}


/* =====================================================
   ATTENDANCE DATA
===================================================== */

function normalizeDate(value) {
    if (!value) {
        return "";
    }

    const date = new Date(value);

    if (!Number.isNaN(date.getTime())) {
        return localDateKey(date);
    }

    return String(value).slice(0, 10);
}

function normalizeStatus(value) {
    const status = String(value || "").toLowerCase();

    if (status.includes("late")) {
        return "Late";
    }

    if (status.includes("absent")) {
        return "Absent";
    }

    if (status.includes("present") || status.includes("on time")) {
        return "Present";
    }

    return value ? String(value) : "Present";
}

function normalizeAttendance(record = {}) {
    return {
        name: String(
            record.name ||
            record.fullName ||
            record.studentName ||
            ""
        ).trim(),

        id: String(
            record.id ||
            record.studentId ||
            record.studentID ||
            ""
        ).trim(),

        campus: String(record.campus || "").trim(),
        course: String(record.course || "").trim(),

        year: String(
            record.year ||
            record.yearLevel ||
            ""
        ).trim(),

        section: String(record.section || "").trim(),

        sex: normalizeSex(record.sex || record.gender),

        date: normalizeDate(
            record.date ||
            record.attendanceDate ||
            record.timestamp ||
            record.createdAt
        ),

        time: String(
            record.time ||
            record.timeIn ||
            record.timestampTime ||
            ""
        ).trim(),

        status: normalizeStatus(
            record.status ||
            record.attendanceStatus
        ),

        event: String(
            record.event ||
            record.type ||
            "IN"
        ).toUpperCase()
    };
}

function readAttendance() {
    return readFirstArray(DATA_KEYS.attendance)
        .map(normalizeAttendance)
        .filter(record => record.id || record.name || record.date);
}


/* =====================================================
   FILTERS
===================================================== */

function setOptions(select, values, placeholder) {
    if (!select) {
        return;
    }

    const previousValue = select.value;

    select.innerHTML = `
        <option value="">${escapeHTML(placeholder)}</option>
        ${values.map(value => `
            <option value="${escapeHTML(value)}">
                ${escapeHTML(value)}
            </option>
        `).join("")}
    `;

    if (values.includes(previousValue)) {
        select.value = previousValue;
    }
}

function getFilters(prefix) {
    const ids = {
        campus: `${prefix}Campus`,
        course: `${prefix}Course`,
        year: `${prefix}Year`,
        section: prefix === "section"
            ? "sectionFilter"
            : `${prefix}Section`,
        sex: `${prefix}Sex`,
        status: `${prefix}Status`
    };

    const filters = {};

    Object.entries(ids).forEach(([key, id]) => {
        if ($(id)) {
            filters[key] = $(id).value;
        }
    });

    return filters;
}

function matchesFilters(record, filters) {
    return Object.entries(filters).every(([key, value]) => {
        return !value || String(record[key] || "") === value;
    });
}

function populateDependentFilters(prefix) {
    const students = readStudents();

    const campus = $(`${prefix}Campus`)?.value || "";
    const courseSelect = $(`${prefix}Course`);

    const sectionId = prefix === "section"
        ? "sectionFilter"
        : `${prefix}Section`;

    const sectionSelect = $(sectionId);

    const courseValues = unique(
        students
            .filter(student => !campus || student.campus === campus)
            .map(student => student.course)
    );

    if (courseSelect) {
        const courses = courseValues.length
            ? courseValues
            : campus
                ? (COURSE_OPTIONS[campus] || [])
                : unique(Object.values(COURSE_OPTIONS).flat());

        setOptions(courseSelect, courses, "All Courses");
    }

    const course = courseSelect?.value || "";
    const year = $(`${prefix}Year`)?.value || "";

    const sections = unique(
        students
            .filter(student =>
                (!campus || student.campus === campus) &&
                (!course || student.course === course) &&
                (!year || student.year === year)
            )
            .map(student => student.section)
    );

    if (sectionSelect) {
        setOptions(sectionSelect, sections, "All Sections");
    }
}

function initFilters() {
    ["attendance", "student", "section", "report"].forEach(prefix => {

        populateDependentFilters(prefix);

        ["Campus", "Course", "Year"].forEach(part => {
            const element = $(`${prefix}${part}`);

            if (element) {
                element.addEventListener("change", () => {
                    populateDependentFilters(prefix);
                    renderAll();
                });
            }
        });

        const sectionId = prefix === "section"
            ? "sectionFilter"
            : `${prefix}Section`;

        if ($(sectionId)) {
            $(sectionId).addEventListener("change", renderAll);
        }
    });

    [
        "attendanceSearch",
        "attendanceDate",
        "attendanceSex",
        "attendanceStatus",
        "studentSearch",
        "studentSex",
        "sectionSearch"
    ].forEach(id => {
        if ($(id)) {
            $(id).addEventListener(
                id.includes("Search") ? "input" : "change",
                renderAll
            );
        }
    });

    document.querySelectorAll(".gender-tab").forEach(button => {
        button.addEventListener("click", () => {
            activeGender = button.dataset.gender || "All";

            document.querySelectorAll(".gender-tab").forEach(tab => {
                tab.classList.toggle("active", tab === button);
            });

            renderAttendance();
        });
    });
}


/* =====================================================
   SECTIONS AND CLASS COUNTS
===================================================== */

function getSectionGroups(students) {
    const groups = new Map();

    students.forEach(student => {
        const key = [
            student.campus,
            student.course,
            student.year,
            student.section
        ].join("|");

        if (!groups.has(key)) {
            groups.set(key, {
                campus: student.campus,
                course: student.course,
                year: student.year,
                section: student.section,
                total: 0,
                female: 0,
                male: 0
            });
        }

        const group = groups.get(key);

        group.total++;

        if (student.sex === "Female") {
            group.female++;
        }

        if (student.sex === "Male") {
            group.male++;
        }
    });

    return [...groups.values()].sort((a, b) => {
        return [
            a.campus,
            a.course,
            a.year,
            a.section
        ].join(" ").localeCompare([
            b.campus,
            b.course,
            b.year,
            b.section
        ].join(" "));
    });
}

function renderSections() {
    const students = readStudents();
    const filters = getFilters("section");

    const search = (
        $("sectionSearch")?.value || ""
    ).toLowerCase().trim();

    const groups = getSectionGroups(
        students.filter(student => matchesFilters(student, filters))
    ).filter(group => {
        return [
            group.campus,
            group.course,
            group.year,
            group.section
        ].join(" ").toLowerCase().includes(search);
    });

    $("sectionsTable").innerHTML = groups.map(group => `
        <tr>
            <td>${escapeHTML(group.campus)}</td>
            <td>${escapeHTML(group.course)}</td>
            <td>${escapeHTML(group.year)}</td>
            <td>${escapeHTML(group.section)}</td>
            <td>${group.total}</td>
            <td>${group.female}</td>
            <td>${group.male}</td>
        </tr>
    `).join("") || emptyRow(
        7,
        students.length
            ? "No matching sections found."
            : "No student records found. Connect your student data source."
    );

    $("dashboardSections").innerHTML = getSectionGroups(students)
        .slice(0, 8)
        .map(group => `
            <tr>
                <td>${escapeHTML(group.campus)}</td>
                <td>${escapeHTML(group.course)}</td>
                <td>${escapeHTML(group.year)}</td>
                <td>${escapeHTML(group.section)}</td>
                <td>${group.total}</td>
                <td>${group.female}</td>
                <td>${group.male}</td>
            </tr>
        `).join("") || emptyRow(7, "No class records available.");
}


/* =====================================================
   MY STUDENTS
===================================================== */

function renderStudents() {
    const filters = getFilters("student");

    const search = (
        $("studentSearch")?.value || ""
    ).toLowerCase().trim();

    const students = readStudents()
        .filter(student =>
            matchesFilters(student, filters) &&
            `${student.name} ${student.id}`
                .toLowerCase()
                .includes(search)
        )
        .sort((a, b) => a.name.localeCompare(b.name));

    $("studentsTable").innerHTML = students.map((student, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${escapeHTML(student.name)}</td>
            <td>${escapeHTML(student.id)}</td>
            <td>${escapeHTML(student.campus)}</td>
            <td>${escapeHTML(student.course)}</td>
            <td>${escapeHTML(student.year)}</td>
            <td>${escapeHTML(student.section)}</td>
            <td>${escapeHTML(student.sex)}</td>
        </tr>
    `).join("") || emptyRow(
        8,
        "No matching student records found."
    );
}


/* =====================================================
   ATTENDANCE RECORDS
===================================================== */

function statusBadge(status) {
    const value = String(status || "Present");

    const className = value.toLowerCase().includes("late")
        ? "late"
        : value.toLowerCase().includes("absent")
            ? "absent"
            : "";

    return `
        <span class="status-badge ${className}">
            ${escapeHTML(value)}
        </span>
    `;
}

function attendanceRow(record, index, compact = false) {
    const columns = compact
        ? `
            <td>${escapeHTML(record.name)}</td>
            <td>${escapeHTML(record.id)}</td>
            <td>${escapeHTML(record.section)}</td>
            <td>${escapeHTML(record.sex)}</td>
            <td>${escapeHTML(record.time || "—")}</td>
            <td>${statusBadge(record.status)}</td>
        `
        : `
            <td>${index}</td>
            <td>${escapeHTML(record.name)}</td>
            <td>${escapeHTML(record.id)}</td>
            <td>${escapeHTML(record.campus)}</td>
            <td>${escapeHTML(record.course)}</td>
            <td>${escapeHTML(record.year)}</td>
            <td>${escapeHTML(record.section)}</td>
            <td>${escapeHTML(record.sex)}</td>
            <td>${escapeHTML(record.date)}</td>
            <td>${escapeHTML(record.time || "—")}</td>
            <td>${statusBadge(record.status)}</td>
        `;

    return `<tr>${columns}</tr>`;
}

function renderAttendance() {
    const filters = getFilters("attendance");

    const search = (
        $("attendanceSearch")?.value || ""
    ).toLowerCase().trim();

    const date = $("attendanceDate")?.value || "";

    const records = readAttendance()
        .filter(record =>
            matchesFilters(record, filters) &&
            (!date || record.date === date) &&
            (activeGender === "All" || record.sex === activeGender) &&
            `${record.name} ${record.id}`
                .toLowerCase()
                .includes(search)
        )
        .sort((a, b) => {
            return `${b.date} ${b.time}`.localeCompare(
                `${a.date} ${a.time}`
            );
        });

    $("attendanceTable").innerHTML = records
        .map((record, index) => attendanceRow(record, index + 1))
        .join("") || emptyRow(
            11,
            "No matching attendance records found."
        );
}


/* =====================================================
   DASHBOARD
===================================================== */

function renderDashboard() {
    const students = readStudents();
    const records = readAttendance();
    const today = localDateKey();

    const todays = records.filter(record => record.date === today);

    $("totalStudents").textContent = students.length;

    $("presentCount").textContent = todays.filter(
        record => record.status === "Present"
    ).length;

    $("lateCount").textContent = todays.filter(
        record => record.status === "Late"
    ).length;

    $("absentCount").textContent = todays.filter(
        record => record.status === "Absent"
    ).length;

    $("femalePresent").textContent = todays.filter(
        record =>
            record.status === "Present" &&
            record.sex === "Female"
    ).length;

    $("malePresent").textContent = todays.filter(
        record =>
            record.status === "Present" &&
            record.sex === "Male"
    ).length;

    $("dashboardAttendance").innerHTML = todays
        .slice()
        .sort((a, b) => b.time.localeCompare(a.time))
        .slice(0, 8)
        .map(record => attendanceRow(record, 0, true))
        .join("") || emptyRow(
            6,
            "No attendance records for today."
        );

    renderSections();
}


/* =====================================================
   ATTENDANCE REPORTS
===================================================== */

function periodMatches(dateString, period, selectedDate) {
    if (!dateString) {
        return false;
    }

    const date = new Date(`${dateString}T00:00:00`);
    const base = new Date(`${selectedDate}T00:00:00`);

    if (
        Number.isNaN(date.getTime()) ||
        Number.isNaN(base.getTime())
    ) {
        return false;
    }

    if (period === "monthly") {
        return (
            date.getFullYear() === base.getFullYear() &&
            date.getMonth() === base.getMonth()
        );
    }

    if (period === "weekly") {
        const start = new Date(base);

        start.setDate(base.getDate() - base.getDay());

        const end = new Date(start);
        end.setDate(start.getDate() + 7);

        return date >= start && date < end;
    }

    return dateString === selectedDate;
}

function generateReport() {
    const selectedDate = $("reportDate").value || localDateKey();
    const period = $("reportPeriod").value;
    const filters = getFilters("report");

    currentReport = readAttendance().filter(record =>
        periodMatches(record.date, period, selectedDate) &&
        matchesFilters(record, filters)
    );

    const count = status => {
        return currentReport.filter(
            record => record.status === status
        ).length;
    };

    $("reportTotal").textContent = currentReport.length;
    $("reportPresent").textContent = count("Present");
    $("reportLate").textContent = count("Late");
    $("reportAbsent").textContent = count("Absent");

    $("reportFemale").textContent = currentReport.filter(
        record =>
            record.status === "Present" &&
            record.sex === "Female"
    ).length;

    $("reportMale").textContent = currentReport.filter(
        record =>
            record.status === "Present" &&
            record.sex === "Male"
    ).length;

    $("reportTable").innerHTML = currentReport.map(record => `
        <tr>
            <td>${escapeHTML(record.name)}</td>
            <td>${escapeHTML(record.id)}</td>
            <td>${escapeHTML(record.section)}</td>
            <td>${escapeHTML(record.sex)}</td>
            <td>${escapeHTML(record.date)}</td>
            <td>${escapeHTML(record.time)}</td>
            <td>${statusBadge(record.status)}</td>
        </tr>
    `).join("") || emptyRow(
        7,
        "No records found for this report period."
    );
}


/* =====================================================
   CSV EXPORT
===================================================== */

function csvEscape(value) {
    return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

function downloadCSV(filename, rows) {
    if (!rows.length) {
        toast("There are no records to export.", "error");
        return;
    }

    const csv = rows
        .map(row => row.map(csvEscape).join(","))
        .join("\r\n");

    const blob = new Blob(
        ["\uFEFF" + csv],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
}

function exportAttendance() {
    const headers = [
        "Student Name",
        "Student ID",
        "Campus",
        "Course",
        "Year",
        "Section",
        "Sex",
        "Date",
        "Time In",
        "Status"
    ];

    const rows = readAttendance().map(record => [
        record.name,
        record.id,
        record.campus,
        record.course,
        record.year,
        record.section,
        record.sex,
        record.date,
        record.time,
        record.status
    ]);

    downloadCSV("omsu-attendance-records.csv", [
        headers,
        ...rows
    ]);
}

function exportReport() {
    const headers = [
        "Student Name",
        "Student ID",
        "Campus",
        "Course",
        "Year",
        "Section",
        "Sex",
        "Date",
        "Time In",
        "Status"
    ];

    const rows = currentReport.map(record => [
        record.name,
        record.id,
        record.campus,
        record.course,
        record.year,
        record.section,
        record.sex,
        record.date,
        record.time,
        record.status
    ]);

    downloadCSV("omsu-attendance-report.csv", [
        headers,
        ...rows
    ]);
}


/* =====================================================
   RENDER ALL
===================================================== */

function renderAll() {
    renderDashboard();
    renderStudents();
    renderAttendance();
    renderSections();
}


/* =====================================================
   PAGE NAVIGATION
===================================================== */

function showPage(id) {
    if (!PAGE_TITLES[id] || !$(id)) {
        return;
    }

    document.querySelectorAll(".page").forEach(page => {
        page.classList.toggle("active", page.id === id);
    });

    document.querySelectorAll(".nav-link[data-page]").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === id
        );
    });

    $("pageHeading").textContent = PAGE_TITLES[id];

    history.replaceState(null, "", "#" + id);

    closeMenu();

    if (id === "reports") {
        generateReport();
    }
}

function closeMenu() {
    $("sidebar").classList.remove("open");
    $("overlay").classList.remove("show");
}

function initNavigation() {
    document.querySelectorAll("[data-page]").forEach(element => {
        element.addEventListener("click", () => {
            showPage(element.dataset.page);
        });
    });

    document.querySelectorAll("[data-go]").forEach(element => {
        element.addEventListener("click", () => {
            showPage(element.dataset.go);
        });
    });

    $("menuToggle").addEventListener("click", () => {
        $("sidebar").classList.add("open");
        $("overlay").classList.add("show");
    });

    $("closeSidebar").addEventListener("click", closeMenu);
    $("overlay").addEventListener("click", closeMenu);
}


/* =====================================================
   PROFILE
===================================================== */

function loadInstructorProfile() {
    const profile = safeJSON(
        localStorage.getItem(DATA_KEYS.instructor),
        {}
    );

    const name = profile.name || profile.fullName || "Instructor";

    $("welcomeName").textContent = name;
    $("topInstructorName").textContent = name;
    $("topAvatar").textContent = name.charAt(0).toUpperCase();

    $("instructorName").value =
        profile.name || profile.fullName || "";

    $("instructorEmail").value = profile.email || "";
    $("instructorPhone").value = profile.phone || "";

    if (profile.campus) {
        $("instructorCampus").value = profile.campus;
    }
}

function saveProfile(event) {
    event.preventDefault();

    const profile = {
        name: $("instructorName").value.trim(),
        email: $("instructorEmail").value.trim(),
        phone: $("instructorPhone").value.trim(),
        campus: $("instructorCampus").value
    };

    localStorage.setItem(
        DATA_KEYS.instructor,
        JSON.stringify(profile)
    );

    loadInstructorProfile();

    toast("Profile saved in this browser.");
}


/* =====================================================
   PASSWORD SETTINGS
===================================================== */

function updatePassword(event) {
    event.preventDefault();

    const current = $("currentPassword").value;
    const next = $("newPassword").value;
    const confirm = $("confirmPassword").value;

    if (next.length < 8) {
        return toast(
            "New password must be at least 8 characters.",
            "error"
        );
    }

    if (next !== confirm) {
        return toast(
            "New password and confirmation do not match.",
            "error"
        );
    }

    if (current === next) {
        return toast(
            "Choose a password different from your current password.",
            "error"
        );
    }

    toast(
        "Form validated. Connect your authentication backend to securely change the password.",
        "error"
    );

    $("passwordForm").reset();
}


/* =====================================================
   NOTIFICATIONS
===================================================== */

function loadNotifications() {
    const items = safeJSON(
        localStorage.getItem(DATA_KEYS.notifications),
        []
    );

    const unread = items.filter(item => !item.read).length;

    ["notificationCount", "topNotificationCount"].forEach(id => {
        const element = $(id);

        element.textContent = unread;
        element.hidden = unread === 0;
    });

    $("notificationList").innerHTML = items.map((item, index) => `
        <div class="notification-item ${item.read ? "" : "unread"}">

            <div>
                <strong>${escapeHTML(item.title || "Notification")}</strong>

                <p>${escapeHTML(item.message || "")}</p>

                <small>${escapeHTML(item.date || "")}</small>
            </div>

            ${item.read ? "" : `
                <button class="read-button" data-read="${index}">
                    Mark read
                </button>
            `}
        </div>
    `).join("") || `
        <div class="empty-cell">
            No notifications available.
        </div>
    `;

    document.querySelectorAll("[data-read]").forEach(button => {
        button.addEventListener("click", () => {
            const list = safeJSON(
                localStorage.getItem(DATA_KEYS.notifications),
                []
            );

            const index = Number(button.dataset.read);

            if (list[index]) {
                list[index].read = true;
            }

            localStorage.setItem(
                DATA_KEYS.notifications,
                JSON.stringify(list)
            );

            loadNotifications();
        });
    });
}

function markAllRead() {
    const list = safeJSON(
        localStorage.getItem(DATA_KEYS.notifications),
        []
    );

    list.forEach(item => {
        item.read = true;
    });

    localStorage.setItem(
        DATA_KEYS.notifications,
        JSON.stringify(list)
    );

    loadNotifications();

    toast("All notifications marked as read.");
}


/* =====================================================
   QR ATTENDANCE
===================================================== */

function makeSessionId() {
    return "OMSU-" +
        Date.now().toString(36).toUpperCase() +
        "-" +
        Math.random().toString(36).slice(2, 7).toUpperCase();
}

function startSession(event) {
    event.preventDefault();

    if (!window.QRCode) {
        return toast(
            "QR library did not load. Check your internet connection.",
            "error"
        );
    }

    const campus = $("sessionCampus").value;
    const course = $("sessionCourse").value;
    const year = $("sessionYear").value;
    const section = $("sessionSection").value;
    const subject = $("sessionSubject").value.trim();
    const startTime = $("sessionStartTime").value;

    if (
        !campus ||
        !course ||
        !year ||
        !section ||
        !subject ||
        !startTime
    ) {
        return toast(
            "Please complete all class session fields.",
            "error"
        );
    }

    if (activeSession && activeSession.active) {
        return toast(
            "End the current session before creating another.",
            "error"
        );
    }

    const duration = Number($("sessionDuration").value);

    activeSession = {
        id: makeSessionId(),
        campus,
        course,
        year,
        section,
        subject,
        startTime,
        grace: Number($("graceMinutes").value || 0),
        duration,
        createdAt: new Date().toISOString(),
        expiresAt: duration
            ? Date.now() + duration * 60000
            : null,
        active: true
    };

    localStorage.setItem(
        DATA_KEYS.session,
        JSON.stringify(activeSession)
    );

    $("qrDisplay").innerHTML = "";

    const payload = JSON.stringify({
        type: "OMSU_CLASS_ATTENDANCE",
        sessionId: activeSession.id,
        campus,
        course,
        year,
        section,
        subject
    });

    new QRCode($("qrDisplay"), {
        text: payload,
        width: 210,
        height: 210,
        colorDark: "#102d52",
        colorLight: "#ffffff",
        correctLevel: QRCode.CorrectLevel.H
    });

    $("detailSubject").textContent = subject;

    $("detailSection").textContent =
        `${course} · ${year} · ${section} · ${campus}`;

    $("detailStart").textContent =
        new Date().toLocaleString();

    $("detailSessionId").textContent = activeSession.id;

    $("sessionStatus").classList.add("active");

    $("sessionStatus").innerHTML =
        '<span class="status-dot"></span> Session Active';

    $("endSessionButton").disabled = false;
    $("downloadQR").disabled = false;
    $("generateQRButton").disabled = true;

    toast("Class QR session generated.");

    updateSessionTimer();
}

function updateSessionTimer() {
    clearInterval(sessionTimer);

    const tick = () => {
        if (!activeSession || !activeSession.active) {
            $("sessionRemaining").textContent = "—";
            return;
        }

        if (!activeSession.expiresAt) {
            $("sessionRemaining").textContent = "Manual closing";
            return;
        }

        const milliseconds =
            activeSession.expiresAt - Date.now();

        if (milliseconds <= 0) {
            endSession(true);
            return;
        }

        const total = Math.floor(milliseconds / 1000);
        const minutes = Math.floor(total / 60);
        const seconds = total % 60;

        $("sessionRemaining").textContent =
            `${minutes}:${String(seconds).padStart(2, "0")}`;
    };

    tick();

    sessionTimer = setInterval(tick, 1000);
}

function endSession(auto = false) {
    if (!activeSession || !activeSession.active) {
        return;
    }

    activeSession.active = false;
    activeSession.endedAt = new Date().toISOString();

    localStorage.setItem(
        DATA_KEYS.session,
        JSON.stringify(activeSession)
    );

    clearInterval(sessionTimer);

    $("sessionStatus").classList.remove("active");

    $("sessionStatus").innerHTML =
        '<span class="status-dot"></span> Session Ended';

    $("sessionRemaining").textContent = "Ended";

    $("endSessionButton").disabled = true;
    $("generateQRButton").disabled = false;

    toast(
        auto
            ? "Attendance session expired."
            : "Attendance session ended."
    );
}

function downloadQR() {
    const canvas = $("qrDisplay").querySelector("canvas");
    const image = $("qrDisplay").querySelector("img");

    const url = canvas
        ? canvas.toDataURL("image/png")
        : image?.src;

    if (!url) {
        return toast(
            "Generate a QR code first.",
            "error"
        );
    }

    const link = document.createElement("a");

    link.href = url;
    link.download = "omsu-class-qr.png";

    link.click();
}

function updateSessionOptions() {
    const campus = $("sessionCampus").value;

    const students = readStudents().filter(student =>
        !campus || student.campus === campus
    );

    const courses = unique(
        students.map(student => student.course)
    );

    setOptions(
        $("sessionCourse"),
        courses.length
            ? courses
            : (COURSE_OPTIONS[campus] || []),
        "Select Course"
    );

    updateSessionSections();
}

function updateSessionSections() {
    const campus = $("sessionCampus").value;
    const course = $("sessionCourse").value;
    const year = $("sessionYear").value;

    const sections = unique(
        readStudents()
            .filter(student =>
                (!campus || student.campus === campus) &&
                (!course || student.course === course) &&
                (!year || student.year === year)
            )
            .map(student => student.section)
    );

    setOptions(
        $("sessionSection"),
        sections,
        "Select Section"
    );
}

function initSessionForm() {
    $("sessionCampus").addEventListener(
        "change",
        updateSessionOptions
    );

    $("sessionCourse").addEventListener(
        "change",
        updateSessionSections
    );

    $("sessionYear").addEventListener(
        "change",
        updateSessionSections
    );

    $("sessionForm").addEventListener(
        "submit",
        startSession
    );

    $("endSessionButton").addEventListener(
        "click",
        () => endSession(false)
    );

    $("downloadQR").addEventListener(
        "click",
        downloadQR
    );

    const saved = safeJSON(
        localStorage.getItem(DATA_KEYS.session),
        null
    );

    if (
        saved &&
        saved.active &&
        (!saved.expiresAt || saved.expiresAt > Date.now())
    ) {
        activeSession = saved;

        $("detailSubject").textContent = saved.subject;

        $("detailSection").textContent =
            `${saved.course} · ${saved.year} · ${saved.section} · ${saved.campus}`;

        $("detailStart").textContent =
            new Date(saved.createdAt).toLocaleString();

        $("detailSessionId").textContent = saved.id;

        $("qrDisplay").innerHTML = "";

        if (window.QRCode) {
            new QRCode($("qrDisplay"), {
                text: JSON.stringify({
                    type: "OMSU_CLASS_ATTENDANCE",
                    sessionId: saved.id,
                    campus: saved.campus,
                    course: saved.course,
                    year: saved.year,
                    section: saved.section,
                    subject: saved.subject
                }),
                width: 210,
                height: 210
            });
        }

        $("sessionStatus").classList.add("active");

        $("sessionStatus").innerHTML =
            '<span class="status-dot"></span> Session Active';

        $("endSessionButton").disabled = false;
        $("downloadQR").disabled = false;
        $("generateQRButton").disabled = true;

        updateSessionTimer();

    } else if (saved?.active) {
        activeSession = saved;
        endSession(true);
    }
}


/* =====================================================
   LOGOUT
===================================================== */

function logout() {
    $("logoutModal").classList.add("show");
    $("logoutModal").setAttribute("aria-hidden", "false");
}

function closeModal(id) {
    $(id)?.classList.remove("show");
    $(id)?.setAttribute("aria-hidden", "true");
}

function confirmLogout() {
    sessionStorage.removeItem("instructorSession");
    localStorage.removeItem("activeInstructorQRSession");

    window.location.href = "login.html";
}


/* =====================================================
   DATE
===================================================== */

function initClock() {
    const update = () => {
        $("todayDate").textContent =
            new Date().toLocaleDateString(undefined, {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric"
            });
    };

    update();

    setInterval(update, 60000);
}


/* =====================================================
   INITIALIZATION
===================================================== */

function init() {
    initNavigation();
    initFilters();
    initSessionForm();
    initClock();

    loadInstructorProfile();

    renderAll();
    generateReport();
    loadNotifications();

    $("profileForm").addEventListener(
        "submit",
        saveProfile
    );

    $("passwordForm").addEventListener(
        "submit",
        updatePassword
    );

    $("exportAttendance").addEventListener(
        "click",
        exportAttendance
    );

    $("generateReport").addEventListener(
        "click",
        generateReport
    );

    $("exportReport").addEventListener(
        "click",
        exportReport
    );

    $("reportDate").value = localDateKey();

    $("reportDate").addEventListener(
        "change",
        generateReport
    );

    $("reportPeriod").addEventListener(
        "change",
        generateReport
    );

    $("markAllRead").addEventListener(
        "click",
        markAllRead
    );

    $("logoutBtn").addEventListener(
        "click",
        logout
    );

    $("confirmLogout").addEventListener(
        "click",
        confirmLogout
    );

    document.querySelectorAll("[data-close]").forEach(button => {
        button.addEventListener("click", () => {
            closeModal(button.dataset.close);
        });
    });

    $("logoutModal").addEventListener("click", event => {
        if (event.target.id === "logoutModal") {
            closeModal("logoutModal");
        }
    });

    const hash = location.hash.replace("#", "");

    if (PAGE_TITLES[hash]) {
        showPage(hash);
    }

    window.addEventListener("storage", event => {
        if (
            [
                ...DATA_KEYS.students,
                ...DATA_KEYS.attendance,
                DATA_KEYS.notifications
            ].includes(event.key)
        ) {
            renderAll();
            loadNotifications();
            generateReport();
        }
    });
}

document.addEventListener("DOMContentLoaded", init);
