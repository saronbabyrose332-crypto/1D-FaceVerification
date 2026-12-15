/* ==========================================
   LOGIN ELEMENTS
========================================== */

const loginForm = document.getElementById("loginForm");

const accountRole = document.getElementById("accountRole");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

const showPassword = document.getElementById("showPassword");
const forgotPassword = document.getElementById("forgotPassword");

const loginMessage = document.getElementById("loginMessage");
const loginButton = document.getElementById("loginButton");


/* ==========================================
   DISPLAY MESSAGE
========================================== */

function displayLoginMessage(message, type = "info") {

    loginMessage.textContent = message;

    loginMessage.className = "login-message " + type;
}


/* ==========================================
   CLEAR MESSAGE
========================================== */

function clearLoginMessage() {

    loginMessage.textContent = "";
    loginMessage.className = "login-message";
}


/* ==========================================
   SHOW / HIDE PASSWORD
========================================== */

showPassword.addEventListener("change", function () {

    if (this.checked) {
        passwordInput.type = "text";
    } else {
        passwordInput.type = "password";
    }

});


/* ==========================================
   CLEAR MESSAGE WHEN INPUT CHANGES
========================================== */

emailInput.addEventListener("input", clearLoginMessage);

passwordInput.addEventListener("input", clearLoginMessage);

accountRole.addEventListener("change", clearLoginMessage);


/* ==========================================
   FORGOT PASSWORD
========================================== */

forgotPassword.addEventListener("click", function () {

    const selectedRole = accountRole.value;

    const roleName = selectedRole === "admin"
        ? "Administrator"
        : "Instructor";

    alert(
        "Forgot Password?\n\n" +
        "For " + roleName + " account recovery, " +
        "please contact the authorized system administrator."
    );

});


/* ==========================================
   LOGIN FORM
========================================== */

loginForm.addEventListener("submit", function (event) {

    event.preventDefault();

    clearLoginMessage();

    const selectedRole = accountRole.value;
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    /* CHECK EMPTY FIELDS */

    if (email === "" || password === "") {

        displayLoginMessage(
            "Please enter your email/username and password.",
            "error"
        );

        return;
    }

    /* CHECK ACCOUNT TYPE */

    if (
        selectedRole !== "admin" &&
        selectedRole !== "instructor"
    ) {

        displayLoginMessage(
            "Invalid account type.",
            "error"
        );

        return;
    }

    /*
       AUTHENTICATION CONNECTION

       Dito ikokonek ang actual account verification
       ng Administrator at Instructor.

       Hindi muna magbibigay ng successful login o
       magre-redirect sa dashboard hangga't walang
       verified account mula sa backend/database.
    */

    displayLoginMessage(
        "The login form is ready, but account verification is not yet connected. Please connect this page to your Admin and Instructor account records.",
        "info"
    );

});


/* ==========================================
   INITIAL PAGE SETUP
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    passwordInput.type = "password";
    showPassword.checked = false;

    clearLoginMessage();

});