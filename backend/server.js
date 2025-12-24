const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const jwt = require('jsonwebtoken');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const SECRET_KEY = 'cybersecurity_secret_key_2024';

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files from frontend
app.use('/frontend', express.static(path.join(__dirname, '../frontend')));

// User storage (in production, use a database)
// Note: In a real application, passwords should be hashed with bcrypt
let users = [
    { 
        id: 1, 
        username: 'admin', 
        password: 'admin123', // In production, this should be hashed
        email: 'admin@cybershield.com',
        role: 'admin',
        createdAt: new Date('2024-01-01')
    },
    { 
        id: 2, 
        username: 'scanner', 
        password: 'scan123', // In production, this should be hashed
        email: 'scanner@cybershield.com',
        role: 'user',
        createdAt: new Date('2024-01-01')
    }
];

// User ID counter
let userIdCounter = 3;

// Simple password hashing simulation (for demo purposes only)
// In production, use bcryptjs: const hashedPassword = await bcrypt.hash(password, 10);
const simpleHash = (password) => {
    // This is NOT secure - for demo only
    return 'demo_hash_' + Buffer.from(password).toString('base64');
};

// Simple password verification (for demo purposes only)
// In production, use bcryptjs: const valid = await bcrypt.compare(password, user.password);
const simpleVerify = (password, hashedPassword) => {
    // This is NOT secure - for demo only
    return hashedPassword === 'demo_hash_' + Buffer.from(password).toString('base64');
};

// Authentication middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) return res.status(401).json({ error: 'Access denied' });
    
    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) return res.status(403).json({ error: 'Invalid token' });
        req.user = user;
        next();
    });
};

// Register endpoint
app.post('/api/register', async (req, res) => {
    const { username, password, email } = req.body;
    
    // Validate input
    if (!username || !password || !email) {
        return res.status(400).json({ error: 'All fields are required' });
    }
    
    // Check username length
    if (username.length < 3) {
        return res.status(400).json({ error: 'Username must be at least 3 characters' });
    }
    
    // Check password length
    if (password.length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }
    
    // Check email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({ error: 'Invalid email format' });
    }
    
    // Check if user already exists
    if (users.find(u => u.username === username)) {
        return res.status(400).json({ error: 'Username already exists' });
    }
    
    if (users.find(u => u.email === email)) {
        return res.status(400).json({ error: 'Email already registered' });
    }
    
    // Create new user (with simple hash for demo)
    const newUser = {
        id: userIdCounter++,
        username,
        password: simpleHash(password), // In production, use bcrypt.hash()
        email,
        role: 'user',
        createdAt: new Date()
    };
    
    users.push(newUser);
    
    // Generate token
    const token = jwt.sign(
        { id: newUser.id, username: newUser.username, role: newUser.role },
        SECRET_KEY,
        { expiresIn: '24h' }
    );
    
    res.status(201).json({ 
        message: 'Registration successful',
        token,
        user: { 
            username: newUser.username, 
            role: newUser.role, 
            email: newUser.email 
        }
    });
});

// Login endpoint
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    
    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required' });
    }
    
    const user = users.find(u => u.username === username);
    
    if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    // Verify password (with simple verification for demo)
    // In production, use: const validPassword = await bcrypt.compare(password, user.password);
    const validPassword = simpleVerify(password, user.password);
    
    if (!validPassword) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const token = jwt.sign(
        { id: user.id, username: user.username, role: user.role },
        SECRET_KEY,
        { expiresIn: '24h' }
    );
    
    res.json({ 
        token, 
        user: { 
            username: user.username, 
            role: user.role,
            email: user.email
        } 
    });
});

// Check username availability
app.post('/api/check-username', (req, res) => {
    const { username } = req.body;
    
    if (!username) {
        return res.status(400).json({ error: 'Username is required' });
    }
    
    if (username.length < 3) {
        return res.json({ available: false, message: 'Username too short' });
    }
    
    const exists = users.some(u => u.username === username);
    res.json({ available: !exists });
});

