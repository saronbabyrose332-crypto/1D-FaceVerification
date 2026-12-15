
"use strict";

/* =========================================================
   OMSU ADMIN DASHBOARD
   Shared browser storage keys used by the portal pages.
========================================================= */

const STORAGE = {
    users: "portalUsers",
    requests: "portalRequests",
    messages: "portalMessages",
    logins: "loginHistory",
    attendance: "attendanceRecords",
    face: "faceLogs",
    access: "accessLogs",
    notifications: "adminNotifications",
    profile: "adminProfile",
    settings: "adminPortalSettings"
};

/*
  IMPORTANT:
  Mamburao course options are based on the course list provided.
  Add the exact San Jose and Sablayan course names to their arrays
  when you have the official lists.
*/
const CAMPUS_COURSES = {
    "Mamburao": ["BSBA FM", "BSBA OM", "BSIT", "BEED"],
    "San Jose": [],
    "Sablayan": []
};

const $ = id => document.getElementById(id);

function read(key, fallback = []) {
    try {
        const value = JSON.parse(localStorage.getItem(key));
        return value ?? fallback;
    } catch {
        return fallback;
    }
}

function save(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
}

function formatDate(value) {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? escapeHTML(value) : date.toLocaleDateString();
}

function formatTime(value) {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? escapeHTML(value) :
        date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function recordDate(record) {
    return record.date || record.timestamp || record.createdAt || record.datetime || "";
}

function recordTime(record) {
    return record.time || (record.timestamp || record.createdAt || record.datetime || "");
}

function getName(record) {
    return record.fullName || record.name || record.studentName || record.fromName || "Unknown User";
}

function getStudentId(record) {
    return record.studentId || record.accountId || record.userId || record.idNumber || "—";
}

function showToast(message, type = "success", title = "") {
    const container = $("toastContainer");
    const icons = {
        success: "fa-circle-check",
        error: "fa-circle-xmark",
        warning: "fa-triangle-exclamation",
        info: "fa-circle-info"
    };

    const heading = title || ({
        success: "Success",
        error: "Something went wrong",
        warning: "Please check",
        info: "Information"
    }[type] || "Notification");

    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <i class="fa-solid ${icons[type] || icons.info}"></i>
        <div><strong>${escapeHTML(heading)}</strong><p>${escapeHTML(message)}</p></div>
    `;

    container.appendChild(toast);
    setTimeout(() => toast.remove(), 4000);
}

function showModal(id) {
    $(id)?.classList.add("show");
}

function closeModal(id) {
    $(id)?.classList.remove("show");
}

document.querySelectorAll("[data-close]").forEach(button => {
    button.addEventListener("click", () => closeModal(button.dataset.close));
});

document.querySelectorAll(".modal").forEach(modal => {
    modal.addEventListener("click", event => {
        if (event.target === modal) modal.classList.remove("show");
    });
});

/* =========================================================
   SIDEBAR NAVIGATION
========================================================= */

function openPage(page) {
    document.querySelectorAll(".page-section").forEach(section => {
        section.classList.toggle("active", section.id === `page-${page}`);
    });

    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.toggle("active", link.dataset.page === page);
    });

    const activeLink = document.querySelector(`.nav-link[data-page="${page}"]`);
    $("pageTitle").textContent = activeLink
        ? activeLink.textContent.trim().replace(/\d+$/, "").trim()
        : page;

    $("sidebar").classList.remove("open");

    if (page === "messages") renderMessages();
    if (page === "approvals") renderApprovals();
    if (page === "accounts") renderAccounts();
    if (page === "students") renderStudents();
    if (page === "attendance") renderAttendance();
    if (page === "verification") renderVerification();
    if (page === "access") renderAccess();
    if (page === "notifications") renderNotifications();
}

document.querySelectorAll("[data-page]").forEach(element => {
    element.addEventListener("click", event => {
        event.preventDefault();
        openPage(element.dataset.page);
    });
});

$("menuButton").addEventListener("click", () => $("sidebar").classList.toggle("open"));

/* =========================================================
   CAMPUS AND COURSE DROPDOWNS
========================================================= */

function populateCourses(campus, selectElement, selectedCourse = "") {
    selectElement.innerHTML = "";

    const courses = CAMPUS_COURSES[campus] || [];

    const first = document.createElement("option");
    first.value = "";
    first.textContent = campus ? "Select Course" : "Select Campus First";
    selectElement.appendChild(first);

    if (!campus) {
        selectElement.disabled = true;
        return;
    }

    if (courses.length === 0) {
        const option = document.createElement("option");
        option.value = "";
        option.textContent = "Course list not yet configured";
        selectElement.appendChild(option);
        selectElement.disabled = true;
        return;
    }

    selectElement.disabled = false;

    courses.forEach(course => {
        const option = document.createElement("option");
        option.value = course;
        option.textContent = course;
        if (course === selectedCourse) option.selected = true;
        selectElement.appendChild(option);
    });
}

$("accountCampus").addEventListener("change", () => {
    populateCourses($("accountCampus").value, $("accountCourse"));
});

$("studentCampusFilter").addEventListener("change", () => {
    const campus = $("studentCampusFilter").value;
    const courseFilter = $("studentCourseFilter");
    populateCourses(campus, courseFilter);
    renderStudents();
});

/* =========================================================
   DASHBOARD SUMMARY
========================================================= */

function renderDashboard() {
    const users = read(STORAGE.users);
    const requests = read(STORAGE.requests);
    const attendance = read(STORAGE.attendance);
    const logins = read(STORAGE.logins);

    $("statAccounts").textContent = users.length;
    $("statPending").textContent = requests.filter(r => (r.status || "Pending") === "Pending").length;
    $("statStudents").textContent = users.filter(u => u.role === "Student" && u.status === "Approved").length;
    $("statAttendance").textContent = attendance.length;

    $("recentAttendance").innerHTML = attendance.slice(0, 6).map(record => `
        <tr>
            <td>${escapeHTML(getName(record))}</td>
            <td>${escapeHTML(getStudentId(record))}</td>
            <td>${escapeHTML(record.campus || "—")}</td>
            <td>${formatDate(recordDate(record))}</td>
            <td>${formatTime(recordTime(record))}</td>
            <td><span class="badge ${record.type === "IN" ? "badge-success" : "badge-warning"}">${escapeHTML(record.type || "—")}</span></td>
        </tr>
    `).join("") || emptyRow(6, "No attendance records available.");

    $("recentLogins").innerHTML = logins.slice(0, 6).map(record => `
        <tr>
            <td>${escapeHTML(getName(record))}</td>
            <td>${escapeHTML(record.role || "—")}</td>
            <td>${formatDate(recordDate(record))}</td>
            <td>${formatTime(recordTime(record))}</td>
            <td><span class="badge badge-success">${escapeHTML(record.status || "Logged In")}</span></td>
        </tr>
    `).join("") || emptyRow(5, "No login records available.");

    updateCounts();
}

function emptyRow(columns, message) {
    return `<tr><td colspan="${columns}" class="empty-row">${escapeHTML(message)}</td></tr>`;
}

/* =========================================================
   REGISTRATION APPROVALS
========================================================= */

function renderApprovals() {
    const requests = read(STORAGE.requests).filter(r => (r.status || "Pending") === "Pending");

    $("approvalsTable").innerHTML = requests.map((request, index) => `
        <tr>
            <td>${escapeHTML(getName(request))}</td>
            <td>${escapeHTML(getStudentId(request))}</td>
            <td>${escapeHTML(request.campus || "—")}</td>
            <td>${escapeHTML(request.course || "—")}</td>
            <td>${escapeHTML(request.section || "—")}</td>
            <td>${formatDate(recordDate(request))}</td>
            <td class="action-buttons">
                <button class="btn btn-success" data-approve="${index}">Approve</button>
                <button class="btn btn-danger" data-reject="${index}">Reject</button>
            </td>
        </tr>
    `).join("") || emptyRow(7, "No pending registration requests.");

    $("approvalsTable").querySelectorAll("[data-approve]").forEach(button => {
        button.addEventListener("click", () => updateRequest(Number(button.dataset.approve), "Approved"));
    });

    $("approvalsTable").querySelectorAll("[data-reject]").forEach(button => {
        button.addEventListener("click", () => updateRequest(Number(button.dataset.reject), "Rejected"));
    });
}

function updateRequest(index, status) {
    const requests = read(STORAGE.requests);
    const request = requests.filter(r => (r.status || "Pending") === "Pending")[index];
    if (!request) return;

    request.status = status;
    request.reviewedAt = new Date().toISOString();
    save(STORAGE.requests, requests);

    if (status === "Approved") {
        const users = read(STORAGE.users);
        const id = getStudentId(request);
        const existing = users.find(u => getStudentId(u) === id);

        if (existing) {
            existing.status = "Approved";
        } else {
            users.push({
                ...request,
                name: getName(request),
                studentId: id,
                role: "Student",
                status: "Approved"
            });
        }

        save(STORAGE.users, users);
    }

    addNotification(
        `Registration ${status}`,
        `${getName(request)}'s registration request was ${status.toLowerCase()}.`,
        status === "Approved" ? "success" : "warning"
    );

    renderAll();
    showToast(`Registration request ${status.toLowerCase()} successfully.`, "success");
}

