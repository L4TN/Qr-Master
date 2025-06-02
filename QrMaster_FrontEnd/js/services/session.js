export const SessionService = {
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
        const user = this.getUser();
        return user?.Cargo || user?.cargo; // Compatibility with different formats
    }
};
