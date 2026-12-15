
document.addEventListener("DOMContentLoaded", () => {

    // ACTIVITY SAMPLE DATA
    const activities = [
        {
            id: 1,
            title: "Face verification successful",
            description: "Your face verification was successfully completed.",
            category: "security",
            categoryName: "Security",
            location: "Maria Santos",
            time: "Today, 7:45 AM",
            icon: "♙",
            iconClass: "security-icon"
        },
        {
            id: 2,
            title: "Campus entry recorded",
            description: "Your campus entry was recorded at the Main Entrance.",
            category: "campus",
            categoryName: "Campus",
            location: "Main Entrance",
            time: "Today, 7:42 AM",
            icon: "◫",
            iconClass: "campus-icon"
        },
        {
            id: 3,
            title: "Campus exit recorded",
            description: "Your campus exit was recorded at the East Gate.",
            category: "campus",
            categoryName: "Campus",
            location: "East Gate",
            time: "Yesterday, 3:10 PM",
            icon: "◷",
            iconClass: "campus-icon"
        },
        {
            id: 4,
            title: "Secure session recognized",
            description: "Your student account session was successfully recognized.",
            category: "security",
            categoryName: "Security",
            location: "Account Portal",
            time: "Yesterday, 7:30 AM",
            icon: "♢",
            iconClass: "security-icon"
        }
    ];

    // ELEMENTS
    const activityList = document.getElementById("activityList");
    const searchInput = document.getElementById("searchInput");
    const filterSelect = document.getElementById("filterSelect");
    const refreshButton = document.getElementById("refreshButton");
    const totalCount = document.getElementById("totalCount");
    const lastUpdated = document.getElementById("lastUpdated");
    const emptyMessage = document.getElementById("emptyMessage");

    const detailsModal = document.getElementById("detailsModal");
    const detailTitle = document.getElementById("detailTitle");
    const detailDescription = document.getElementById("detailDescription");
    const detailCategory = document.getElementById("detailCategory");
    const detailTime = document.getElementById("detailTime");

    const logoutModal = document.getElementById("logoutModal");
    const logoutButton = document.getElementById("logoutButton");
    const cancelLogout = document.getElementById("cancelLogout");
    const confirmLogout = document.getElementById("confirmLogout");

    const notificationButton = document.getElementById("notificationButton");
    const notificationPopup = document.getElementById("notificationPopup");

    const toast = document.getElementById("toast");

    // RENDER ACTIVITIES
    function renderActivities() {
        const searchTerm = searchInput.value.toLowerCase().trim();
        const selectedCategory = filterSelect.value;

        const filteredActivities = activities.filter(activity => {
            const matchesSearch =
                activity.title.toLowerCase().includes(searchTerm) ||
                activity.description.toLowerCase().includes(searchTerm) ||
                activity.location.toLowerCase().includes(searchTerm);

            const matchesCategory =
                selectedCategory === "all" ||
                activity.category === selectedCategory;

            return matchesSearch && matchesCategory;
        });

        activityList.innerHTML = "";

        filteredActivities.forEach(activity => {
            const item = document.createElement("button");

            item.type = "button";
            item.className = "activity-item";
            item.dataset.id = activity.id;

            const icon = document.createElement("span");
            icon.className = `activity-icon ${activity.iconClass}`;
            icon.textContent = activity.icon;

            const textContainer = document.createElement("span");
            textContainer.className = "activity-text";

            const title = document.createElement("strong");
            title.textContent = activity.title;

            const subtitle = document.createElement("small");
            subtitle.textContent = `${activity.location} · ${activity.time}`;

            const arrow = document.createElement("span");
            arrow.className = "activity-arrow";
            arrow.textContent = "›";

            textContainer.append(title, subtitle);
            item.append(icon, textContainer, arrow);

            item.addEventListener("click", () => {
                showActivityDetails(activity);
            });

            activityList.appendChild(item);
        });

        totalCount.textContent =
            `${filteredActivities.length} ${filteredActivities.length === 1 ? "activity" : "activities"}`;

        emptyMessage.hidden = filteredActivities.length !== 0;
        activityList.hidden = filteredActivities.length === 0;
    }

    // SHOW ACTIVITY DETAILS
    function showActivityDetails(activity) {
        detailTitle.textContent = activity.title;
        detailDescription.textContent = activity.description;
        detailCategory.textContent = activity.categoryName;
        detailTime.textContent = activity.time;

        detailsModal.hidden = false;
    }

    // CLOSE DETAILS MODAL
    function closeDetails() {
        detailsModal.hidden = true;
    }

    document.getElementById("closeDetailsModal")
        .addEventListener("click", closeDetails);

    document.getElementById("closeDetailsButton")
        .addEventListener("click", closeDetails);

    detailsModal.addEventListener("click", event => {
        if (event.target === detailsModal) {
            closeDetails();
        }
    });

    // SEARCH
    searchInput.addEventListener("input", renderActivities);

    // FILTER
    filterSelect.addEventListener("change", renderActivities);

    // REFRESH
    refreshButton.addEventListener("click", () => {
        searchInput.value = "";
        filterSelect.value = "all";

        renderActivities();

        const now = new Date();
        lastUpdated.textContent =
            "Updated at " + now.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit"
            });

        showToast("Activity list refreshed.");
    });

    // NOTIFICATIONS POPUP
    notificationButton.addEventListener("click", event => {
        event.stopPropagation();
        notificationPopup.hidden = !notificationPopup.hidden;
    });

    notificationPopup.addEventListener("click", event => {
        event.stopPropagation();
    });

    document.addEventListener("click", event => {
        if (!notificationPopup.contains(event.target)) {
            notificationPopup.hidden = true;
        }
    });

    // LOGOUT MODAL
    logoutButton.addEventListener("click", () => {
        logoutModal.hidden = false;
    });

    cancelLogout.addEventListener("click", () => {
        logoutModal.hidden = true;
    });

    logoutModal.addEventListener("click", event => {
        if (event.target === logoutModal) {
            logoutModal.hidden = true;
        }
    });

    // CONFIRM LOGOUT
    confirmLogout.addEventListener("click", () => {
        window.location.href = "landing.html";
    });

    // TOAST MESSAGE
    let toastTimer;

    function showToast(message) {
        toast.textContent = message;
        toast.hidden = false;

        clearTimeout(toastTimer);

        toastTimer = setTimeout(() => {
            toast.hidden = true;
        }, 2500);
    }

    // ESCAPE KEY
    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            detailsModal.hidden = true;
            logoutModal.hidden = true;
            notificationPopup.hidden = true;
        }
    });

    // INITIAL DISPLAY
    renderActivities();

});
