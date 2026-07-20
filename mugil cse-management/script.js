/* ==========================================
   CSE Department Management System
   script.js

   NOTE: API paths are configured for local development.
========================================== */

let appUsers = [];
let appChats = [];
let appNote = null;

function showLoginState() {
    if (document.getElementById("loginBtn")) document.getElementById("loginBtn").style.display = 'block';
    if (document.getElementById("logoutBtn")) document.getElementById("logoutBtn").style.display = 'none';
    if (document.getElementById("headerUserBadge")) document.getElementById("headerUserBadge").style.display = 'none';
}

function showLoggedInState(user) {
    if (document.getElementById("loginBtn")) document.getElementById("loginBtn").style.display = 'none';
    if (document.getElementById("logoutBtn")) document.getElementById("logoutBtn").style.display = 'block';
    if (document.getElementById("headerUserBadge")) {
        document.getElementById("headerUserBadge").style.display = 'flex';
        document.getElementById("headerUserPhoto").src = (user.photo && user.photo !== "") ? user.photo : 'logo.png';
        document.getElementById("headerUserName").innerText = user.name || user.username;
    }
}

function renderUsers(users, currentUser, searchTerm = '') {
    const hodList = document.getElementById("hodDetailsList");
    const staffList = document.getElementById("allStaffList");

    if (!hodList || !staffList) return;

    const lowerCaseSearchTerm = searchTerm.toLowerCase();

    let hodHtml = '';
    let staffHtml = '';

    users.forEach(u => {
        const photo = (u.photo && u.photo !== "") ? u.photo : 'logo.png'; // photo URLs are safe
        const name = escapeHtml(u.name || u.username);
        const designation = escapeHtml(u.designation || 'Staff');
        const regid = u.regid ? ('ID: ' + escapeHtml(u.regid)) : '';
        const currentClassText = u.currentClass ? `<p class="card-status in-class">📍 In Class: ${escapeHtml(u.currentClass)}</p>` : `<p class="card-status free">📍 Free / Cabin</p>`;

        const cardHtml = `
        <div class="card staff-card" onclick="viewSingleStaff('${u.username}')">
            <img src="${photo}" class="staff-card-img" alt="Staff photo">
            <h3 class="staff-card-name">${name}</h3>
            <p class="staff-card-designation">${designation}</p>
            <p class="staff-card-regid">${regid}</p>
            ${currentClassText}
        </div>`;

        if (u.role === "HOD") {
            hodHtml += cardHtml;
        } else if (u.role === "Staff") {
            if (searchTerm) { // Search logic
                const isMatch = name.toLowerCase().includes(lowerCaseSearchTerm) ||
                                designation.toLowerCase().includes(lowerCaseSearchTerm) ||
                                (u.regid && u.regid.toLowerCase().includes(lowerCaseSearchTerm));
                
                if (!isMatch) return; // Skip if it doesn't match search
            }
            staffHtml += cardHtml;
        }
    });

    hodList.innerHTML = hodHtml;
    staffList.innerHTML = staffHtml;

    document.getElementById("hod-details-container").style.display = hodHtml ? 'block' : 'none';
    document.getElementById("all-staff-container").style.display = staffHtml ? 'block' : 'none';

    if (currentUser) {
        viewSingleStaff(currentUser, true);

        // Show 'Create Staff' button if the logged-in user is HOD
        const loggedInUser = users.find(u => u.username === currentUser);
        const createBtn = document.getElementById('createStaffBtn');
        if (loggedInUser && loggedInUser.role === 'HOD' && createBtn) {
            createBtn.style.display = 'block';
        }
    }
}

function renderStaffDashboard(user) {
    // Hide all list containers
    document.getElementById("hod-details-container").style.display = 'none';
    document.getElementById("all-staff-container").style.display = 'none';

    // Show only the logged-in staff's profile
    viewSingleStaff(user.username, true);

    // Hide the general department info cards to focus on the user's profile
    const deptInfo = document.querySelector('.department:has(.card:not(.staff-card))');
    if (deptInfo) {
        deptInfo.style.display = 'none';
    }
}

function renderNote(note) {
    const display = document.getElementById("savedNoteDisplay");
    const input = document.getElementById("noteInput");

    if (!display || !input) return;

    if (!note || !note.text) {
        display.style.display = 'none';
        display.innerHTML = '';
        input.value = '';
        return;
    }

    const safeNoteHtml = escapeHtml(note.text).replace(/\n/g, '<br>');
    display.innerHTML = `<strong style="color:#0b4f8a; font-size: 14px;">🕒 Last Updated: ${escapeHtml(note.timestamp)}</strong><hr style="border: 0; border-top: 1px solid #eee; margin: 10px 0;"><span style="font-family: inherit;">${safeNoteHtml}</span>`;
    display.style.display = 'block';
    input.value = note.text;
}

