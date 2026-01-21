// auth-service.js
import API_CONFIG from './config.js';

class AuthService {
    constructor() {
        this.currentUser = null;
        this.token = localStorage.getItem('authToken');
        this.user = JSON.parse(localStorage.getItem('user') || 'null');
    }

    // Register new user
    async register(userData) {
        try {
            const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.USERS}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(userData)
            });

            if (!response.ok) {
                throw new Error('Registration failed');
            }

            const user = await response.json();
            await this.login(userData.email, userData.password);
            return { success: true, user };
        } catch (error) {
            console.error('Registration error:', error);
            return { success: false, message: error.message };
        }
    }

    // Login user
    async login(email, password) {
        try {
            const response = await fetch(`${API_CONFIG.BASE_URL}/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });

            if (!response.ok) {
                throw new Error('Login failed');
            }

            const data = await response.json();
            this.token = data.token;
            this.user = data.user;
            
            // Save to localStorage
            localStorage.setItem('authToken', this.token);
            localStorage.setItem('user', JSON.stringify(this.user));
            
            return { success: true, user: this.user };
        } catch (error) {
            console.error('Login error:', error);
            return { success: false, message: 'Invalid email or password' };
        }
    }

    // Logout user
    logout() {
        this.token = null;
        this.user = null;
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
        localStorage.removeItem('currentTripId');
        localStorage.removeItem('tripData');
        
        // Redirect to login page
        window.location.href = 'login.html';
    }

    // Check if user is authenticated
    isAuthenticated() {
        return !!this.token && !!this.user;
    }

    // Get current user
    getCurrentUser() {
        return this.user;
    }

    // Get auth token
    getToken() {
        return this.token;
    }

    // Update user profile
    async updateProfile(userData) {
        try {
            if (!this.isAuthenticated()) {
                throw new Error('Not authenticated');
            }

            const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.USER_PROFILE.replace(':id', this.user.id)}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.token}`
                },
                body: JSON.stringify(userData)
            });

            if (!response.ok) {
                throw new Error('Update failed');
            }

            const updatedUser = await response.json();
            this.user = updatedUser;
            localStorage.setItem('user', JSON.stringify(this.user));
            
            return { success: true, user: updatedUser };
        } catch (error) {
            console.error('Update profile error:', error);
            return { success: false, message: error.message };
        }
    }

    // Change password
    async changePassword(currentPassword, newPassword) {
        try {
            const response = await fetch(`${API_CONFIG.BASE_URL}/change-password`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.token}`
                },
                body: JSON.stringify({ currentPassword, newPassword })
            });

            if (!response.ok) {
                throw new Error('Password change failed');
            }

            return { success: true, message: 'Password changed successfully' };
        } catch (error) {
            console.error('Change password error:', error);
            return { success: false, message: error.message };
        }
    }

    // Forgot password
    async forgotPassword(email) {
        try {
            const response = await fetch(`${API_CONFIG.BASE_URL}/forgot-password`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email })
            });

            if (!response.ok) {
                throw new Error('Password reset request failed');
            }

            return { success: true, message: 'Reset instructions sent to email' };
        } catch (error) {
            console.error('Forgot password error:', error);
            return { success: false, message: error.message };
        }
    }

    // Reset password
    async resetPassword(token, newPassword) {
        try {
            const response = await fetch(`${API_CONFIG.BASE_URL}/reset-password`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ token, newPassword })
            });

            if (!response.ok) {
                throw new Error('Password reset failed');
            }

            return { success: true, message: 'Password reset successfully' };
        } catch (error) {
            console.error('Reset password error:', error);
            return { success: false, message: error.message };
        }
    }
}

export default new AuthService();