const SessionService = {
    setUser(userData) {
        localStorage.setItem('currentUser', JSON.stringify(userData));
    },

    getUser() {
        const userData = localStorage.getItem('currentUser');
        return userData ? JSON.parse(userData) : null;
    },

    clear() {
        localStorage.removeItem('currentUser');
    },

    isLoggedIn() {
        return !!this.getUser();
    },

    getUserRole() {
        debugger;

        const user = this.getUser();
        return user?.tipo || user?.tipo; // Compatibility with different formats
    }
};

export { SessionService };

// Also make it available globally for non-module scripts
window.SessionService = SessionService;
