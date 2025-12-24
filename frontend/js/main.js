// Main application functionality
document.addEventListener('DOMContentLoaded', function() {
    // Initialize dynamic quotes
    updateDynamicQuote();
    setInterval(updateDynamicQuote, 15000);
    
    // Initialize dynamic text color effect
    initializeDynamicTextColors();
    
    // Add scan line animation
    addScanLineAnimation();
    
    // Add keyboard shortcuts
    setupKeyboardShortcuts();
});

// Update dynamic quote in sidebar
function updateDynamicQuote() {
    const quotes = [
        "Privacy is not something that I'm merely entitled to, it's an absolute prerequisite.",
        "The Internet is becoming the town square for the global village of tomorrow.",
        "Security is always excessive until it's not enough.",
        "The more secure you make something, the less secure it becomes.",
        "Hackers don't care about who you are. They care about what you have.",
        "The weakest link in the security chain is the human element.",
        "There are two types of companies: those that have been hacked, and those who don't know they have been hacked.",
        "Passwords are like underwear: don't let people see it, change it very often, and you shouldn't share it with strangers.",
        "Cybersecurity is much more than a matter of IT.",
        "The only truly secure system is one that is powered off, cast in a block of concrete and sealed in a lead-lined room with armed guards.",
        "Data is the new oil, and like oil, it needs to be protected.",
        "Encryption works. Properly implemented strong crypto systems are one of the few things that you can rely on.",
        "Trust, but verify.",
        "Security is a process, not a product.",
        "If you think technology can solve your security problems, then you don't understand the problems and you don't understand the technology."
    ];
    
    const quoteElement = document.getElementById('dynamicQuote');
    if (quoteElement) {
        const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
        quoteElement.style.opacity = '0';
        
        setTimeout(() => {
            quoteElement.textContent = randomQuote;
            quoteElement.style.opacity = '1';
            
            // Add color animation
            animateTextColor(quoteElement);
        }, 300);
    }
}

// Initialize dynamic text colors
function initializeDynamicTextColors() {
    // Select elements to apply dynamic colors
    const elements = document.querySelectorAll('.gradient-text, .hacker-text, .cyber-header h1, .logo h1');
    
    elements.forEach(element => {
        // Initial color
        animateTextColor(element);
        
        // Change color periodically
        setInterval(() => animateTextColor(element), 10000);
    });
}

// Animate text color
function animateTextColor(element) {
    const colors = ['#00ff00', '#00ffff', '#ff00ff', '#ffff00', '#ff6600'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    
    if (element.classList.contains('gradient-text')) {
        // For gradient text, create a new gradient
        const color2 = colors[Math.floor(Math.random() * colors.length)];
        element.style.background = `linear-gradient(45deg, ${randomColor}, ${color2})`;
        element.style.webkitBackgroundClip = 'text';
        element.style.backgroundClip = 'text';
        element.style.color = 'transparent';
    } else {
        // For regular text, just change color
        element.style.color = randomColor;
        element.style.textShadow = `0 0 10px ${randomColor}`;
    }
    
    // Add transition effect
    element.style.transition = 'color 2s ease, text-shadow 2s ease, background 2s ease';
}

// Add scan line animation for cyber effect
function addScanLineAnimation() {
    // Create scan line element
    const scanLine = document.createElement('div');
    scanLine.className = 'scan-line';
    scanLine.style.position = 'fixed';
    scanLine.style.top = '0';
    scanLine.style.left = '0';
    scanLine.style.right = '0';
    scanLine.style.height = '2px';
    scanLine.style.background = 'linear-gradient(90deg, transparent, #00ff00, transparent)';
    scanLine.style.zIndex = '9999';
    scanLine.style.pointerEvents = 'none';
    scanLine.style.opacity = '0.7';
    document.body.appendChild(scanLine);
    
    // Animate the scan line
    let position = 0;
    function animateScanLine() {
        position = (position + 0.5) % 100;
        scanLine.style.top = `${position}vh`;
        requestAnimationFrame(animateScanLine);
    }
    
    // Start with a delay
    setTimeout(() => {
        animateScanLine();
    }, 1000);
}

// Setup keyboard shortcuts
function setupKeyboardShortcuts() {
    document.addEventListener('keydown', function(e) {
        // Ctrl+Shift+S to start a new scan
        if (e.ctrlKey && e.shiftKey && e.key === 'S') {
            e.preventDefault();
            const startScanBtn = document.getElementById('startScanBtn');
            if (startScanBtn) startScanBtn.click();
        }
        
        // Ctrl+Shift+L to logout
        if (e.ctrlKey && e.shiftKey && e.key === 'L') {
            e.preventDefault();
            const logoutBtn = document.getElementById('logoutBtn');
            if (logoutBtn) logoutBtn.click();
        }
        
        // Escape to go back to new scan
        if (e.key === 'Escape') {
            const newScanBtn = document.getElementById('newScanBtn');
            if (newScanBtn && !newScanBtn.classList.contains('active')) {
                newScanBtn.click();
            }
        }
        
        // Ctrl+Shift+R to register (on login page)
        if (e.ctrlKey && e.shiftKey && e.key === 'R') {
            e.preventDefault();
            const showRegister = document.getElementById('showRegister');
            if (showRegister) showRegister.click();
        }
    });
}