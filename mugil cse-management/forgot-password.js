/*==========================================
  CSE Department Management System
  forgot-password.js
==========================================*/

function validateForgotPasswordForm() {
    let isValid = true;
    const username = document.getElementById("username").value.trim();
    const regid = document.getElementById("regid").value.trim();
    const newPassword = document.getElementById("newPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (!username) {
        showValidationError('username', 'Username is required.');
        isValid = false;
    } else {
        clearValidationError('username');
    }

    if (!regid) {
        showValidationError('regid', 'Register ID is required for verification.');
        isValid = false;
    } else {
        clearValidationError('regid');
    }

    if (newPassword.length < 6) {
        showValidationError('newPassword', 'Password must be at least 6 characters long.');
        isValid = false;
    } else {
        clearValidationError('newPassword');
    }

    if (newPassword !== confirmPassword) {
        showValidationError('confirmPassword', 'Passwords do not match.');
        isValid = false;
    } else {
        clearValidationError('confirmPassword');
    }
    return isValid;
}

const forgotPasswordForm = document.getElementById("forgotPasswordForm");

if (forgotPasswordForm) {
    forgotPasswordForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const username = document.getElementById("username").value.trim();
        const regid = document.getElementById("regid").value.trim();
        const newPassword = document.getElementById("newPassword").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        if (!validateForgotPasswordForm()) return;

        try {
            const result = db.forgotPassword(username, regid, newPassword);
            if (result.success) {
                showNotification(result.message, "success");
                window.location.href = "login.html";
            } else {
                showNotification(result.message, "error");
            }
        } catch (error) {
            showNotification("An error occurred during password reset.", "error");
        }
    });

    // Add real-time validation listeners
    ['username', 'regid', 'newPassword', 'confirmPassword'].forEach(id => {
        document.getElementById(id)?.addEventListener('input', validateForgotPasswordForm);
    });
}