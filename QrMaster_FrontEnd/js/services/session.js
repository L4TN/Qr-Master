class SessionService {
    static setUser(userData) {
        localStorage.setItem('currentUser', JSON.stringify(userData));
    }

    static getUser() {
        const userData = localStorage.getItem('currentUser');
        return userData ? JSON.parse(userData) : null;
    }

    static clear() {
        localStorage.removeItem('currentUser');
    }

    static isLoggedIn() {
        return !!this.getUser();
    }

    static getUserRole() {
        const user = this.getUser();
        return user?.Cargo || user?.cargo; // Compatibilidade com diferentes formatos
    }
}

export default SessionService;