/* =========================================================
   ACCOUNT MANAGEMENT
========================================================= */

function renderAccounts() {
    const users = read(STORAGE.users);
    const search = $("accountSearch").value.toLowerCase();
    const role = $("accountRoleFilter").value;

    const filtered = users.filter(user => {
        const name = getName(user).toLowerCase();
        const id = getStudentId(user).toLowerCase();
        return (name.includes(search) || id.includes(search)) &&
            (!role || user.role === role);
    });

    $("accountsTable").innerHTML = filtered.map(user => {
        const originalIndex = users.indexOf(user);
        return `
            <tr>
                <td>${escapeHTML(getName(user))}</td>
                <td>${escapeHTML(getStudentId(user))}</td>
                <td>${escapeHTML(user.role || "—")}</td>
                <td>${escapeHTML(user.campus || "—")}</td>
                <td><span class="badge ${user.status === "Approved" || user.status === "Active" ? "badge-success" : "badge-warning"}">${escapeHTML(user.status || "Active")}</span></td>
                <td class="action-buttons">
                    <button class="btn btn-outline" data-edit-account="${originalIndex}"><i class="fa-solid fa-pen"></i></button>
                    <button class="btn btn-warning" data-reset-password="${originalIndex}">Reset</button>
                    <button class="btn btn-danger" data-delete-account="${originalIndex}"><i class="fa-solid fa-trash"></i></button>
                </td>
            </tr>`;
    }).join("") || emptyRow(6, "No accounts found.");

    $("accountsTable").querySelectorAll("[data-edit-account]").forEach(button => {
        button.addEventListener("click", () => editAccount(Number(button.dataset.editAccount)));
    });

    $("accountsTable").querySelectorAll("[data-delete-account]").forEach(button => {
        button.addEventListener("click", () => deleteAccount(Number(button.dataset.deleteAccount)));
    });

    $("accountsTable").querySelectorAll("[data-reset-password]").forEach(button => {
        button.addEventListener("click", () => resetPassword(Number(button.dataset.resetPassword)));
    });
}

