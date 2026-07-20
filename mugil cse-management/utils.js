/* ==========================================
   CSE Department Management System
   utils.js - Shared utility functions
========================================== */

function escapeHtml(text) {
    return String(text)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/**
 * Displays a toast notification.
 * @param {string} message - The message to display.
 * @param {string} type - 'success', 'error', or 'info'.
 */
function showNotification(message, type = 'info') {
    let container = document.getElementById('notification-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'notification-container';
        document.body.appendChild(container);
    }

    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;

    container.appendChild(notification);

    setTimeout(() => {
        notification.classList.add('visible');
    }, 10);

    setTimeout(() => {
        notification.classList.remove('visible');
        notification.addEventListener('transitionend', () => notification.remove());
    }, 4000);
}

/**
 * Shows a validation error message for a form field.
 * @param {string} inputId - The ID of the input element.
 * @param {string} message - The error message to display.
 */
function showValidationError(inputId, message) {
    const input = document.getElementById(inputId);
    if (!input) return;

    let errorEl = document.getElementById(`${inputId}-error`);
    if (!errorEl) {
        errorEl = document.createElement('div');
        errorEl.id = `${inputId}-error`;
        errorEl.className = 'validation-error';
        // Insert after the input's parent if it's in a special container like .input-box
        const parent = input.closest('.input-box') || input.parentNode;
        parent.parentNode.insertBefore(errorEl, parent.nextSibling);
    }

    errorEl.textContent = message;
    input.classList.add('is-invalid');
}

/**
 * Clears a validation error message for a form field.
 * @param {string} inputId - The ID of the input element.
 */
function clearValidationError(inputId) {
    const input = document.getElementById(inputId);
    const errorEl = document.getElementById(`${inputId}-error`);
    if (errorEl) errorEl.textContent = '';
    if (input) input.classList.remove('is-invalid');
}
/**
 * Displays a custom confirmation modal.
 * @param {string} message - The message to display in the modal.
 * @param {string} [title='Confirm Action'] - The title of the modal.
 * @returns {Promise<boolean>} - A promise that resolves to true if confirmed, false if canceled.
 */
function showConfirmationModal(message, title = 'Confirm Action') {
    return new Promise((resolve) => {
        const modal = document.getElementById('confirmationModal');
        const titleEl = document.getElementById('confirmationModalTitle');
        const messageEl = document.getElementById('confirmationModalMessage');
        const confirmBtn = document.getElementById('confirmationModalConfirm');
        const cancelBtn = document.getElementById('confirmationModalCancel');

        if (!modal || !titleEl || !messageEl || !confirmBtn || !cancelBtn) {
            // Fallback to native confirm if modal elements are not found
            resolve(confirm(message));
            return;
        }

        titleEl.textContent = title;
        messageEl.textContent = message;
        modal.style.display = 'block';

        const close = (result) => {
            modal.style.display = 'none';
            resolve(result);
        };

        confirmBtn.onclick = () => close(true);
        cancelBtn.onclick = () => close(false);
    });
}

/**
 * Manages the theme (dark/light mode).
 */
function setupTheme() {
    const toggleButton = document.getElementById('theme-toggle');
    const sunIcon = '☀️';
    const moonIcon = '🌙';

    // Function to apply the theme
    const applyTheme = (theme) => {
        if (theme === 'dark') {
            document.body.classList.add('dark-mode');
            if (toggleButton) toggleButton.innerHTML = sunIcon;
        } else {
            document.body.classList.remove('dark-mode');
            if (toggleButton) toggleButton.innerHTML = moonIcon;
        }
    };

    // Apply the saved theme on load
    const currentTheme = localStorage.getItem('theme') || 'light';
    applyTheme(currentTheme);

    // Add click listener to the toggle button
    if (toggleButton) {
        toggleButton.addEventListener('click', () => {
            const newTheme = document.body.classList.contains('dark-mode') ? 'light' : 'dark';
            localStorage.setItem('theme', newTheme);
            applyTheme(newTheme);
        });
    }
}

// Initialize theme setup when the script loads
setupTheme();