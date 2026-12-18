
document.addEventListener("DOMContentLoaded", function () {

    // CONTINUE BUTTONS
    const continueButtons = document.querySelectorAll(".continue-button");

    continueButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            const role = this.dataset.role;

            if (!role) {
                alert("Please select a portal.");
                return;
            }

            window.location.href =
                "login.html?role=" + encodeURIComponent(role);

        });

    });


    // SELECT PORTAL BUTTON
    const selectPortalButton = document.querySelector(".select-portal");

    if (selectPortalButton) {

        selectPortalButton.addEventListener("click", function (event) {

            event.preventDefault();

            const portalSection = document.getElementById("portal-access");

            if (portalSection) {
                portalSection.scrollIntoView({
                    behavior: "smooth"
                });
            }

        });

    }

});

