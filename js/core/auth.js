/**
 * auth.js
 * Manages user sessions and local authentication (Mock/Demo).
 */

const USERS_KEY = 'zk_hospital_users';
const SESSION_KEY = 'zk_hospital_session';

export const auth = {
    /**
     * Initialize default admin if no users exist
     */
    init: () => {
        let users = {};
        try {
            users = JSON.parse(localStorage.getItem(USERS_KEY) || '{}');
            // Migration check: if users is array, convert to object
            if (Array.isArray(users)) {
                console.log("[Auth] Migrating users from Array to Object...");
                const userObj = {};
                users.forEach(u => userObj[u.email] = u);
                users = userObj;
                localStorage.setItem(USERS_KEY, JSON.stringify(users));
            }
        } catch (e) {
            console.error("Auth init error:", e);
            users = {};
        }

        if (Object.keys(users).length === 0) {
            // Seed Admin
            const adminUser = {
                id: 'admin_001',
                name: 'Dr. Zille Kibriya',
                email: 'admin@zkhospital.com',
                password: 'admin', // Demo password
                role: 'Chief Architect'
            };
            users[adminUser.email] = adminUser;
            localStorage.setItem(USERS_KEY, JSON.stringify(users));
            console.log("[Auth] Seeded default admin user.");
        }
    },

    /**
     * Signup a new user
     */
    signup: (name, email, password, role, license, phone, dept, extraData = {}) => {
        const users = JSON.parse(localStorage.getItem(USERS_KEY) || '{}');

        if (users[email]) {
            return { success: false, message: 'User already exists!' };
        }

        const newUser = {
            id: 'user_' + Date.now(),
            name,
            email,
            password, // In a real app, hash this!
            role,
            license,
            phone,
            dept,
            ...extraData // Store age, gender etc
        };

        users[email] = newUser;
        localStorage.setItem(USERS_KEY, JSON.stringify(users));

        // Auto login
        const sessionUser = { ...newUser };
        delete sessionUser.password;
        localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));

        return { success: true };
    },

    /**
     * Authenticate user
     */
    login: (email, password) => {
        const users = JSON.parse(localStorage.getItem(USERS_KEY) || '{}');
        const user = users[email];

        if (user && user.password === password) {
            auth.createSession(user);
            return { success: true };
        } else {
            return { success: false, message: "Invalid credentials." };
        }
    },

    /**
     * Create active session
     */
    createSession: (user) => {
        const session = {
            userId: user.id,
            name: user.name,
            role: user.role,
            token: 'mock_token_' + Date.now()
        };
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    },

    /**
     * Logout
     */
    logout: () => {
        localStorage.removeItem(SESSION_KEY);
        // Determine where to redirect based on history or default
        // For now, reload or go to login
        window.location.href = 'login.html';
    },

    /**
     * Check if user is logged in
     */
    isAuthenticated: () => {
        return !!localStorage.getItem(SESSION_KEY);
    },

    /**
     * Get current user info
     */
    getUser: () => {
        return JSON.parse(localStorage.getItem(SESSION_KEY));
    },

    /**
     * Guard a page (redirect if not logged in)
     */
    requireAuth: () => {
        if (!auth.isAuthenticated()) {
            window.location.href = 'login.html';
        }
    }
};

// Auto-init
auth.init();