window.onload = async function () {
    const currentUser = localStorage.getItem("currentUser");

    if (!currentUser) {
        showLoginState();
        return;
    }

    try {
        appUsers = db.getUsers().users || [];
        appNote = db.getNotes().notes[0] || null;

        const loggedInUser = appUsers.find(u => u.username === currentUser) || null;

        if (!loggedInUser) {
            localStorage.removeItem("currentUser");
            showLoginState();
            return;
        }

        showLoggedInState(loggedInUser);
        renderNote(appNote);

        if (loggedInUser.role === 'HOD') {
            renderUsers(appUsers, currentUser);
        } else {
            renderStaffDashboard(loggedInUser);
        }

        const searchInput = document.getElementById('staffSearchInput');
        if (searchInput) {
            searchInput.addEventListener('input', () => renderUsers(appUsers, currentUser, searchInput.value));
        }

        // Add event listener for the create staff form
        const createStaffForm = document.getElementById('createStaffForm');
        if (createStaffForm) {
            createStaffForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                await createNewStaffAccount();
            });
        }



        // animate elements into view with a small stagger
        try {
            animateElements();
        } catch (err) {
            // ignore animation errors
        }
    } catch (error) {
        console.error(error);
        showLoginState();
        showNotification("Unable to load data from the backend.", "error");
    }
};

function animateElements() {
    const elems = Array.from(document.querySelectorAll('.banner, .card, .profile-card, .profile-box'));
    elems.forEach((el, idx) => {
        setTimeout(() => {
            el.classList.add('visible');
            if (el.classList.contains('profile-card') || el.classList.contains('profile-box')) {
                const img = el.querySelector('.profile-image') || document.getElementById('previewImage');
                if (img) img.classList.add('loaded');
            }
        }, 120 * idx);
    });
}

async function logoutUser() {
    const confirmed = await showConfirmationModal("Are you sure you want to logout?", "Logout");
    if (confirmed) {
        localStorage.removeItem("currentUser");
        showNotification("Logout Successful.", "success");
        location.reload();
    }
}

async function saveNote() {
    const noteInput = document.getElementById("noteInput").value;
    const display = document.getElementById("savedNoteDisplay");

    if (noteInput.trim() === "") {
        display.style.display = 'none';
        showNotification("Note cleared successfully!", "info");
        return;
    }

    const now = new Date();
    const formattedDate = now.toLocaleString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });

    try {
        const data = db.saveNote({ text: noteInput, timestamp: formattedDate });
        appNote = data.note;
        renderNote(appNote);
        document.getElementById("noteInput").value = ""; // Clear the textarea after saving
        showNotification("Note saved successfully!", "success");
    } catch (error) {
        console.error(error);
        showNotification("Unable to save note.", "error");
    }
}

async function resetStaffPassword(staffUsername) {
    const currentUser = localStorage.getItem("currentUser");
    if (!currentUser) {
        showNotification("You must be logged in as HOD.", "error");
        return;
    }

    const confirmed = await showConfirmationModal(`Are you sure you want to reset the password for ${staffUsername}? Their new password will be 'password123'.`, "Reset Password");
    if (!confirmed) {
        return;
    }

    try {
        db.saveProfile({ username: staffUsername, password: 'password123' });
        showNotification("Password reset successfully to 'password123'.", "success");
    } catch (error) {
        showNotification("Failed to reset password.", "error");
    }
}

async function deleteStaffAccount(staffUsername) {
    const currentUser = localStorage.getItem("currentUser");
    if (!currentUser) {
        showNotification("You must be logged in as HOD.", "error");
        return;
    }

    const confirmed = await showConfirmationModal(`Are you sure you want to permanently delete the account for ${staffUsername}? This action cannot be undone.`, "Delete Account");
    if (!confirmed) {
        return;
    }

    try {
        db.deleteUser(staffUsername);
        showNotification("Account deleted successfully.", "success");
        location.reload(); // Reload to reflect the change
    } catch (error) {
        showNotification("Failed to delete account.", "error");
    }
}

