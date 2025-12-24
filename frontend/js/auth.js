// Authentication and login functionality
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    const loginScreen = document.getElementById('loginScreen');
    const scannerScreen = document.getElementById('scannerScreen');
    const logoutBtn = document.getElementById('logoutBtn');
    const currentUserSpan = document.getElementById('currentUser');
    
    // Check for existing token
    const token = localStorage.getItem('authToken');
    if (token) {
        // Validate token (in a real app, this would verify with server)
        loginScreen.classList.remove('active');
        scannerScreen.classList.add('active');
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        currentUserSpan.textContent = user.username || 'User';
    }
    
    // Login form submission
    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        
        try {
            // In a real app, this would be an API call
            // For demo purposes, we'll simulate a login
            if ((username === 'admin' && password === 'admin123') || 
                (username === 'scanner' && password === 'scan123')) {
                
                // Simulate API response
                const mockResponse = {
                    token: 'mock_jwt_token_' + Date.now(),
                    user: {
                        username: username,
                        role: username === 'admin' ? 'admin' : 'user'
                    }
                };
                
                // Store authentication data
                localStorage.setItem('authToken', mockResponse.token);
                localStorage.setItem('user', JSON.stringify(mockResponse.user));
                
                // Switch to scanner screen
                loginScreen.classList.remove('active');
                scannerScreen.classList.add('active');
                currentUserSpan.textContent = mockResponse.user.username;
                
                // Show success message
                showNotification('Login successful! Welcome to CyberShield Scanner.', 'success');
                
                // Update quote
                updateDynamicQuote();
            } else {
                showNotification('Invalid credentials. Please try again.', 'error');
            }
        } catch (error) {
            showNotification('Login failed. Please try again.', 'error');
            console.error('Login error:', error);
        }
    });
    
    // Logout functionality
    logoutBtn.addEventListener('click', function() {
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
        scannerScreen.classList.remove('active');
        loginScreen.classList.add('active');
        document.getElementById('username').value = '';
        document.getElementById('password').value = '';
        showNotification('Logged out successfully.', 'info');
    });
    
    // Login screen quote rotation
    const loginQuote = document.getElementById('loginQuote');
    const loginQuotes = [
        '"The only truly secure system is one that is powered off, cast in a block of concrete and sealed in a lead-lined room with armed guards."',
        '"Cybersecurity is much more than a matter of IT."',
        '"There are two types of companies: those that have been hacked, and those who don\'t know they have been hacked."',
        '"Passwords are like underwear: don\'t let people see it, change it very often, and you shouldn\'t share it with strangers."',
        '"The Internet is a dangerous place. Without proper security, you\'re just waiting to be attacked."',
        '"Privacy is not something that I\'m merely entitled to, it\'s an absolute prerequisite."',
        '"Security is always excessive until it\'s not enough."',
        '"The more secure you make something, the less secure it becomes."',
        '"Hackers don\'t care about who you are. They care about what you have."',
        '"The weakest link in the security chain is the human element."'
    ];
    
    let quoteIndex = 0;
    setInterval(() => {
        loginQuote.style.opacity = '0';
        setTimeout(() => {
            quoteIndex = (quoteIndex + 1) % loginQuotes.length;
            loginQuote.textContent = loginQuotes[quoteIndex];
            loginQuote.style.opacity = '1';
        }, 500);
    }, 8000);
});