$("accountSearch").addEventListener("input", renderAccounts);
$("accountRoleFilter").addEventListener("change", renderAccounts);

$("addAccountButton").addEventListener("click", () => {
    $("accountForm").reset();
    $("editAccountId").value = "";
    $("accountModalTitle").textContent = "Add Account";
    populateCourses("", $("accountCourse"));
    showModal("accountModal");
});

function editAccount(index) {
    const user = read(STORAGE.users)[index];
    if (!user) return;

    $("editAccountId").value = index;
    $("accountModalTitle").textContent = "Edit Account";
    $("accountName").value = getName(user);
    $("accountId").value = getStudentId(user);
    $("accountRole").value = user.role || "Student";
    $("accountCampus").value = user.campus || "";
    populateCourses(user.campus || "", $("accountCourse"), user.course || "");
    $("accountYear").value = user.year || user.yearLevel || "";
    $("accountSection").value = user.section || "";
    $("accountSex").value = user.sex || user.gender || "";
    showModal("accountModal");
}

$("accountForm").addEventListener("submit", event => {
    event.preventDefault();

    const users = read(STORAGE.users);
    const index = $("editAccountId").value;

    const account = {
        name: $("accountName").value.trim(),
        fullName: $("accountName").value.trim(),
        studentId: $("accountId").value.trim(),
        accountId: $("accountId").value.trim(),
        role: $("accountRole").value,
        campus: $("accountCampus").value,
        course: $("accountCourse").value,
        year: $("accountYear").value,
        section: $("accountSection").value.trim(),
        sex: $("accountSex").value,
        status: "Approved"
    };

    if (!account.campus) {
        showToast("Please select a campus.", "warning");
        return;
    }

    if (!account.course) {
        showToast("Please select a valid course for the selected campus.", "warning");
        return;
    }

    if (index !== "") {
        const old = users[Number(index)];
        users[Number(index)] = { ...old, ...account };
    } else {
        const duplicate = users.some(user => getStudentId(user) === account.studentId);
        if (duplicate) {
            showToast("That account ID already exists.", "error");
            return;
        }
        users.push(account);
    }

    save(STORAGE.users, users);
    closeModal("accountModal");
    renderAll();
    showToast("Account saved successfully.", "success");
});