// Vulnerability scanning endpoint
app.post('/api/scan', authenticateToken, (req, res) => {
    const { targetUrl } = req.body;
    
    if (!targetUrl) {
        return res.status(400).json({ error: 'Target URL is required' });
    }
    
    // Validate URL format (allow URLs with and without www)
    if (!isValidUrl(targetUrl)) {
        return res.status(400).json({ error: 'Invalid URL format' });
    }
    
    // Normalize URL (add https:// if not present, handle www)
    const normalizedUrl = normalizeUrl(targetUrl);
    
    // Simulate scanning process
    const vulnerabilities = scanForVulnerabilities(normalizedUrl);
    
    // Add scan metadata
    const scanResult = {
        targetUrl: normalizedUrl,
        originalUrl: targetUrl,
        scanDate: new Date().toISOString(),
        vulnerabilities: vulnerabilities,
        summary: {
            total: vulnerabilities.length,
            critical: vulnerabilities.filter(v => v.severity === 'Critical').length,
            high: vulnerabilities.filter(v => v.severity === 'High').length,
            medium: vulnerabilities.filter(v => v.severity === 'Medium').length,
            low: vulnerabilities.filter(v => v.severity === 'Low').length
        }
    };
    
    res.json(scanResult);
});

// Generate PDF report endpoint
app.post('/api/generate-pdf', authenticateToken, (req, res) => {
    try {
        const { scanData } = req.body;
        
        if (!scanData) {
            return res.status(400).json({ error: 'Scan data is required' });
        }
        
        const doc = new PDFDocument();
        
        // Set response headers
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=vuln_scan_report_${Date.now()}.pdf`);
        
        // Pipe PDF to response
        doc.pipe(res);
        
        // Add content to PDF
        doc.fontSize(20).text('Web Application Vulnerability Scan Report', { align: 'center' });
        doc.moveDown();
        
        doc.fontSize(12).text(`Target URL: ${scanData.targetUrl}`);
        doc.text(`Scan Date: ${new Date(scanData.scanDate).toLocaleString()}`);
        doc.moveDown();
        
        // Summary
        doc.fontSize(16).text('Scan Summary:');
        doc.fontSize(12).text(`Total Vulnerabilities: ${scanData.summary.total}`);
        doc.text(`Critical: ${scanData.summary.critical}`);
        doc.text(`High: ${scanData.summary.high}`);
        doc.text(`Medium: ${scanData.summary.medium}`);
        doc.text(`Low: ${scanData.summary.low}`);
        doc.moveDown();
        
        // Create a summary table
        doc.fontSize(14).text('Summary Table:');
        doc.moveDown();
        
        const tableTop = doc.y;
        const tableLeft = 50;
        const rowHeight = 25;
        const colWidth = 100;
        
        // Table headers
        doc.fontSize(12);
        doc.text('Severity', tableLeft, tableTop);
        doc.text('Count', tableLeft + colWidth, tableTop);
        doc.text('Percentage', tableLeft + colWidth * 2, tableTop);
        
        // Table rows
        const severities = [
            { name: 'Critical', count: scanData.summary.critical },
            { name: 'High', count: scanData.summary.high },
            { name: 'Medium', count: scanData.summary.medium },
            { name: 'Low', count: scanData.summary.low },
            { name: 'Total', count: scanData.summary.total }
        ];
        
        severities.forEach((severity, index) => {
            const y = tableTop + rowHeight * (index + 1);
            const percentage = scanData.summary.total > 0 ? 
                Math.round((severity.count / scanData.summary.total) * 100) : 0;
            
            doc.fontSize(11);
            doc.text(severity.name, tableLeft, y);
            doc.text(severity.count.toString(), tableLeft + colWidth, y);
            doc.text(`${percentage}%`, tableLeft + colWidth * 2, y);
        });
        
        doc.moveDown(3);
        
        // Vulnerabilities
        doc.fontSize(16).text('Vulnerability Details:');
        doc.moveDown();
        
        scanData.vulnerabilities.forEach((vuln, index) => {
            // Add new page if running out of space
            if (doc.y > 700) {
                doc.addPage();
            }
            
            doc.fontSize(14).text(`${index + 1}. ${vuln.name}`);
            doc.fontSize(12);
            doc.text(`Severity: ${vuln.severity}`);
            doc.text(`CVSS Score: ${vuln.cvssScore}`);
            doc.text(`Description: ${vuln.description}`);
            doc.text(`Remediation: ${vuln.remediation}`);
            doc.moveDown();
        });
        
        // Footer
        doc.fontSize(10)
            .text('Generated by CyberShield Vulnerability Scanner - For Educational Purposes Only', 
                50, doc.page.height - 50, { align: 'center' });
        
        doc.end();
        
    } catch (error) {
        console.error('PDF generation error:', error);
        res.status(500).json({ error: 'Failed to generate PDF report' });
    }
});

// Get scan history
app.get('/api/scan-history', authenticateToken, (req, res) => {
    // Mock scan history
    const history = [
        {
            id: 1,
            targetUrl: 'https://example.com',
            date: '2024-01-15T10:30:00Z',
            vulnerabilitiesFound: 8,
            critical: 2,
            status: 'Completed'
        },
        {
            id: 2,
            targetUrl: 'https://www.test-site.local',
            date: '2024-01-14T14:20:00Z',
            vulnerabilitiesFound: 12,
            critical: 1,
            status: 'Completed'
        },
        {
            id: 3,
            targetUrl: 'http://demo-app.dev',
            date: '2024-01-13T09:15:00Z',
            vulnerabilitiesFound: 5,
            critical: 0,
            status: 'Completed'
        }
    ];
    res.json(history);
});

// Serve main page
app.get('/', (req, res) => {
    res.redirect('/frontend/index.html');
});

// Function to validate URL
function isValidUrl(string) {
    try {
        // Accept URLs with or without protocol, with or without www
        let url = string.trim();
        
        // Add http:// if no protocol is specified
        if (!url.startsWith('http://') && !url.startsWith('https://')) {
            url = 'http://' + url;
        }
        
        new URL(url);
        return true;
    } catch (_) {
        return false;
    }
}

// Function to normalize URL
function normalizeUrl(url) {
    let normalized = url.trim();
    
    // Add protocol if missing
    if (!normalized.startsWith('http://') && !normalized.startsWith('https://')) {
        normalized = 'https://' + normalized;
    }
    
    // Ensure URL object can parse it
    try {
        const urlObj = new URL(normalized);
        
        // Return the URL with protocol
        return urlObj.toString();
    } catch (error) {
        // If still fails, return as-is
        return normalized;
    }
}

// Function to simulate vulnerability scanning
function scanForVulnerabilities(url) {
    const vulnerabilities = [];
    
    // List of 15+ vulnerabilities to check
    const vulnTemplates = [
        {
            id: 1,
            name: 'SQL Injection',
            description: 'Application is vulnerable to SQL injection attacks.',
            remediation: 'Use parameterized queries and prepared statements.',
            severity: 'Critical',
            cvssScore: 9.8
        },
        {
            id: 2,
            name: 'Cross-Site Scripting (XSS)',
            description: 'Reflected XSS vulnerability detected in search parameter.',
            remediation: 'Implement proper input validation and output encoding.',
            severity: 'High',
            cvssScore: 8.2
        },
        {
            id: 3,
            name: 'Cross-Site Request Forgery (CSRF)',
            description: 'Missing CSRF tokens on sensitive forms.',
            remediation: 'Implement anti-CSRF tokens and same-site cookies.',
            severity: 'High',
            cvssScore: 8.1
        },
        {
            id: 4,
            name: 'Security Misconfiguration',
            description: 'Default credentials and verbose error messages enabled.',
            remediation: 'Harden security configurations and disable debug modes.',
            severity: 'Medium',
            cvssScore: 6.5
        },
        {
            id: 5,
            name: 'Broken Authentication',
            description: 'Weak password policy and lack of multi-factor authentication.',
            remediation: 'Enforce strong password policies and implement MFA.',
            severity: 'High',
            cvssScore: 8.4
        },
        {
            id: 6,
            name: 'Sensitive Data Exposure',
            description: 'Credit card numbers transmitted in plaintext.',
            remediation: 'Encrypt sensitive data in transit and at rest.',
            severity: 'High',
            cvssScore: 8.6
        },
        {
            id: 7,
            name: 'XML External Entities (XXE)',
            description: 'XML processor vulnerable to XXE attacks.',
            remediation: 'Disable XML external entity processing.',
            severity: 'High',
            cvssScore: 8.2
        },
        {
            id: 8,
            name: 'Broken Access Control',
            description: 'Insecure direct object references (IDOR) detected.',
            remediation: 'Implement proper authorization checks.',
            severity: 'Medium',
            cvssScore: 7.4
        },
        {
            id: 9,
            name: 'Using Components with Known Vulnerabilities',
            description: 'Outdated jQuery version with known XSS vulnerabilities.',
            remediation: 'Update all components to their latest secure versions.',
            severity: 'Medium',
            cvssScore: 6.8
        },
        {
            id: 10,
            name: 'Insufficient Logging & Monitoring',
            description: 'Lack of security event logging and monitoring.',
            remediation: 'Implement comprehensive logging and alerting systems.',
            severity: 'Medium',
            cvssScore: 6.5
        },
        {
            id: 11,
            name: 'Server-Side Request Forgery (SSRF)',
            description: 'URL parameter allows arbitrary external requests.',
            remediation: 'Implement allow lists for external resources.',
            severity: 'Critical',
            cvssScore: 9.1
        },
        {
            id: 12,
            name: 'Insecure Deserialization',
            description: 'Application deserializes untrusted data without validation.',
            remediation: 'Implement integrity checks and avoid serializing sensitive data.',
            severity: 'Critical',
            cvssScore: 9.8
        },
        {
            id: 13,
            name: 'Unvalidated Redirects and Forwards',
            description: 'Open redirect vulnerability in login functionality.',
            remediation: 'Avoid using redirects based on user input.',
            severity: 'Medium',
            cvssScore: 6.1
        },
        {
            id: 14,
            name: 'Clickjacking',
            description: 'Missing X-Frame-Options header.',
            remediation: 'Implement proper frame-busting techniques.',
            severity: 'Low',
            cvssScore: 4.3
        },
        {
            id: 15,
            name: 'Information Disclosure',
            description: 'Directory listing enabled on server.',
            remediation: 'Disable directory listing and restrict information disclosure.',
            severity: 'Low',
            cvssScore: 4.0
        },
        {
            id: 16,
            name: 'Command Injection',
            description: 'System command injection in file upload feature.',
            remediation: 'Use safe APIs and validate/sanitize all inputs.',
            severity: 'Critical',
            cvssScore: 9.5
        },
        {
            id: 17,
            name: 'HTTP Security Headers Missing',
            description: 'Missing Content-Security-Policy, HSTS headers.',
            remediation: 'Implement comprehensive security headers.',
            severity: 'Medium',
            cvssScore: 6.2
        }
    ];
    
    // Randomly select vulnerabilities for simulation
    const numVulns = Math.floor(Math.random() * 8) + 8; // 8-15 vulnerabilities
    const selectedIndices = new Set();
    
    while (selectedIndices.size < numVulns) {
        selectedIndices.add(Math.floor(Math.random() * vulnTemplates.length));
    }
    
    selectedIndices.forEach(index => {
        vulnerabilities.push(vulnTemplates[index]);
    });
    
    return vulnerabilities;
}

// Start server
app.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
    console.log(`🌐 Web interface: http://localhost:${PORT}`);
    console.log(`📁 API endpoints: http://localhost:${PORT}/api`);
    console.log(`\n📋 Demo credentials:`);
    console.log(`   👤 Username: admin, Password: admin123`);
    console.log(`   👤 Username: scanner, Password: scan123`);
});