function viewSingleStaff(username, preventScroll = false) {
    const currentUser = localStorage.getItem("currentUser");
    const user = appUsers.find(u => u.username === username);

    if (user && document.getElementById("singleStaffCard")) {
        const photo = (user.photo && user.photo !== "") ? user.photo : 'logo.png';
        const name = user.name || user.username;
        const designation = escapeHtml(user.designation || 'Staff');
        const department = escapeHtml(user.department || 'Computer Science Engineering');
        const regid = user.regid ? ('Register ID : ' + escapeHtml(user.regid)) : 'Register ID';
        const currentClassText = user.currentClass ? `<p style="margin:10px 0; padding: 10px; background: #ffeeba; color: #856404; font-weight: bold; border-radius: 6px; display: inline-block;">📍 Currently in: ${escapeHtml(user.currentClass)}</p>` : `<p style="margin:10px 0; padding: 10px; background: #d4edda; color: #155724; font-weight: bold; border-radius: 6px; display: inline-block;">📍 Free / Cabin</p>`;

        const headerText = username === currentUser ? "Your Profile" : "Selected Staff Profile";
        const header = document.getElementById("singleStaffHeader");
        if (header) {
            header.innerText = headerText;
        }

        const loggedInUser = appUsers.find(u => u.username === currentUser);
        const isHodViewing = loggedInUser && loggedInUser.role === 'HOD';
        const adminButtons = isHodViewing
            ? `<div style="margin-top: 20px; border-top: 1px solid #eee; padding-top: 20px;">
                 <button onclick="resetStaffPassword('${escapeHtml(user.username)}')" class="admin-action-btn reset-pass-btn">Reset Password</button>
                 <button onclick="deleteStaffAccount('${escapeHtml(user.username)}')" class="admin-action-btn delete-user-btn">Delete Account</button>
               </div>`
            : '';

        document.getElementById("singleStaffCard").innerHTML = `
            <img src="${photo}" alt="Profile Image" style="width:150px; height:150px; border-radius:50%; object-fit:cover; border:5px solid #0b4f8a; margin-bottom:15px;">
            <h2 style="color:#003366; margin-bottom:8px;">${name}</h2>
            <h3 style="color:#666; margin-bottom:8px;">${regid}</h3>
            <p style="margin:6px 0; color:#444;">${designation}</p>
            <p style="margin:6px 0; color:#444;">${department}</p>
            <br>
            ${currentClassText}
            <br><br>
            ${user.email ? `<p style="margin:6px 0; color:#444;">Email: ${escapeHtml(user.email)}</p>` : ''}
            ${user.phone ? `<p style="margin:6px 0; color:#444;">Phone: ${escapeHtml(user.phone)}</p>` : ''}
            ${adminButtons}
        `;

        document.getElementById("single-staff-container").style.display = 'block';

        if (!preventScroll) {
            document.getElementById("single-staff-container").scrollIntoView({ behavior: 'smooth' });
        }
    }
}

function openCreateStaffModal() {
    const modal = document.getElementById('createStaffModal');
    if (modal) {
        modal.style.display = 'block';
    }
}

function closeCreateStaffModal() {
    const modal = document.getElementById('createStaffModal');
    if (modal) {
        modal.style.display = 'none';
        document.getElementById('createStaffForm').reset();
    }
}

function validateCreateStaffForm() {
    let isValid = true;
    const username = document.getElementById('newStaffUsername').value.trim();
    const name = document.getElementById('newStaffName').value.trim();

    if (!username) {
        showValidationError('newStaffUsername', 'Username is required.');
        isValid = false;
    } else {
        clearValidationError('newStaffUsername');
    }

    if (!name) {
        showValidationError('newStaffName', 'Full Name is required.');
        isValid = false;
    } else {
        clearValidationError('newStaffName');
    }
    return isValid;
}

async function createNewStaffAccount() {
    const currentUser = localStorage.getItem("currentUser");
    if (!currentUser) {
        showNotification("You must be logged in as HOD.", "error");
        return;
    }

    const staffInfo = {
        username: document.getElementById('newStaffUsername').value.trim(),
        name: document.getElementById('newStaffName').value.trim(),
        regid: document.getElementById('newStaffRegId').value.trim(),
        designation: document.getElementById('newStaffDesignation').value.trim()
    };

    if (!validateCreateStaffForm()) {
        return;
    }

    try {
        db.saveProfile(staffInfo);
        showNotification("Account created successfully!", "success");
        closeCreateStaffModal();
        location.reload(); // Reload to show the new user
    } catch (error) {
        showNotification("Failed to create account.", "error");
    }
}