function deleteAccount(index) {
    const users = read(STORAGE.users);
    if (!users[index]) return;

    $("confirmMessage").textContent = `Delete the account of ${getName(users[index])}?`;
    showModal("confirmModal");

    $("confirmAction").onclick = () => {
        users.splice(index, 1);
        save(STORAGE.users, users);
        closeModal("confirmModal");
        renderAll();
        showToast("Account deleted successfully.", "success");
    };
}

function resetPassword(index) {
    const users = read(STORAGE.users);
    const user = users[index];
    if (!user) return;

    const temporaryPassword = prompt("Enter a temporary password for this account (minimum 8 characters):");
    if (temporaryPassword === null) return;

    if (temporaryPassword.length < 8) {
        showToast("Temporary password must be at least 8 characters.", "warning");
        return;
    }

    user.temporaryPassword = temporaryPassword;
    user.mustChangePassword = true;
    save(STORAGE.users, users);

    showToast("Temporary password saved. The login page must support temporary passwords.", "info");
}

/* =========================================================
   STUDENT RECORDS
========================================================= */

function renderStudents() {
    const users = read(STORAGE.users).filter(user => user.role === "Student");
    const search = $("studentSearch").value.toLowerCase();
    const campus = $("studentCampusFilter").value;
    const course = $("studentCourseFilter").value;
    const year = $("studentYearFilter").value;
    const section = $("studentSectionFilter").value;
    const sex = $("studentSexFilter").value;

    const filtered = users.filter(student => {
        const name = getName(student).toLowerCase();
        const id = getStudentId(student).toLowerCase();
        return (name.includes(search) || id.includes(search)) &&
            (!campus || student.campus === campus) &&
            (!course || student.course === course) &&
            (!year || (student.year || student.yearLevel) === year) &&
            (!section || student.section === section) &&
            (!sex || (student.sex || student.gender) === sex);
    });

    $("studentsTable").innerHTML = filtered.map(student => `
        <tr>
            <td>${escapeHTML(getStudentId(student))}</td>
            <td>${escapeHTML(getName(student))}</td>
            <td>${escapeHTML(student.campus || "—")}</td>
            <td>${escapeHTML(student.course || "—")}</td>
            <td>${escapeHTML(student.year || student.yearLevel || "—")}</td>
            <td>${escapeHTML(student.section || "—")}</td>
            <td>${escapeHTML(student.sex || student.gender || "—")}</td>
            <td><span class="badge badge-success">${escapeHTML(student.status || "Active")}</span></td>
        </tr>
    `).join("") || emptyRow(8, "No student records found.");
}

["studentSearch", "studentCourseFilter", "studentYearFilter", "studentSectionFilter", "studentSexFilter"].forEach(id => {
    $(id).addEventListener("input", renderStudents);
});

/* =========================================================
   ATTENDANCE
========================================================= */

