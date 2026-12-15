
const accountRole = document.getElementById("accountRole");
const studentFields = document.getElementById("studentFields");
const parentFields = document.getElementById("parentFields");
const passwordFields = document.getElementById("passwordFields");
const teacherNotice = document.getElementById("teacherNotice");
const adminNotice = document.getElementById("adminNotice");
const registerForm = document.getElementById("registerForm");
const message = document.getElementById("message");

function updateRegistrationForm() {
    const role = accountRole.value;

    studentFields.classList.toggle("hidden", role !== "student");
    parentFields.classList.toggle("hidden", role !== "parent");
    passwordFields.classList.toggle("hidden", !["student", "parent"].includes(role));

    teacherNotice.classList.toggle("hidden", role !== "teacher");
    adminNotice.classList.toggle("hidden", role !== "admin");

    // Only visible form fields are required.
    registerForm.querySelectorAll("input, select, textarea").forEach(field => {
        if (field.type === "checkbox" || field.type === "submit") return;
        field.required = false;
    });

    const activeFields = role === "student"
        ? studentFields
        : role === "parent"
            ? parentFields
            : null;

    if (activeFields) {
        activeFields.querySelectorAll("input, select, textarea").forEach(field => {
            field.required = true;
        });

        document.getElementById("password").required = true;
        document.getElementById("confirmPassword").required = true;
        document.getElementById("agree").required = true;
    }

    message.textContent = "";
}

const params = new URLSearchParams(window.location.search);
const requestedRole = params.get("role");

if (["student", "parent", "teacher", "admin"].includes(requestedRole)) {
    accountRole.value = requestedRole;
}

accountRole.addEventListener("change", updateRegistrationForm);
updateRegistrationForm();

registerForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const role = accountRole.value;

    if (role === "teacher" || role === "admin") {
        return;
    }

    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (password.length < 10) {
        message.textContent = "Password must contain at least 10 characters.";
        return;
    }

    if (password !== confirmPassword) {
        message.textContent = "Passwords do not match.";
        return;
    }

    message.textContent =
        "Registration form completed. Backend connection is still needed to create and save your account.";
});
