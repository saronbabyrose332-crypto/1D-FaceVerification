
/* =========================================
   OMSU PARENT PORTAL - NOTIFICATIONS JS
   ========================================= */

document.addEventListener("DOMContentLoaded", function () {

    const notificationContainer =
        document.getElementById("notificationContainer");

    const notificationSubtitle =
        document.getElementById("notificationSubtitle");

    const emptyState =
        document.getElementById("emptyState");

    const markAllReadBtn =
        document.getElementById("markAllReadBtn");

    const notificationModal =
        document.getElementById("notificationModal");

    const closeNotificationModal =
        document.getElementById("closeNotificationModal");

    const modalCloseBtn =
        document.getElementById("modalCloseBtn");

    const modalIcon =
        document.getElementById("modalIcon");

    const modalCategory =
        document.getElementById("modalCategory");

    const modalTitle =
        document.getElementById("modalTitle");

    const modalDate =
        document.getElementById("modalDate");

    const modalMessage =
        document.getElementById("modalMessage");

    const bellDot =
        document.getElementById("bellDot");

    const bellBtn =
        document.getElementById("bellBtn");

    const logoutBtn =
        document.getElementById("logoutBtn");

    const logoutModal =
        document.getElementById("logoutModal");

    const cancelLogout =
        document.getElementById("cancelLogout");

    const confirmLogout =
        document.getElementById("confirmLogout");


    // SAMPLE NOTIFICATIONS
    // Prototype data only.

    let notifications = [

        {
            id: 1,
            title: "Demo portal orientation",
            message:
                "Welcome to the OMSU Student Safety & Access Control Parent / Guardian Portal.\n\nThis portal allows parents and guardians to monitor their student's attendance, class schedule, verification activity, and campus status.\n\nThis is a prototype announcement using sample data.",
            category: "Announcement",
            date: "December 15, 2026",
            icon: "♧",
            color: "blue",
            unread: true
        },

        {
            id: 2,
            title: "Attendance record updated",
            message:
                "A sample attendance record for Juan Elena Santos has been updated.\n\nDate: December 14, 2026\nAttendance Status: Present\nTime In: 07:32 AM\n\nThis notification is for demonstration purposes only.",
            category: "Attendance",
            date: "December 14, 2026",
            icon: "✓",
            color: "green",
            unread: true
        },

        {
            id: 3,
            title: "Campus status notification",
            message:
                "The latest sample campus status record for Juan Elena Santos has been updated.\n\nCurrent Campus Status: Inside Campus\n\nThis is sample information from the prototype.",
            category: "Campus Status",
            date: "December 14, 2026",
            icon: "♧",
            color: "orange",
            unread: true
        }

    ];


    // UPDATE UNREAD COUNTER
    function updateUnreadCounter() {

        const unreadCount = notifications.filter(
            notification => notification.unread
        ).length;

        notificationSubtitle.textContent =
            unreadCount + " unread notifications · Portal announcements";

        bellDot.style.display =
            unreadCount > 0 ? "block" : "none";

        markAllReadBtn.disabled =
            unreadCount === 0;

        markAllReadBtn.style.opacity =
            unreadCount === 0 ? "0.5" : "1";

    }


    // RENDER NOTIFICATIONS
    function renderNotifications() {

        notificationContainer.innerHTML = "";

        if (notifications.length === 0) {

            emptyState.classList.add("show");

            return;

        }

        emptyState.classList.remove("show");

        notifications.forEach(function (notification) {

            const card = document.createElement("div");

            card.className =
                "notification-card" +
                (notification.unread ? " unread" : "");

            card.innerHTML = `
                <div class="notification-icon ${notification.color}">
                    ${notification.icon}
                </div>

                <div class="notification-info">

                    <div class="notification-title-row">

                        <span class="notification-title">
                            ${notification.title}
                        </span>

                        ${
                            notification.unread
                            ? '<span class="unread-badge">UNREAD</span>'
                            : ''
                        }

                    </div>

                    <p class="notification-message">
                        ${notification.message.split("\n")[0]}
                    </p>

                    <div class="notification-meta">

                        <span class="notification-category">
                            ${notification.category}
                        </span>

                        <span class="notification-date">
                            ${notification.date}
                        </span>

                    </div>

                </div>

                <span class="notification-arrow">›</span>
            `;

            card.addEventListener("click", function () {

                openNotification(notification.id);

            });

            notificationContainer.appendChild(card);

        });

        updateUnreadCounter();

    }


    // OPEN NOTIFICATION
    function openNotification(id) {

        const notification = notifications.find(
            item => item.id === id
        );

        if (!notification) {
            return;
        }

        notification.unread = false;

        modalIcon.textContent = notification.icon;
        modalCategory.textContent = notification.category;
        modalTitle.textContent = notification.title;
        modalDate.textContent = notification.date;
        modalMessage.textContent = notification.message;

        notificationModal.classList.add("show");

        renderNotifications();

    }


    // CLOSE NOTIFICATION MODAL
    function closeModal() {

        notificationModal.classList.remove("show");

    }

    closeNotificationModal.addEventListener(
        "click",
        closeModal
    );

    modalCloseBtn.addEventListener(
        "click",
        closeModal
    );

    notificationModal.addEventListener(
        "click",
        function (event) {

            if (event.target === notificationModal) {
                closeModal();
            }

        }
    );


    // MARK ALL AS READ
    markAllReadBtn.addEventListener("click", function () {

        notifications.forEach(function (notification) {

            notification.unread = false;

        });

        renderNotifications();

    });


    // BELL BUTTON
    bellBtn.addEventListener("click", function () {

        window.location.href = "notifications.html";

    });


    // LOGOUT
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


    // ESC KEY
    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape") {

            closeModal();

            logoutModal.classList.remove("show");

        }

    });


    // INITIAL LOAD
    renderNotifications();

});