function renderAttendance() {
    const records = read(STORAGE.attendance);
    const search = $("attendanceSearch").value.toLowerCase();
    const type = $("attendanceTypeFilter").value;
    const date = $("attendanceDateFilter").value;

    const filtered = records.filter(record => {
        const name = getName(record).toLowerCase();
        const id = getStudentId(record).toLowerCase();
        const recordDay = String(recordDate(record)).slice(0, 10);

        return (name.includes(search) || id.includes(search)) &&
            (!type || record.type === type) &&
            (!date || recordDay === date);
    });

    $("attendanceTable").innerHTML = filtered.map(record => `
        <tr>
            <td>${escapeHTML(getName(record))}</td>
            <td>${escapeHTML(getStudentId(record))}</td>
            <td>${escapeHTML(record.campus || "—")}</td>
            <td>${formatDate(recordDate(record))}</td>
            <td>${formatTime(recordTime(record))}</td>
            <td><span class="badge ${record.type === "IN" ? "badge-success" : "badge-warning"}">${escapeHTML(record.type || "—")}</span></td>
            <td>${escapeHTML(record.location || record.gate || "—")}</td>
        </tr>
    `).join("") || emptyRow(7, "No attendance records found.");
}

["attendanceSearch", "attendanceTypeFilter", "attendanceDateFilter"].forEach(id => {
    $(id).addEventListener("input", renderAttendance);
});

function downloadCSV(filename, rows) {
    if (!rows.length) {
        showToast("There are no records to export.", "warning");
        return;
    }

    const columns = [...new Set(rows.flatMap(row => Object.keys(row)))];
    const csv = [
        columns.join(","),
        ...rows.map(row => columns.map(column =>
            `"${String(row[column] ?? "").replace(/"/g, '""')}"`
        ).join(","))
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);

    showToast("CSV file exported successfully.", "success");
}

$("exportAttendance").addEventListener("click", () => {
    downloadCSV("OMSU-Attendance-Records.csv", read(STORAGE.attendance));
});

/* =========================================================
   FACE VERIFICATION
========================================================= */

function renderVerification() {
    const records = read(STORAGE.face);

    $("verificationTable").innerHTML = records.map(record => `
        <tr>
            <td>${escapeHTML(getName(record))}</td>
            <td>${escapeHTML(getStudentId(record))}</td>
            <td>${formatDate(recordDate(record))}</td>
            <td>${formatTime(recordTime(record))}</td>
            <td>${escapeHTML(record.gate || record.location || "—")}</td>
            <td><span class="badge ${String(record.result || record.status).toLowerCase().includes("success") ? "badge-success" : "badge-danger"}">${escapeHTML(record.result || record.status || "—")}</span></td>
        </tr>
    `).join("") || emptyRow(6, "No face verification records available.");
}

/* =========================================================
   CAMPUS ACCESS LOGS
========================================================= */

function renderAccess() {
    const records = read(STORAGE.access);

    $("accessTable").innerHTML = records.map(record => `
        <tr>
            <td>${escapeHTML(getName(record))}</td>
            <td>${escapeHTML(getStudentId(record))}</td>
            <td>${escapeHTML(record.campus || "—")}</td>
            <td>${escapeHTML(record.gate || "—")}</td>
            <td>${escapeHTML(record.activity || record.type || "—")}</td>
            <td>${formatDate(recordDate(record))} ${formatTime(recordTime(record))}</td>
            <td>${escapeHTML(record.location || "—")}</td>
        </tr>
    `).join("") || emptyRow(7, "No campus access logs available.");
}

/* =========================================================
   INBOX AND REPLIES
========================================================= */

let activeMessageId = null;

function renderMessages() {
    const messages = read(STORAGE.messages);
    const role = $("messageRoleFilter").value;
    const status = $("messageStatusFilter").value;

    const filtered = messages.filter(message =>
        (!role || message.fromRole === role) &&
        (!status || (message.status || "Pending") === status)
    );

    $("messagesTable").innerHTML = filtered.map(message => `
        <tr>
            <td>${escapeHTML(message.fromName || "Unknown")}</td>
            <td>${escapeHTML(message.fromRole || "—")}</td>
            <td>${escapeHTML(message.subject || "No subject")}</td>
            <td>${formatDate(recordDate(message))}</td>
            <td><span class="badge ${(message.status || "Pending") === "Replied" ? "badge-success" : "badge-warning"}">${escapeHTML(message.status || "Pending")}</span></td>
            <td><button class="btn btn-primary" data-open-message="${escapeHTML(message.id)}">Open</button></td>
        </tr>
    `).join("") || emptyRow(6, "No messages found.");

    $("messagesTable").querySelectorAll("[data-open-message]").forEach(button => {
        button.addEventListener("click", () => openConversation(button.dataset.openMessage));
    });
}

