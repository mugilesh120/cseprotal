/*==========================================
  CSE Department Management System
  profile.js
==========================================*/

let profilePhoto = "";

window.onload = async function () {
    const currentUser = localStorage.getItem("currentUser");

    if (!currentUser) {
        showNotification("Please login first.", "error");
        window.location.href = "login.html";
        return;
    }

    try {
        const data = db.getProfile(currentUser);
        const user = data.user;

        if (!user) {
            return;
        }

        document.getElementById("name").value = user.name || "";
        document.getElementById("regid").value = user.regid || "";
        document.getElementById("department").value = user.department || "Computer Science Engineering";
        document.getElementById("designation").value = user.designation || "";
        document.getElementById("email").value = user.email || "";
        document.getElementById("currentClass").value = user.currentClass || "";
        document.getElementById("phone").value = user.phone || "";

        if (user.photo && user.photo !== "") {
            document.getElementById("previewImage").src = user.photo;
            profilePhoto = user.photo;
                // show remove button when photo exists
                updateRemoveButtonVisibility(true);
        }

        // Wire up remove button click after DOM available and profile loaded
        const btn = document.getElementById('removePhotoBtn');
        if (btn) btn.addEventListener('click', removePhoto);

    } catch (error) {
        console.error(error);
        showNotification("Unable to load profile.", "error");
    }
};

function previewPhoto(event) {
    const file = event.target.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = function (e) {
        profilePhoto = e.target.result;
        document.getElementById("previewImage").src = profilePhoto;
        updateRemoveButtonVisibility(true);
    };

    reader.readAsDataURL(file);
}

function updateRemoveButtonVisibility(visible) {
    const btn = document.getElementById('removePhotoBtn');
    if (!btn) return;
    btn.style.display = visible ? 'inline-block' : 'none';
}

async function removePhoto() {
    const currentUser = localStorage.getItem("currentUser");
    if (!currentUser) return;

    // Optimistically update UI
    profilePhoto = '';
    document.getElementById('previewImage').src = 'logo.png';
    updateRemoveButtonVisibility(false);

    try {
        db.saveProfile({ username: currentUser, photo: '' });
    } catch (err) {
        console.error('Failed to remove photo on server', err);
        showNotification('Unable to remove photo.', 'error');
    }
}

function validateProfileForm() {
    let isValid = true;
    const name = document.getElementById("name").value.trim();
    const regid = document.getElementById("regid").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();

    if (!name) {
        showValidationError('name', 'Full Name is required.');
        isValid = false;
    } else {
        clearValidationError('name');
    }

    if (!regid) {
        showValidationError('regid', 'Register ID is required.');
        isValid = false;
    } else {
        clearValidationError('regid');
    }

    if (email && !/^\S+@\S+\.\S+$/.test(email)) {
        showValidationError('email', 'Please enter a valid email address.');
        isValid = false;
    } else {
        clearValidationError('email');
    }

    if (phone && !/^\d{10}$/.test(phone)) {
        showValidationError('phone', 'Please enter a valid 10-digit phone number.');
        isValid = false;
    } else {
        clearValidationError('phone');
    }
    return isValid;
}

const profileForm = document.getElementById("profileForm");
if (profileForm) {
    profileForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        const currentUser = localStorage.getItem("currentUser");
        if (!validateProfileForm()) return;

        try {
            const payload = {
                username: currentUser,
                name: document.getElementById("name").value,
                regid: document.getElementById("regid").value,
                department: document.getElementById("department").value,
                designation: document.getElementById("designation").value,
                email: document.getElementById("email").value,
                currentClass: document.getElementById("currentClass").value,
                phone: document.getElementById("phone").value,
                photo: profilePhoto
            };

            db.saveProfile(payload);

            showNotification("Profile Saved Successfully.", "success");
            window.location.href = "index.html";
        } catch (error) {
            console.error(error);
            showNotification("Unable to save profile.", "error");
        }
    });

    // Add real-time validation listeners
    ['name', 'regid', 'email', 'phone'].forEach(id => {
        document.getElementById(id)?.addEventListener('input', validateProfileForm);
    });
}

const passwordForm = document.getElementById("passwordForm");
if (passwordForm) {
    passwordForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const currentUser = localStorage.getItem("currentUser");
        const oldPassword = document.getElementById("oldPassword").value;
        const newPassword = document.getElementById("newPassword").value;

        if (!newPassword || newPassword.length < 6) {
            showNotification("New password must be at least 6 characters long.", "error");
            return;
        }

        try {
            const result = db.changePassword(currentUser, oldPassword, newPassword);
            if (result.success) {
                showNotification("Password changed successfully. Please login again.", "success");
                localStorage.removeItem("currentUser");
                window.location.href = "login.html";
            } else {
                showNotification(result.message || "Unable to change password.", "error");
            }
        } catch (error) {
            console.error(error);
            showNotification("An error occurred while changing the password.", "error");
        }
    });
}
