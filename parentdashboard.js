
document.addEventListener("DOMContentLoaded", () => {

    // ELEMENTS
    const pageSections = document.querySelectorAll(".page-section");
    const menuLinks = document.querySelectorAll(".menu-link[data-page]");
    const pageTitle = document.getElementById("pageTitle");
    const sidebar = document.getElementById("sidebar");
    const mobileMenuBtn = document.getElementById("mobileMenuBtn");

    const notificationList = document.getElementById("notificationList");
    const sentMessages = document.getElementById("sentMessages");
    const messageForm = document.getElementById("messageForm");

    const toast = document.getElementById("toast");

    // LOCAL STORAGE HELPERS
    function getStorage(key, fallback = []) {
        try {
            const saved = localStorage.getItem(key);
            return saved ? JSON.parse(saved) : fallback;
        } catch {
            return fallback;
        }
    }

    function saveStorage(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    }

    // PAGE NAVIGATION
    const pageNames = {
        dashboard: "Dashboard",
        attendance: "Attendance Records",
        schedule: "Class Schedule",
        verification: "Face Verification",
        notifications: "Notifications",
        messages: "Messages",
        profile: "My Profile",
        settings: "Settings"
    };

    function showPage(pageId) {
        const target = document.getElementById(pageId);

        if (!target) return;

        pageSections.forEach(section => {
            section.classList.remove("active");
        });

        target.classList.add("active");

        menuLinks.forEach(link => {
            link.classList.toggle(
                "active",
                link.dataset.page === pageId
            );
        });

        pageTitle.textContent = pageNames[pageId] || "Dashboard";

        sidebar.classList.remove("open");

        if (pageId === "notifications") {
            renderNotifications();
        }

        if (pageId === "messages") {
            renderMessages();
        }
    }

    menuLinks.forEach(link => {
        link.addEventListener("click", () => {
            showPage(link.dataset.page);
        });
    });

    document.querySelectorAll("[data-open]").forEach(button => {
        button.addEventListener("click", () => {
            showPage(button.dataset.open);
        });
    });

    // MOBILE SIDEBAR
    mobileMenuBtn.addEventListener("click", () => {
        sidebar.classList.toggle("open");
    });

    document.addEventListener("click", event => {
        if (
            window.innerWidth <= 800 &&
            sidebar.classList.contains("open") &&
            !sidebar.contains(event.target) &&
            !mobileMenuBtn.contains(event.target)
        ) {
            sidebar.classList.remove("open");
        }
    });

    // TOAST MESSAGE
    let toastTimer;

    function showToast(message) {
        toast.textContent = message;
        toast.classList.add("show");

        clearTimeout(toastTimer);

        toastTimer = setTimeout(() => {
            toast.classList.remove("show");
        }, 2800);
    }

    // NOTIFICATIONS
    let notifications = getStorage("parentNotifications", []);

    function unreadCount() {
        return notifications.filter(item => !item.read).length;
    }

    function updateNotificationCounters() {
        const count = unreadCount();

        document.getElementById("topNotificationCount").textContent =
            count > 99 ? "99+" : count;

        document.getElementById("sidebarNotificationCount").textContent =
            count > 99 ? "99+" : count;

        document.getElementById("notificationSummaryCount").textContent =
            `${count} unread notification${count === 1 ? "" : "s"}`;

        document.getElementById("topNotificationCount").style.display =
            count ? "grid" : "none";

        document.getElementById("sidebarNotificationCount").style.display =
            count ? "inline-flex" : "none";
    }

    function formatDate(dateValue) {
        return new Date(dateValue).toLocaleString("en-PH", {
            month: "short",
            day: "numeric",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit"
        });
    }

    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, character => {
            const entities = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            };

            return entities[character];
        });
    }

    function addNotification(title, message, type = "system") {
        const notificationSettings = getStorage("parentSettings", {
            email: true,
            attendance: true,
            messages: true
        });

        if (type === "message" && notificationSettings.messages === false) {
            return;
        }

        if (type === "attendance" && notificationSettings.attendance === false) {
            return;
        }

        notifications.unshift({
            id: Date.now() + Math.random(),
            title,
            message,
            type,
            date: new Date().toISOString(),
            read: false
        });

        saveStorage("parentNotifications", notifications);
        updateNotificationCounters();
        renderNotifications();
    }

    function renderNotifications() {
        if (!notificationList) return;

        if (notifications.length === 0) {
            notificationList.innerHTML = `
                <div class="empty-state">
                    <i class="fa-regular fa-bell-slash"></i>
                    <h3>No notifications yet</h3>
                    <p>New messages and updates will appear here.</p>
                </div>
            `;

            updateNotificationCounters();
            return;
        }

        notificationList.innerHTML = notifications.map(item => {
            let icon = "fa-circle-info";
            let iconClass = "system";
            let typeLabel = "System Update";

            if (item.type === "message") {
                icon = "fa-envelope";
                iconClass = "message";
                typeLabel = "Sent Message";
            } else if (item.type === "attendance") {
                icon = "fa-calendar-check";
                iconClass = "attendance";
                typeLabel = "Attendance Update";
            }

            return `
                <article class="notification-card ${item.read ? "" : "unread"}">
                    <div class="notification-icon ${iconClass}">
                        <i class="fa-solid ${icon}"></i>
                    </div>

                    <div class="notification-content">
                        <div class="notification-topline">
                            <h4>
                                ${escapeHTML(item.title)}
                                ${item.read ? "" : '<span class="unread-dot"></span>'}
                            </h4>
                            <span class="notification-time">
                                ${formatDate(item.date)}
                            </span>
                        </div>

                        <p>${escapeHTML(item.message)}</p>

                        <div class="notification-footer">
                            <span class="notification-type">${typeLabel}</span>

                            <div class="notification-actions">
                                ${
                                    item.read
                                    ? ""
                                    : `<button data-read="${item.id}">Mark as read</button>`
                                }
                                <button data-delete="${item.id}">Delete</button>
                            </div>
                        </div>
                    </div>
                </article>
            `;
        }).join("");

        updateNotificationCounters();
    }

    notificationList.addEventListener("click", event => {
        const readButton = event.target.closest("[data-read]");
        const deleteButton = event.target.closest("[data-delete]");

        if (readButton) {
            const id = Number(readButton.dataset.read);

            notifications = notifications.map(item => {
                return Number(item.id) === id
                    ? { ...item, read: true }
                    : item;
            });

            saveStorage("parentNotifications", notifications);
            renderNotifications();
        }

        if (deleteButton) {
            const id = Number(deleteButton.dataset.delete);

            notifications = notifications.filter(item => {
                return Number(item.id) !== id;
            });

            saveStorage("parentNotifications", notifications);
            renderNotifications();
            showToast("Notification deleted.");
        }
    });

    document.getElementById("markAllRead").addEventListener("click", () => {
        notifications = notifications.map(item => ({
            ...item,
            read: true
        }));

        saveStorage("parentNotifications", notifications);
        renderNotifications();
        showToast("All notifications marked as read.");
    });

    document.getElementById("topNotificationBtn").addEventListener("click", () => {
        showPage("notifications");
    });

    // MESSAGES
    let messages = getStorage("parentMessages", []);

    function renderMessages() {
        if (!sentMessages) return;

        if (messages.length === 0) {
            sentMessages.innerHTML = `
                <div class="empty-state">
                    <i class="fa-regular fa-envelope"></i>
                    <h3>No messages sent</h3>
                    <p>Your sent messages will appear here.</p>
                </div>
            `;
            return;
        }

        sentMessages.innerHTML = messages.map(message => `
            <article class="sent-message-card">
                <div class="sent-message-top">
                    <strong>${escapeHTML(message.subject)}</strong>
                    <span>${formatDate(message.date)}</span>
                </div>

                <p>${escapeHTML(message.text)}</p>

                <span class="sent-message-status">
                    <i class="fa-solid fa-check"></i> Sent to School Administration
                </span>
            </article>
        `).join("");
    }

    messageForm.addEventListener("submit", event => {
        event.preventDefault();

        const subject = document.getElementById("messageSubject").value.trim();
        const messageText = document.getElementById("messageText").value.trim();

        if (!subject || !messageText) {
            showToast("Please complete all message fields.");
            return;
        }

        const newMessage = {
            id: Date.now(),
            subject,
            text: messageText,
            date: new Date().toISOString()
        };

        messages.unshift(newMessage);

        saveStorage("parentMessages", messages);

        // Automatically create a notification after sending
        addNotification(
            "Message Sent Successfully",
            `Your message "${subject}" has been sent to the school administration. Message preview: ${messageText}`,
            "message"
        );

        messageForm.reset();
        renderMessages();

        showToast("Your message has been sent.");

        // Open Notifications to show the new notification
        showPage("notifications");
    });

    // ATTENDANCE SEARCH AND MONTH FILTER
    const attendanceSearch = document.getElementById("attendanceSearch");
    const attendanceMonth = document.getElementById("attendanceMonth");
    const attendanceTable = document.getElementById("attendanceTable");

    function filterAttendance() {
        const searchValue = attendanceSearch.value.toLowerCase();
        const monthValue = attendanceMonth.value;

        attendanceTable.querySelectorAll("tbody tr").forEach(row => {
            const rowText = row.textContent.toLowerCase();
            const matchesSearch = rowText.includes(searchValue);
            const matchesMonth =
                monthValue === "all" ||
                row.cells[0].textContent.includes(monthValue);

            row.style.display =
                matchesSearch && matchesMonth ? "" : "none";
        });
    }

    attendanceSearch.addEventListener("input", filterAttendance);
    attendanceMonth.addEventListener("change", filterAttendance);

    // CSV EXPORT
    document.getElementById("exportAttendance").addEventListener("click", () => {
        const rows = [...attendanceTable.querySelectorAll("tr")];

        const csv = rows
            .filter(row => row.style.display !== "none")
            .map(row => {
                return [...row.cells]
                    .map(cell => `"${cell.innerText.replace(/"/g, '""')}"`)
                    .join(",");
            })
            .join("\n");

        const blob = new Blob([csv], {
            type: "text/csv;charset=utf-8;"
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "OMSU-Attendance-Records.csv";
        link.click();

        URL.revokeObjectURL(url);
        showToast("Attendance CSV downloaded.");
    });

    // SCHEDULE SEARCH
    const scheduleSearch = document.getElementById("scheduleSearch");
    const scheduleTable = document.getElementById("scheduleTable");

    scheduleSearch.addEventListener("input", () => {
        const value = scheduleSearch.value.toLowerCase();

        scheduleTable.querySelectorAll("tbody tr").forEach(row => {
            row.style.display = row.textContent.toLowerCase().includes(value)
                ? ""
                : "none";
        });
    });

    document.getElementById("resetSchedule").addEventListener("click", () => {
        scheduleSearch.value = "";

        scheduleTable.querySelectorAll("tbody tr").forEach(row => {
            row.style.display = "";
        });
    });

    // STUDENT SELECTOR
    document.getElementById("studentSelector").addEventListener("change", event => {
        document.getElementById("studentName").textContent = event.target.value;
        showToast("Student information selected.");
    });

    // PROFILE
    const profileForm = document.getElementById("profileForm");

    let profile = getStorage("parentProfile", {
        name: "Elena Santos",
        email: "elena.santos@email.com",
        phone: "09XX XXX XXXX"
    });

    function loadProfile() {
        document.getElementById("profileName").value = profile.name;
        document.getElementById("profileEmail").value = profile.email;
        document.getElementById("profilePhone").value = profile.phone;
        document.getElementById("topProfileName").textContent = profile.name;
    }

    profileForm.addEventListener("submit", event => {
        event.preventDefault();

        profile = {
            name: document.getElementById("profileName").value.trim(),
            email: document.getElementById("profileEmail").value.trim(),
            phone: document.getElementById("profilePhone").value.trim()
        };

        saveStorage("parentProfile", profile);
        loadProfile();

        showToast("Profile updated successfully.");
    });

    // SETTINGS
    const defaultSettings = {
        email: true,
        attendance: true,
        messages: true
    };

    let settings = getStorage("parentSettings", defaultSettings);

    function loadSettings() {
        document.getElementById("emailNotifications").checked = settings.email;
        document.getElementById("attendanceAlerts").checked = settings.attendance;
        document.getElementById("messageNotifications").checked = settings.messages;
    }

    document.getElementById("saveSettings").addEventListener("click", () => {
        settings = {
            email: document.getElementById("emailNotifications").checked,
            attendance: document.getElementById("attendanceAlerts").checked,
            messages: document.getElementById("messageNotifications").checked
        };

        saveStorage("parentSettings", settings);
        showToast("Settings saved successfully.");
    });

    // CHANGE PASSWORD
    const passwordForm = document.getElementById("changePasswordForm");
    const passwordFeedback = document.getElementById("passwordFeedback");

    if (!localStorage.getItem("parentPassword")) {
        localStorage.setItem("parentPassword", "Parent@123");
    }

    passwordForm.addEventListener("submit", event => {
        event.preventDefault();

        const current = document.getElementById("currentPassword").value;
        const newPass = document.getElementById("newPassword").value;
        const confirm = document.getElementById("confirmPassword").value;

        const savedPassword = localStorage.getItem("parentPassword");

        passwordFeedback.style.color = "#d94343";

        if (current !== savedPassword) {
            passwordFeedback.textContent = "Your current password is incorrect.";
            return;
        }

        if (newPass.length < 8) {
            passwordFeedback.textContent =
                "New password must contain at least 8 characters.";
            return;
        }

        if (newPass === current) {
            passwordFeedback.textContent =
                "Your new password must be different from your current password.";
            return;
        }

        if (newPass !== confirm) {
            passwordFeedback.textContent =
                "New password and confirmation do not match.";
            return;
        }

        localStorage.setItem("parentPassword", newPass);

        passwordFeedback.style.color = "#218653";
        passwordFeedback.textContent = "Password changed successfully.";

        passwordForm.reset();
        showToast("Password updated successfully.");
    });

    // SHOW / HIDE PASSWORD
    document.querySelectorAll(".toggle-password").forEach(button => {
        button.addEventListener("click", () => {
            const input = document.getElementById(button.dataset.target);
            const icon = button.querySelector("i");

            if (input.type === "password") {
                input.type = "text";
                icon.classList.replace("fa-eye", "fa-eye-slash");
            } else {
                input.type = "password";
                icon.classList.replace("fa-eye-slash", "fa-eye");
            }
        });
    });

    // LOGOUT MODAL
    const logoutModal = document.getElementById("logoutModal");

    document.getElementById("logoutBtn").addEventListener("click", () => {
        logoutModal.classList.add("show");
    });

    document.getElementById("cancelLogout").addEventListener("click", () => {
        logoutModal.classList.remove("show");
    });

    document.getElementById("confirmLogout").addEventListener("click", () => {
        window.location.href = "login.html";
    });

    logoutModal.addEventListener("click", event => {
        if (event.target === logoutModal) {
            logoutModal.classList.remove("show");
        }
    });

    // INITIAL LOAD
    loadProfile();
    loadSettings();
    renderNotifications();
    renderMessages();
    updateNotificationCounters();

});
