/* ==========================================
   CSE Department Management System
   mock-db.js - localStorage based mock database
========================================== */

const DB_KEY_USERS = 'cse_app_users';
const DB_KEY_NOTES = 'cse_app_notes';

const db = {
    /**
     * Initializes the database with default data if it's empty.
     */
    init: () => {
        if (!localStorage.getItem(DB_KEY_USERS)) {
            const defaultUsers = [
                {
                    username: "hod_cse",
                    password: "password123",
                    name: "Dr. S. Senthil Kumar",
                    role: "HOD",
                    designation: "Head of Department (HOD)",
                    department: "Computer Science Engineering",
                    regid: "MECSE001",
                    photo: "logo.png",
                    email: "hod.cse@mahendratech.org",
                    phone: "9876543210",
                    currentClass: ""
                },
                {
                    username: "staff_01",
                    password: "password123",
                    name: "Prof. Priya Sharma",
                    role: "Staff",
                    designation: "Assistant Professor",
                    department: "Computer Science Engineering",
                    regid: "MECSE002",
                    photo: "",
                    email: "priya.s@mahendratech.org",
                    phone: "9123456789",
                    currentClass: "3rd Year Lab"
                }
            ];
            localStorage.setItem(DB_KEY_USERS, JSON.stringify(defaultUsers));
        }

        if (!localStorage.getItem(DB_KEY_NOTES)) {
            const defaultNote = {
                text: "Welcome to the CSE Department Management System. This is a default announcement.",
                timestamp: new Date().toLocaleString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
            };
            localStorage.setItem(DB_KEY_NOTES, JSON.stringify([defaultNote]));
        }
    },

    /**
     * Simulates user login.
     * @param {string} username
     * @param {string} password
     * @returns {{success: boolean, user?: object, message?: string}}
     */
    login: (username, password) => {
        const users = JSON.parse(localStorage.getItem(DB_KEY_USERS)) || [];
        const user = users.find(u => u.username === username && u.password === password);
        if (user) {
            return { success: true, user };
        }
        return { success: false, message: "Invalid username or password." };
    },

    /**
     * Retrieves all users.
     * @returns {{users: Array<object>}}
     */
    getUsers: () => ({ users: JSON.parse(localStorage.getItem(DB_KEY_USERS)) || [] }),

    /**
     * Retrieves a single user profile.
     * @param {string} username
     * @returns {{user: object | null}}
     */
    getProfile: (username) => {
        const users = JSON.parse(localStorage.getItem(DB_KEY_USERS)) || [];
        const user = users.find(u => u.username === username);
        return { user: user || null };
    },

    /**
     * Saves a user profile (creates or updates).
     * @param {object} userData
     * @returns {{success: boolean, user: object}}
     */
    saveProfile: (userData) => {
        let users = JSON.parse(localStorage.getItem(DB_KEY_USERS)) || [];
        const userIndex = users.findIndex(u => u.username === userData.username);

        // If creating a new user, check if username already exists
        if (userIndex === -1 && users.some(u => u.username === userData.username)) {
            return { success: false, message: "Username already exists. Please choose another one." };
        }

        if (userIndex > -1) {
            // Preserve password when updating profile
            const existingPassword = users[userIndex].password;
            users[userIndex] = { ...users[userIndex], ...userData, password: userData.password || existingPassword };
        } else {
            // Creating a new user, ensure all necessary fields are there
            const newUser = { photo: '', currentClass: '', department: 'Computer Science Engineering', ...userData };
            users.push(newUser);
        }

        localStorage.setItem(DB_KEY_USERS, JSON.stringify(users));
        return { success: true, user: userData };
    },

    /**
     * Changes a user's password.
     * @param {string} username
     * @param {string} oldPassword
     * @param {string} newPassword
     * @returns {{success: boolean, message?: string}}
     */
    changePassword: (username, oldPassword, newPassword) => {
        let users = JSON.parse(localStorage.getItem(DB_KEY_USERS)) || [];
        const userIndex = users.findIndex(u => u.username === username);

        if (userIndex === -1) return { success: false, message: "User not found." };
        if (users[userIndex].password !== oldPassword) return { success: false, message: "Incorrect old password." };

        users[userIndex].password = newPassword;
        localStorage.setItem(DB_KEY_USERS, JSON.stringify(users));
        return { success: true, message: "Password changed successfully." };
    },

    /**
     * Resets a password if username and regid match.
     * @param {string} username
     * @param {string} regid
     * @param {string} newPassword
     * @returns {{success: boolean, message: string}}
     */
    forgotPassword: (username, regid, newPassword) => {
        let users = JSON.parse(localStorage.getItem(DB_KEY_USERS)) || [];
        const userIndex = users.findIndex(u => u.username === username && u.regid === regid);

        if (userIndex === -1) return { success: false, message: "Username or Register ID is incorrect." };

        users[userIndex].password = newPassword;
        localStorage.setItem(DB_KEY_USERS, JSON.stringify(users));
        return { success: true, message: "Password has been reset successfully." };
    },

    /**
     * Deletes a user account.
     * @param {string} username
     */
    deleteUser: (username) => {
        let users = JSON.parse(localStorage.getItem(DB_KEY_USERS)) || [];
        users = users.filter(u => u.username !== username);
        localStorage.setItem(DB_KEY_USERS, JSON.stringify(users));
    },

    /**
     * Retrieves all notes.
     * @returns {{notes: Array<object>}}
     */
    getNotes: () => ({ notes: JSON.parse(localStorage.getItem(DB_KEY_NOTES)) || [] }),

    /**
     * Saves a note.
     * @param {object} noteData
     * @returns {{success: boolean, note: object}}
     */
    saveNote: (noteData) => {
        localStorage.setItem(DB_KEY_NOTES, JSON.stringify([noteData]));
        return { success: true, note: noteData };
    }
};

// Initialize the DB on script load
db.init();