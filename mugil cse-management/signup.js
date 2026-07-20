/*==========================================
  CSE Department Management System
  signup.js
==========================================*/

function validateSignupForm() {
    let isValid = true;
    const username = document.getElementById("signupUsername").value.trim();
    const name = document.getElementById("signupName").value.trim();
    const regid = document.getElementById("signupRegId").value.trim();
    const password = document.getElementById("signupPassword").value;
    const confirmPassword = document.getElementById("signupConfirmPassword").value;

    if (!username) {
        showValidationError('signupUsername', 'Username is required.');
        isValid = false;
    } else {
        clearValidationError('signupUsername');
    }

    if (!name) {
        showValidationError('signupName', 'Full Name is required.');
        isValid = false;
    } else {
        clearValidationError('signupName');
    }

    if (!regid) {
        showValidationError('signupRegId', 'Register ID is required.');
        isValid = false;
    } else {
        clearValidationError('signupRegId');
    }

    if (password.length < 6) {
        showValidationError('signupPassword', 'Password must be at least 6 characters long.');
        isValid = false;
    } else {
        clearValidationError('signupPassword');
    }

    if (password !== confirmPassword) {
        showValidationError('signupConfirmPassword', 'Passwords do not match.');
        isValid = false;
    } else {
        clearValidationError('signupConfirmPassword');
    }

    return isValid;
}

const signupForm = document.getElementById("signupForm");

if (signupForm) {
    signupForm.addEventListener("submit", function (e) {
        e.preventDefault();

        if (!validateSignupForm()) return;

        const newUser = {
            username: document.getElementById("signupUsername").value.trim(),
            name: document.getElementById("signupName").value.trim(),
            regid: document.getElementById("signupRegId").value.trim(),
            password: document.getElementById("signupPassword").value,
            role: 'Staff',
            designation: 'Assistant Professor' // Default designation
        };

        const result = db.saveProfile(newUser);

        if (result.success) {
            showNotification("Account created successfully! You can now log in.", "success");
            setTimeout(() => { window.location.href = "login.html"; }, 2000);
        } else {
            showNotification(result.message || "Could not create account.", "error");
        }
    });

    // Add real-time validation listeners
    ['signupUsername', 'signupName', 'signupRegId', 'signupPassword', 'signupConfirmPassword'].forEach(id => {
        document.getElementById(id)?.addEventListener('input', validateSignupForm);
    });
}