$("messageRoleFilter").addEventListener("change", renderMessages);
$("messageStatusFilter").addEventListener("change", renderMessages);

function openConversation(id) {
    const messages = read(STORAGE.messages);
    const message = messages.find(item => String(item.id) === String(id));
    if (!message) return;

    activeMessageId = message.id;
    message.read = true;
    save(STORAGE.messages, messages);

    $("conversationTitle").textContent = message.subject || "Message";
    $("conversationSender").textContent = `${message.fromName || "Unknown"} · ${message.fromRole || "User"}`;

    const replies = Array.isArray(message.replies) ? message.replies : [];
    $("conversationBody").innerHTML = `
        <div class="message-bubble">
            <small>${escapeHTML(message.fromName || "User")} · ${formatDate(recordDate(message))}</small>
            <p>${escapeHTML(message.text || message.message || "")}</p>
        </div>
        ${replies.map(reply => `
            <div class="message-bubble admin-reply">
                <small>${escapeHTML(reply.from || "Administrator")} · ${formatDate(reply.date)}</small>
                <p>${escapeHTML(reply.text || "")}</p>
            </div>
        `).join("")}
    `;

    $("conversationPanel").hidden = false;
    renderMessages();
    updateCounts();
}

$("closeConversation").addEventListener("click", () => {
    $("conversationPanel").hidden = true;
    activeMessageId = null;
});

$("replyForm").addEventListener("submit", event => {
    event.preventDefault();

    const text = $("replyText").value.trim();
    if (!text || activeMessageId === null) return;

    const messages = read(STORAGE.messages);
    const message = messages.find(item => String(item.id) === String(activeMessageId));
    if (!message) return;

    message.replies = Array.isArray(message.replies) ? message.replies : [];
    message.replies.push({
        from: "Administrator",
        text,
        date: new Date().toISOString()
    });

    message.status = "Replied";
    save(STORAGE.messages, messages);

    const notificationKey = {
        "Parent/Guardian": "parentNotifications",
        "Instructor": "instructorNotifications",
        "Student": "studentNotifications"
    }[message.fromRole];

    if (notificationKey) {
        const notifications = read(notificationKey);
        notifications.unshift({
            id: Date.now(),
            title: "New Reply from Administrator",
            message: text,
            date: new Date().toISOString(),
            read: false
        });
        save(notificationKey, notifications);
    }

    $("replyText").value = "";
    openConversation(activeMessageId);
    showToast("Your reply has been sent.", "success");
});

/* =========================================================
   ADMIN NOTIFICATIONS
========================================================= */

function addNotification(title, message, type = "info") {
    const notifications = read(STORAGE.notifications);
    notifications.unshift({
        id: Date.now(),
        title,
        message,
        type,
        date: new Date().toISOString(),
        read: false
    });
    save(STORAGE.notifications, notifications);
}

function renderNotifications() {
    const notifications = read(STORAGE.notifications);
    const icons = {
        success: "fa-circle-check",
        warning: "fa-triangle-exclamation",
        error: "fa-circle-xmark",
        info: "fa-circle-info"
    };

    $("notificationList").innerHTML = notifications.map(notification => `
        <div class="notification-item ${notification.type || "info"} ${notification.read ? "" : "unread"}">
            <i class="fa-solid ${icons[notification.type] || icons.info}"></i>
            <div>
                <h3>${escapeHTML(notification.title || "Notification")}</h3>
                <p>${escapeHTML(notification.message || "")}</p>
                <small>${formatDate(recordDate(notification))} ${formatTime(recordDate(notification))}</small>
            </div>
        </div>
    `).join("") || `<div class="panel"><p class="empty-row">No notifications available.</p></div>`;
}

$("markAllRead").addEventListener("click", () => {
    const notifications = read(STORAGE.notifications).map(item => ({ ...item, read: true }));
    save(STORAGE.notifications, notifications);
    renderNotifications();
    updateCounts();
    showToast("All notifications marked as read.", "success");
});

