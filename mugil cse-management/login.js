/*==========================================
  CSE Department Management System
  login.js
==========================================*/

function validateLoginForm() {
    let isValid = true;
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!username) {
        showValidationError('username', 'Username is required.');
        isValid = false;
    } else {
        clearValidationError('username');
    }

    if (!password) {
        showValidationError('password', 'Password is required.');
        isValid = false;
    } else {
        clearValidationError('password');
    }
    return isValid;
}

const loginForm = document.getElementById("loginForm");
if (loginForm) {
    loginForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        const username = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value.trim();

        try {
            const data = db.login(username, password);
            if (data.success) {
                localStorage.setItem("currentUser", data.user.username);
                showNotification("Login Successful", "success");
                window.location.href = "profile.html";
            } else {
                showNotification(data.message || "Invalid Username or Password", "error");
            }
        } catch (error) {
            console.error(error);
            showNotification("An error occurred during login.", "error");
        }
    });

    // Add real-time validation listeners
    ['username', 'password'].forEach(id => {
        document.getElementById(id)?.addEventListener('blur', validateLoginForm);
    });
}

const passwordToggle = document.getElementById("togglePassword");
const passwordInput = document.getElementById("password");
const eyeIcon = document.getElementById("eyeIcon");

if (passwordToggle && passwordInput) {
    passwordToggle.addEventListener("click", () => {
        if (passwordInput.type === "password") {
            passwordInput.type = "text";
            passwordToggle.setAttribute('aria-label', 'Hide password');
            eyeIcon.innerHTML = `
                <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20 C7.5 20 3.5 17 1 12 a21.64 21.64 0 0 1 5.17-5.94"/>
                <path d="M9.9 4.24A10.94 10.94 0 0 1 12 4 c4.5 0 8.5 3 11 8 a21.58 21.58 0 0 1-2.17 3.19"/>
                <line x1="1" y1="1" x2="23" y2="23"/>
            `;
        } else {
            passwordInput.type = "password";
            passwordToggle.setAttribute('aria-label', 'Show password');
            eyeIcon.innerHTML = `
                <path d="M1 12C3.5 7 7.5 4 12 4s8.5 3 11 8c-2.5 5-6.5 8-11 8S3.5 17 1 12z"/>
                <circle cx="12" cy="12" r="3"/>
            `;
        }
    });
}
