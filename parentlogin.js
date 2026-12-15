
document.addEventListener("DOMContentLoaded", function () {

    const loginForm = document.getElementById("loginForm");
    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");
    const showPassword = document.getElementById("showPassword");
    const loginMessage = document.getElementById("loginMessage");
    const forgotPassword = document.getElementById("forgotPassword");

    // SHOW / HIDE PASSWORD
    showPassword.addEventListener("change", function () {
        passwordInput.type = this.checked ? "text" : "password";
    });

    // FORGOT PASSWORD
    forgotPassword.addEventListener("click", function () {
        loginMessage.textContent =
            "Please contact the system administrator to reset your password.";

        loginMessage.style.color = "#1956b3";
    });

    // LOGIN FORM
    loginForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const email = emailInput.value.trim();
        const password = passwordInput.value.trim();

        if (email === "" || password === "") {
            loginMessage.textContent =
                "Please enter your email and password.";

            loginMessage.style.color = "red";
            return;
        }

        // SAMPLE LOGIN FOR FRONT-END PROTOTYPE
        loginMessage.textContent =
            "Login successful! Redirecting to Parent Dashboard...";

        loginMessage.style.color = "green";

        setTimeout(function () {
            window.location.href = "parentdashboarad.html";
        }, 800);

    });

});