function updateCounts() {
    const messages = read(STORAGE.messages);
    const pending = messages.filter(message => (message.status || "Pending") === "Pending").length;
    const unread = read(STORAGE.notifications).filter(item => !item.read).length;

    $("messageCount").textContent = pending;
    $("notificationCount").textContent = unread;
}

/* =========================================================
   REPORTS
========================================================= */

let currentReport = [];

function generateReport() {
    const records = read(STORAGE.attendance);
    const start = $("reportStart").value;
    const end = $("reportEnd").value;

    currentReport = records.filter(record => {
        const date = String(recordDate(record)).slice(0, 10);
        return (!start || date >= start) && (!end || date <= end);
    });

    $("reportTotal").textContent = currentReport.length;
    $("reportIn").textContent = currentReport.filter(r => r.type === "IN").length;
    $("reportOut").textContent = currentReport.filter(r => r.type === "OUT").length;

    $("reportTable").innerHTML = currentReport.map(record => `
        <tr>
            <td>${escapeHTML(getName(record))}</td>
            <td>${escapeHTML(getStudentId(record))}</td>
            <td>${formatDate(recordDate(record))}</td>
            <td>${formatTime(recordTime(record))}</td>
            <td>${escapeHTML(record.type || "—")}</td>
        </tr>
    `).join("") || emptyRow(5, "No report records found.");
}

$("generateReport").addEventListener("click", generateReport);
$("exportReport").addEventListener("click", () => {
    downloadCSV("OMSU-Attendance-Report.csv", currentReport);
});

/* =========================================================
   ADMIN PROFILE AND SETTINGS
========================================================= */

function loadProfile() {
    const profile = read(STORAGE.profile, {});
    $("adminName").value = profile.name || "Administrator";
    $("adminEmail").value = profile.email || "";
    $("adminPhone").value = profile.phone || "";
    $("topAdminName").textContent = profile.name || "Administrator";
}

$("profileForm").addEventListener("submit", event => {
    event.preventDefault();

    const profile = {
        name: $("adminName").value.trim(),
        email: $("adminEmail").value.trim(),
        phone: $("adminPhone").value.trim()
    };

    save(STORAGE.profile, profile);
    $("topAdminName").textContent = profile.name;
    showToast("Administrator profile updated successfully.", "success");
});

function loadSettings() {
    const settings = read(STORAGE.settings, {});
    $("portalName").value = settings.portalName || "OMSU Student Safety & Access Control";
    $("defaultCampus").value = settings.defaultCampus || "Mamburao";
}

$("settingsForm").addEventListener("submit", event => {
    event.preventDefault();

    save(STORAGE.settings, {
        portalName: $("portalName").value.trim(),
        defaultCampus: $("defaultCampus").value
    });

    showToast("Portal settings saved successfully.", "success");
});

$("passwordForm").addEventListener("submit", event => {
    event.preventDefault();

    const current = $("currentPassword").value;
    const next = $("newPassword").value;
    const confirm = $("confirmPassword").value;

    const stored = localStorage.getItem("adminPassword") || "Admin@123";

    if (current !== stored) {
        showToast("Your current password is incorrect.", "error");
        return;
    }

    if (next.length < 8) {
        showToast("New password must contain at least 8 characters.", "warning");
        return;
    }

    if (next !== confirm) {
        showToast("New password and confirmation do not match.", "error");
        return;
    }

    localStorage.setItem("adminPassword", next);
    $("passwordForm").reset();
    showToast("Administrator password updated successfully.", "success");
});

/* =========================================================
   LOGOUT
========================================================= */

$("logoutButton").addEventListener("click", event => {
    event.preventDefault();
    showModal("logoutModal");
});

$("confirmLogout").addEventListener("click", () => {
    window.location.href = "login.html";
});

/* =========================================================
   REFRESH AND INITIALIZATION
========================================================= */

function renderAll() {
    renderDashboard();
    renderApprovals();
    renderAccounts();
    renderStudents();
    renderAttendance();
    renderVerification();
    renderAccess();
    renderMessages();
    renderNotifications();
    generateReport();
    updateCounts();
}

function refreshAll() {
    renderAll();
}

window.addEventListener("storage", event => {
    if (!event.key || Object.values(STORAGE).includes(event.key)) {
        refreshAll();
    }
});

loadProfile();
loadSettings();
renderAll();
