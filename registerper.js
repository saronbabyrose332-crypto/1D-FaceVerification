// =========================================
// OMSU PARENT / GUARDIAN REGISTRATION
// SAMPLE FORM VALIDATION
// =========================================

document.addEventListener("DOMContentLoaded", function () {

    const registrationForm = document.getElementById("registrationForm");

    const password = document.getElementById("password");
    const confirmPassword = document.getElementById("confirmPassword");

    const contact = document.getElementById("contact");
    const profilePicture = document.getElementById("profilePicture");

    // CONTACT NUMBER VALIDATION
    contact.addEventListener("input", function () {
        this.value = this.value.replace(/\D/g, "").slice(0, 11);
    });

    // PASSWORD CONFIRMATION
    registrationForm.addEventListener("submit", function (event) {

        event.preventDefault();

        if (password.value.length < 8) {
            alert("Password must contain at least 8 characters.");
            password.focus();
            return;
        }

        if (password.value !== confirmPassword.value) {
            alert("Passwords do not match. Please try again.");
            confirmPassword.focus();
            return;
        }

        if (contact.value.length !== 11) {
            alert("Please enter a valid 11-digit contact number.");
            contact.focus();
            return;
        }

        // SAMPLE REGISTRATION ONLY
        alert(
            "Sample registration completed successfully!\n\n" +
            "Parent / Guardian: " +
            document.getElementById("firstName").value + " " +
            document.getElementById("lastName").value +
            "\n\nThis is a demonstration only. " +
            "Your information was not saved."
        );

        registrationForm.reset();
    });

    // PROFILE PICTURE FILE TYPE CHECK
    profilePicture.addEventListener("change", function () {

        const file = this.files[0];

        if (!file) {
            return;
        }

        if (!file.type.startsWith("image/")) {
            alert("Please select an image file only.");
            this.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            alert("Image file must be 5MB or smaller.");
            this.value = "";
            return;
        }

    });

});