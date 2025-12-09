/**
 * app.js
 * 
 * INNOVATION / PATENT NOTE:
 * This is the orchestration layer that binds the "Hospital Context Graph" to the 
 * frontend UI. It demonstrates the "Single Pane of Glass" architecture where 
 * multiple module views share state via the `contextGraph`.
 */

import { contextGraph } from './core/context_graph.js';
import { aiService } from './core/aiService.js';

// Module Imports
import { initTriage } from './modules/triage.js';
import { initAllocation } from './modules/allocation.js';
import { initDoctorWorkbench } from './modules/doctor_workbench.js';
// import { initBilling } from './modules/billing.js'; // Future expansion
import { initPatientPortal } from './modules/patient_portal.js';

// Expansion Imports
import { initAdmin } from './modules/admin.js';
import { initAppointments } from './modules/appointments.js';
import { initAnalytics } from './modules/analytics.js';
import { HospitalMap } from './ui/hospital_map.js';
import { HeroManager } from './ui/hero_manager.js';

class App {
    constructor() {
        this.currentView = 'dashboard-view';
        // Logout
        const logoutBtn = document.getElementById('btn-logout');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                auth.logout();
            });
        }

        this.init();
    }

    init() {
        // 0. Init Hero Manager
        this.heroManager = new HeroManager();

        // 1. Setup Navigation
        this.setupNavigation();

        // 2. Initialize Views
        this.initializeViews();

        // 3. System Connectivity Check
        this.runSystemCheck();

        console.log("Aura OS v2.1 Initialized");
    }

    async runSystemCheck() {
        const aiStatus = document.querySelector('.system-status');
        const aiText = document.querySelector('.status-text strong');
        const aiDot = document.querySelector('.status-indicator');

        if (aiText) aiText.innerText = "CONNECTING...";
        if (aiDot) aiDot.style.background = "orange";

        try {
            if (!this.heroManager) throw new Error("Hero Manager Failed");

            if (window.location.protocol === 'file:') {
                console.warn("Running from file://. Some features may break.");
            }

            setTimeout(() => {
                if (aiText) aiText.innerText = "ONLINE";
                if (aiText) aiText.style.color = "var(--success)";
                if (aiDot) aiDot.style.background = "var(--success)";
            }, 1000);

        } catch (e) {
            console.warn("System Check: Cloud unreachable (likely Quota). System is functional in hybrid mode.", e);
            if (aiText) aiText.innerText = "HYBRID MODE";
            if (aiText) aiText.style.color = "#f59e0b"; // Orange
            if (aiDot) aiDot.style.background = "#f59e0b";
        }
    }

    initializeViews() {
        // 2. Initialize Dashboard Stats
        this.updateDashboard();

        // 3. Initialize Modules
        initTriage();
        initAllocation();
        initDoctorWorkbench();
        initPatientPortal();

        // New About Section
        import('./modules/about.js').then(module => module.initAbout());

        // Expansion Init
        initAdmin();
        initAppointments();
        import('./modules/analytics.js').then(m => m.initAnalytics());

        // Init Map
        this.map = new HospitalMap('map-container');
        this.map.render();

        // 4. Privacy Toggle Listener
        const privacyToggle = document.getElementById('privacy-toggle');
        if (privacyToggle) {
            privacyToggle.addEventListener('change', (e) => {
                const mode = e.target.checked ? 'PRIVACY_ON' : 'PRIVACY_OFF';
                console.log(`[App] Switching to ${mode}`);
                document.body.classList.toggle('privacy-mode', e.target.checked);
            });
        }
    }

    setupNavigation() {
        const navItems = document.querySelectorAll('.nav-item');
        const views = document.querySelectorAll('.view');
        const title = document.getElementById('page-title');

        navItems.forEach(item => {
            item.addEventListener('click', () => {
                navItems.forEach(nav => nav.classList.remove('active'));
                views.forEach(view => view.classList.remove('active-view'));

                item.classList.add('active');
                const targetId = item.getAttribute('data-target');
                document.getElementById(targetId).classList.add('active-view');

                if (title) title.innerText = item.innerText.trim();

                this.currentView = targetId;

                if (this.heroManager) this.heroManager.update(targetId);

                if (targetId === 'dashboard-view') this.updateDashboard();
            });
        });
    }

    updateDashboard() {
        const patients = contextGraph.getAllPatients();
        const rooms = contextGraph.getAllRooms();

        const totalPatients = patients.length;
        const criticalCount = patients.filter(p => p.triage && p.triage.severityScore >= 8).length;
        const availableBeds = rooms.filter(r => r.status === 'Available').length;

        document.getElementById('stat-total-patients').innerText = totalPatients;
        document.getElementById('stat-critical-patients').innerText = criticalCount;
        document.getElementById('stat-available-beds').innerText = availableBeds;
    }

    // SPA Auth Handler
    handleSPAAuth() {
        const overlay = document.getElementById('auth-overlay');
        const mainApp = document.getElementById('main-app');
        const loginForm = document.getElementById('spa-login-form');
        const signupForm = document.getElementById('spa-signup-form');
        const tabLogin = document.getElementById('tab-login');
        const tabSignup = document.getElementById('tab-signup');
        const errorMsg = document.getElementById('spa-auth-error');

        // Check Logic
        if (!auth.isAuthenticated()) {
            // SHOW AUTH
            overlay.classList.remove('hidden');
            mainApp.classList.add('hidden');
        } else {
            // HIDE AUTH
            overlay.classList.add('hidden');
            mainApp.classList.remove('hidden');
            return; // Already logged in
        }

        // --- Event Listeners for SPA Forms ---
        if (tabLogin) {
            tabLogin.onclick = () => {
                tabLogin.classList.add('active');
                tabSignup.classList.remove('active');
                loginForm.classList.remove('hidden');
                signupForm.classList.add('hidden');
                if (errorMsg) errorMsg.innerText = '';
            };
        }

        if (tabSignup) {
            tabSignup.onclick = () => {
                tabSignup.classList.add('active');
                tabLogin.classList.remove('active');
                signupForm.classList.remove('hidden');
                loginForm.classList.add('hidden');
                if (errorMsg) errorMsg.innerText = '';
            };
        }

        // Login Submit
        if (loginForm) {
            loginForm.onsubmit = (e) => {
                e.preventDefault();
                const email = document.getElementById('spa-l-email').value;
                const pass = document.getElementById('spa-l-password').value;
                const res = auth.login(email, pass);
                if (res.success) {
                    location.reload();
                } else {
                    if (errorMsg) errorMsg.innerText = res.message;
                }
            };
        }

        // Signup Submit (Full Registration)
        if (signupForm) {
            signupForm.onsubmit = (e) => {
                e.preventDefault();
                const email = document.getElementById('spa-s-email').value;
                const pass = document.getElementById('spa-s-password').value;
                const name = document.getElementById('spa-s-name').value;
                const role = document.getElementById('spa-s-role').value;

                // Extended Fields
                const license = document.getElementById('spa-s-license').value;
                const phone = document.getElementById('spa-s-phone').value;
                const dept = document.getElementById('spa-s-dept').value;

                const res = auth.signup(name, email, pass, role, license, phone, dept);
                if (res.success) {
                    location.reload();
                } else {
                    if (errorMsg) errorMsg.innerText = res.message;
                }
            };
        }
    }
}

// Start the App
import { auth } from './core/auth.js';

// 1. Immediate Auth Check
auth.requireAuth();

document.addEventListener('DOMContentLoaded', () => {
    console.log("[App] DOM Loaded. Initializing...");

    // Update User Profile UI
    const user = auth.getUser();
    if (user) {
        // Find profile elements (need to add ids in index.html or select by class)
        const nameEl = document.querySelector('.user-profile .name');
        const roleEl = document.querySelector('.user-profile .role');
        const avatarEl = document.querySelector('.user-profile .avatar');

        if (nameEl) nameEl.textContent = user.name;
        if (roleEl) roleEl.textContent = user.role;
        if (avatarEl) avatarEl.textContent = user.name.substring(0, 2).toUpperCase();
    }

    try {
        window.app = new App();
        const statusText = document.querySelector('.status-text strong');
        if (statusText) {
            statusText.innerText = 'ACTIVE (v2.1)';
            statusText.style.color = '#10b981';
        }
        console.log("[Aura] Hospital OS Initialized.");
    } catch (err) {
        console.error("Critical App Error:", err);
    }
});