function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    // Style the notification
    notification.style.position = 'fixed';
    notification.style.top = '20px';
    notification.style.right = '20px';
    notification.style.padding = '15px 20px';
    notification.style.borderRadius = '5px';
    notification.style.zIndex = '1000';
    notification.style.fontFamily = "'Roboto Mono', monospace";
    notification.style.fontSize = '14px';
    notification.style.boxShadow = '0 5px 15px rgba(0, 0, 0, 0.5)';
    notification.style.animation = 'slideIn 0.3s ease-out';
    
    // Set colors based on type
    switch(type) {
        case 'success':
            notification.style.background = 'rgba(0, 255, 0, 0.1)';
            notification.style.border = '1px solid #00ff00';
            notification.style.color = '#00ff00';
            break;
        case 'error':
            notification.style.background = 'rgba(255, 0, 0, 0.1)';
            notification.style.border = '1px solid #ff0000';
            notification.style.color = '#ff0000';
            break;
        case 'info':
        default:
            notification.style.background = 'rgba(0, 255, 255, 0.1)';
            notification.style.border = '1px solid #00ffff';
            notification.style.color = '#00ffff';
    }
    
    // Add animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(notification);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}
// Authentication and registration functionality
document.addEventListener('DOMContentLoaded', function() {
    // Elements
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const loginScreen = document.getElementById('loginScreen');
    const scannerScreen = document.getElementById('scannerScreen');
    const logoutBtn = document.getElementById('logoutBtn');
    const currentUserSpan = document.getElementById('currentUser');
    const showRegisterLink = document.getElementById('showRegister');
    const showLoginLink = document.getElementById('showLogin');
    const loginFormContainer = document.getElementById('loginFormContainer');
    const registerFormContainer = document.getElementById('registerFormContainer');
    const regUsernameInput = document.getElementById('regUsername');
    const regPasswordInput = document.getElementById('regPassword');
    const regConfirmPasswordInput = document.getElementById('regConfirmPassword');
    const passwordStrengthBar = document.getElementById('passwordStrength');
    const passwordStrengthText = document.getElementById('passwordStrengthText');
    const usernameCheckIcon = document.getElementById('usernameCheck');
    
    // API base URL
    const API_BASE_URL = 'http://localhost:3000/api';
    
    // Check for existing token
    const token = localStorage.getItem('authToken');
    if (token) {
        // Validate token (in a real app, this would verify with server)
        loginScreen.classList.remove('active');
        scannerScreen.classList.add('active');
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        currentUserSpan.textContent = user.username || 'User';
    }
    
    // Show register form
    showRegisterLink.addEventListener('click', function(e) {
        e.preventDefault();
        loginFormContainer.classList.remove('active');
        registerFormContainer.classList.add('active');
        resetRegisterForm();
    });
    
    // Show login form
    showLoginLink.addEventListener('click', function(e) {
        e.preventDefault();
        registerFormContainer.classList.remove('active');
        loginFormContainer.classList.add('active');
        resetLoginForm();
    });
    
    // Login form submission
    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;
        
        if (!username || !password) {
            showNotification('Please enter both username and password.', 'error');
            return;
        }
        
        try {
            const response = await fetch(`${API_BASE_URL}/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, password })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                // Store authentication data
                localStorage.setItem('authToken', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                
                // Switch to scanner screen
                loginScreen.classList.remove('active');
                scannerScreen.classList.add('active');
                currentUserSpan.textContent = data.user.username;
                
                // Show success message
                showNotification('Login successful! Welcome to CyberShield Scanner.', 'success');
                
                // Update quote
                updateDynamicQuote();
            } else {
                showNotification(data.error || 'Login failed. Please try again.', 'error');
            }
        } catch (error) {
            console.error('Login error:', error);
            showNotification('Network error. Please check your connection.', 'error');
        }
    });
    
    // Register form submission
    registerForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const username = regUsernameInput.value.trim();
        const email = document.getElementById('regEmail').value.trim();
        const password = regPasswordInput.value;
        const confirmPassword = regConfirmPasswordInput.value;
        
        // Validation
        if (!username || !email || !password || !confirmPassword) {
            showNotification('All fields are required.', 'error');
            return;
        }
        
        if (password !== confirmPassword) {
            showNotification('Passwords do not match.', 'error');
            return;
        }
        
        if (password.length < 6) {
            showNotification('Password must be at least 6 characters long.', 'error');
            return;
        }
        
        if (!isValidEmail(email)) {
            showNotification('Please enter a valid email address.', 'error');
            return;
        }
        
        try {
            const response = await fetch(`${API_BASE_URL}/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, email, password })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                showNotification('Registration successful! You can now login.', 'success');
                
                // Switch to login form
                registerFormContainer.classList.remove('active');
                loginFormContainer.classList.add('active');
                
                // Pre-fill login form
                document.getElementById('username').value = username;
                document.getElementById('password').value = password;
                
                resetRegisterForm();
            } else {
                showNotification(data.error || 'Registration failed. Please try again.', 'error');
            }
        } catch (error) {
            console.error('Registration error:', error);
            showNotification('Network error. Please check your connection.', 'error');
        }
    });
    
    // Check username availability
    let usernameCheckTimeout;
    regUsernameInput.addEventListener('input', function() {
        const username = this.value.trim();
        
        if (usernameCheckTimeout) {
            clearTimeout(usernameCheckTimeout);
        }
        
        if (username.length < 3) {
            usernameCheckIcon.className = 'validation-icon';
            return;
        }
        
        usernameCheckTimeout = setTimeout(async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/check-username`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ username })
                });
                
                const data = await response.json();
                
                if (response.ok) {
                    if (data.available) {
                        usernameCheckIcon.className = 'validation-icon valid';
                        usernameCheckIcon.innerHTML = '<i class="fas fa-check"></i>';
                    } else {
                        usernameCheckIcon.className = 'validation-icon invalid';
                        usernameCheckIcon.innerHTML = '<i class="fas fa-times"></i>';
                    }
                }
            } catch (error) {
                console.error('Username check error:', error);
            }
        }, 500);
    });
    
    // Password strength checker
    regPasswordInput.addEventListener('input', function() {
        const password = this.value;
        const strength = calculatePasswordStrength(password);
        
        // Update strength bar
        passwordStrengthBar.className = 'strength-fill';
        
        if (password.length === 0) {
            passwordStrengthBar.style.width = '0%';
            passwordStrengthText.textContent = 'Password strength';
            return;
        }
        
        passwordStrengthBar.style.width = `${strength.percentage}%`;
        passwordStrengthBar.classList.add(`strength-${strength.level}`);
        passwordStrengthText.textContent = `Password strength: ${strength.text}`;
    });
    
    // Logout functionality
    logoutBtn.addEventListener('click', function() {
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
        scannerScreen.classList.remove('active');
        loginScreen.classList.add('active');
        loginFormContainer.classList.add('active');
        registerFormContainer.classList.remove('active');
        resetLoginForm();
        showNotification('Logged out successfully.', 'info');
    });
    
    // Login screen quote rotation
    const loginQuote = document.getElementById('loginQuote');
    const registerQuote = document.getElementById('registerQuote');
    const loginQuotes = [
        '"The only truly secure system is one that is powered off, cast in a block of concrete and sealed in a lead-lined room with armed guards."',
        '"Cybersecurity is much more than a matter of IT."',
        '"There are two types of companies: those that have been hacked, and those who don\'t know they have been hacked."',
        '"Passwords are like underwear: don\'t let people see it, change it very often, and you shouldn\'t share it with strangers."',
        '"The Internet is a dangerous place. Without proper security, you\'re just waiting to be attacked."',
        '"Privacy is not something that I\'m merely entitled to, it\'s an absolute prerequisite."',
        '"Security is always excessive until it\'s not enough."',
        '"The more secure you make something, the less secure it becomes."',
        '"Hackers don\'t care about who you are. They care about what you have."',
        '"The weakest link in the security chain is the human element."'
    ];
    
    const registerQuotes = [
        '"Security is not a product, but a process."',
        '"The first step in security is knowing you need it."',
        '"Your security is only as strong as your weakest password."',
        '"An ounce of prevention is worth a pound of cure."',
        '"The best time to secure your account was yesterday. The second best time is now."',
        '"Security is a journey, not a destination."',
        '"Protect your digital identity like you protect your physical one."',
        '"A strong password is your first line of defense."',
        '"Security starts with awareness."',
        '"Your account security is in your hands."'
    ];
    
    let loginQuoteIndex = 0;
    let registerQuoteIndex = 0;
    
    setInterval(() => {
        if (loginFormContainer.classList.contains('active')) {
            loginQuote.style.opacity = '0';
            setTimeout(() => {
                loginQuoteIndex = (loginQuoteIndex + 1) % loginQuotes.length;
                loginQuote.textContent = loginQuotes[loginQuoteIndex];
                loginQuote.style.opacity = '1';
            }, 500);
        } else {
            registerQuote.style.opacity = '0';
            setTimeout(() => {
                registerQuoteIndex = (registerQuoteIndex + 1) % registerQuotes.length;
                registerQuote.textContent = registerQuotes[registerQuoteIndex];
                registerQuote.style.opacity = '1';
            }, 500);
        }
    }, 8000);
    
    // Helper functions
    function resetLoginForm() {
        document.getElementById('username').value = '';
        document.getElementById('password').value = '';
    }
    
    function resetRegisterForm() {
        regUsernameInput.value = '';
        document.getElementById('regEmail').value = '';
        regPasswordInput.value = '';
        regConfirmPasswordInput.value = '';
        usernameCheckIcon.className = 'validation-icon';
        usernameCheckIcon.innerHTML = '';
        passwordStrengthBar.style.width = '0%';
        passwordStrengthText.textContent = 'Password strength';
        passwordStrengthBar.className = 'strength-fill';
    }
    
    function calculatePasswordStrength(password) {
        let score = 0;
        
        // Length check
        if (password.length >= 8) score += 1;
        if (password.length >= 12) score += 1;
        
        // Character variety
        if (/[a-z]/.test(password)) score += 1; // lowercase
        if (/[A-Z]/.test(password)) score += 1; // uppercase
        if (/[0-9]/.test(password)) score += 1; // numbers
        if (/[^a-zA-Z0-9]/.test(password)) score += 1; // special characters
        
        // Determine strength level
        if (score <= 2) {
            return { level: 'weak', text: 'Weak', percentage: 25 };
        } else if (score <= 4) {
            return { level: 'fair', text: 'Fair', percentage: 50 };
        } else if (score <= 5) {
            return { level: 'good', text: 'Good', percentage: 75 };
        } else {
            return { level: 'strong', text: 'Strong', percentage: 100 };
        }
    }
    
    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
});

// Notification function (moved to global scope for scanner.js access)
window.showNotification = function(message, type = 'info') {
    // Remove existing notifications
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    // Style the notification
    notification.style.position = 'fixed';
    notification.style.top = '20px';
    notification.style.right = '20px';
    notification.style.padding = '15px 20px';
    notification.style.borderRadius = '5px';
    notification.style.zIndex = '1000';
    notification.style.fontFamily = "'Roboto Mono', monospace";
    notification.style.fontSize = '14px';
    notification.style.boxShadow = '0 5px 15px rgba(0, 0, 0, 0.5)';
    notification.style.animation = 'slideIn 0.3s ease-out';
    
    // Set colors based on type
    switch(type) {
        case 'success':
            notification.style.background = 'rgba(0, 255, 0, 0.1)';
            notification.style.border = '1px solid #00ff00';
            notification.style.color = '#00ff00';
            break;
        case 'error':
            notification.style.background = 'rgba(255, 0, 0, 0.1)';
            notification.style.border = '1px solid #ff0000';
            notification.style.color = '#ff0000';
            break;
        case 'info':
        default:
            notification.style.background = 'rgba(0, 255, 255, 0.1)';
            notification.style.border = '1px solid #00ffff';
            notification.style.color = '#00ffff';
    }
    
    document.body.appendChild(notification);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 5000);
};