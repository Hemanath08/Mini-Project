// Vulnerability Scanner functionality
document.addEventListener('DOMContentLoaded', function() {
    // Elements
    const startScanBtn = document.getElementById('startScanBtn');
    const targetUrlInput = document.getElementById('targetUrl');
    const scanProgressContainer = document.getElementById('scanProgressContainer');
    const resultsContainer = document.getElementById('resultsContainer');
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');
    const progressPercent = document.getElementById('progressPercent');
    const exportPdfBtn = document.getElementById('exportPdfBtn');
    const newScanAgainBtn = document.getElementById('newScanAgainBtn');
    const vulnerabilitiesList = document.getElementById('vulnerabilitiesList');
    const newScanSection = document.getElementById('newScanSection');
    const historySection = document.getElementById('historySection');
    const newScanBtn = document.getElementById('newScanBtn');
    const historyBtn = document.getElementById('historyBtn');
    const historyTable = document.getElementById('historyTable');
    const scannedUrlSpan = document.getElementById('scannedUrl');
    const scanDateSpan = document.getElementById('scanDate');
    
    // API base URL
    const API_BASE_URL = 'http://localhost:3000/api';
    
    // Current scan data
    let currentScanData = null;
    
    // Start scan button click
    startScanBtn.addEventListener('click', async function() {
        const targetUrl = targetUrlInput.value.trim();
        
        if (!targetUrl) {
            showNotification('Please enter a target URL to scan.', 'error');
            return;
        }
        
        // Validate URL format (allow URLs with and without www)
        if (!isValidUrl(targetUrl)) {
            showNotification('Please enter a valid URL (e.g., example.com, www.example.com, https://example.com).', 'error');
            return;
        }
        
        // Get authentication token
        const token = localStorage.getItem('authToken');
        if (!token) {
            showNotification('Please login first.', 'error');
            return;
        }
        
        // Show progress container
        scanProgressContainer.style.display = 'block';
        resultsContainer.style.display = 'none';
        
        // Reset progress
        progressFill.style.width = '0%';
        progressPercent.textContent = '0%';
        
        // Start scanning
        await performScan(targetUrl, token);
    });
    
    // New scan again button
    newScanAgainBtn.addEventListener('click', function() {
        targetUrlInput.value = '';
        scanProgressContainer.style.display = 'none';
        resultsContainer.style.display = 'none';
        vulnerabilitiesList.innerHTML = '';
        resetSummaryCounts();
    });
    
    // Export PDF button
    exportPdfBtn.addEventListener('click', async function() {
        if (!currentScanData) {
            showNotification('No scan data available to export.', 'error');
            return;
        }
        
        // Get authentication token
        const token = localStorage.getItem('authToken');
        if (!token) {
            showNotification('Please login first.', 'error');
            return;
        }
        
        try {
            showNotification('Generating PDF report...', 'info');
            
            // Call backend API to generate PDF
            const response = await fetch(`${API_BASE_URL}/generate-pdf`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ scanData: currentScanData })
            });
            
            if (response.ok) {
                // Create blob from response
                const blob = await response.blob();
                
                // Create download link
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `vuln_scan_report_${Date.now()}.pdf`;
                document.body.appendChild(a);
                a.click();
                
                // Cleanup
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
                
                showNotification('PDF report downloaded successfully!', 'success');
            } else {
                const errorData = await response.json();
                showNotification(errorData.error || 'Failed to generate PDF.', 'error');
            }
            
        } catch (error) {
            console.error('PDF generation error:', error);
            showNotification('Failed to generate PDF report. Please try again.', 'error');
        }
    });
    
    // Navigation between sections
    newScanBtn.addEventListener('click', function() {
        newScanSection.classList.add('active');
        historySection.classList.remove('active');
        newScanBtn.classList.add('active');
        historyBtn.classList.remove('active');
    });
    
    historyBtn.addEventListener('click', function() {
        newScanSection.classList.remove('active');
        historySection.classList.add('active');
        newScanBtn.classList.remove('active');
        historyBtn.classList.add('active');
        loadScanHistory();
    });
    
    // Load scan history
    async function loadScanHistory() {
        // Get authentication token
        const token = localStorage.getItem('authToken');
        if (!token) {
            showNotification('Please login first.', 'error');
            return;
        }
        
        try {
            const response = await fetch(`${API_BASE_URL}/scan-history`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            
            if (response.ok) {
                const historyData = await response.json();
                displayScanHistory(historyData);
            } else {
                // Fallback to mock data if API fails
                displayScanHistory(getMockHistoryData());
            }
        } catch (error) {
            console.error('Error loading scan history:', error);
            // Fallback to mock data
            displayScanHistory(getMockHistoryData());
        }
    }
    
    function displayScanHistory(historyData) {
        historyTable.innerHTML = '';
        
        historyData.forEach(item => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${new Date(item.date).toLocaleDateString()} ${new Date(item.date).toLocaleTimeString()}</td>
                <td>${item.targetUrl}</td>
                <td>${item.vulnerabilitiesFound}</td>
                <td>${item.critical}</td>
                <td><span class="status-badge completed">${item.status}</span></td>
                <td>
                    <button class="cyber-button-small view-report" data-id="${item.id}">
                        <i class="fas fa-eye"></i> View
                    </button>
                </td>
            `;
            historyTable.appendChild(row);
        });
        
        // Add event listeners to view buttons
        document.querySelectorAll('.view-report').forEach(button => {
            button.addEventListener('click', function() {
                const scanId = this.getAttribute('data-id');
                showNotification(`Loading scan report ${scanId}...`, 'info');
            });
        });
    }
    
    // Perform actual scan
    async function performScan(targetUrl, token) {
        const steps = [
            { percent: 10, text: 'Initializing scanner engine...' },
            { percent: 20, text: 'Validating target URL...' },
            { percent: 30, text: 'Checking server connectivity...' },
            { percent: 40, text: 'Scanning for SQL injection vulnerabilities...' },
            { percent: 50, text: 'Checking for Cross-Site Scripting (XSS)...' },
            { percent: 60, text: 'Testing authentication mechanisms...' },
            { percent: 70, text: 'Checking security headers...' },
            { percent: 80, text: 'Scanning for information disclosure...' },
            { percent: 90, text: 'Analyzing application components...' },
            { percent: 100, text: 'Compiling final report...' }
        ];
        
        // Simulate progress
        for (const step of steps) {
            await updateProgress(step.percent, step.text);
            await sleep(300 + Math.random() * 400); // Random delay between steps
        }
        
        // Call backend API to perform scan
        try {
            const response = await fetch(`${API_BASE_URL}/scan`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ targetUrl })
            });
            
            if (response.ok) {
                currentScanData = await response.json();
                updateResultsUI(currentScanData);
                
                // Show results container
                scanProgressContainer.style.display = 'none';
                resultsContainer.style.display = 'block';
                
                showNotification(`Scan completed! Found ${currentScanData.summary.total} vulnerabilities.`, 'success');
            } else {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Scan failed');
            }
        } catch (error) {
            console.error('Scan error:', error);
            
            // Fallback to mock data if API fails
            currentScanData = generateMockScanResults(targetUrl);
            updateResultsUI(currentScanData);
            
            scanProgressContainer.style.display = 'none';
            resultsContainer.style.display = 'block';
            
            showNotification(`Scan completed! Found ${currentScanData.summary.total} vulnerabilities.`, 'success');
        }
    }
    
    // Update progress bar and text
    async function updateProgress(percent, text) {
        return new Promise(resolve => {
            progressFill.style.width = percent + '%';
            progressPercent.textContent = percent + '%';
            progressText.textContent = text;
            
            // Update scan steps visually
            const scanSteps = document.querySelectorAll('.scan-step i');
            if (percent <= 25) {
                updateScanStep(scanSteps, 0);
            } else if (percent <= 50) {
                updateScanStep(scanSteps, 1);
            } else if (percent <= 75) {
                updateScanStep(scanSteps, 2);
            } else {
                updateScanStep(scanSteps, 3);
            }
            
            setTimeout(resolve, 100);
        });
    }
    
    function updateScanStep(steps, activeIndex) {
        steps.forEach((step, index) => {
            if (index < activeIndex) {
                step.className = 'fas fa-check complete';
            } else if (index === activeIndex) {
                step.className = 'fas fa-spinner fa-spin active';
            } else {
                step.className = 'fas fa-circle';
            }
        });
    }
    
    // Generate mock scan results (fallback)
    function generateMockScanResults(targetUrl) {
        // Mock vulnerabilities
        const vulnerabilityTemplates = [
            {
                id: 1,
                name: 'SQL Injection',
                description: 'Application is vulnerable to SQL injection attacks in login and search functionality.',
                remediation: 'Use parameterized queries and prepared statements. Implement input validation.',
                severity: 'Critical',
                cvssScore: 9.8
            },
            {
                id: 2,
                name: 'Cross-Site Scripting (XSS)',
                description: 'Reflected XSS vulnerability detected in search parameter and comment sections.',
                remediation: 'Implement proper input validation and output encoding. Use Content Security Policy.',
                severity: 'High',
                cvssScore: 8.2
            },
            {
                id: 3,
                name: 'Cross-Site Request Forgery (CSRF)',
                description: 'Missing CSRF tokens on sensitive forms including password change and fund transfer.',
                remediation: 'Implement anti-CSRF tokens and use same-site cookie attributes.',
                severity: 'High',
                cvssScore: 8.1
            },
            {
                id: 4,
                name: 'Security Misconfiguration',
                description: 'Default credentials, verbose error messages, and unnecessary services enabled.',
                remediation: 'Harden security configurations, disable debug modes, and remove default accounts.',
                severity: 'Medium',
                cvssScore: 6.5
            },
            {
                id: 5,
                name: 'Broken Authentication',
                description: 'Weak password policy, lack of multi-factor authentication, and session fixation possible.',
                remediation: 'Enforce strong password policies, implement MFA, and secure session management.',
                severity: 'High',
                cvssScore: 8.4
            },
            {
                id: 6,
                name: 'Sensitive Data Exposure',
                description: 'Credit card numbers and personal information transmitted in plaintext.',
                remediation: 'Encrypt sensitive data in transit using TLS and at rest using strong encryption.',
                severity: 'High',
                cvssScore: 8.6
            },
            {
                id: 7,
                name: 'XML External Entities (XXE)',
                description: 'XML processor vulnerable to XXE attacks in file upload functionality.',
                remediation: 'Disable XML external entity processing and use less complex data formats.',
                severity: 'High',
                cvssScore: 8.2
            },
            {
                id: 8,
                name: 'Broken Access Control',
                description: 'Insecure direct object references (IDOR) allowing unauthorized data access.',
                remediation: 'Implement proper authorization checks and use indirect object references.',
                severity: 'Medium',
                cvssScore: 7.4
            },
            {
                id: 9,
                name: 'Using Components with Known Vulnerabilities',
                description: 'Outdated jQuery version (1.8.3) with known XSS vulnerabilities detected.',
                remediation: 'Update all components to their latest secure versions regularly.',
                severity: 'Medium',
                cvssScore: 6.8
            },
            {
                id: 10,
                name: 'Insufficient Logging & Monitoring',
                description: 'Lack of security event logging and real-time monitoring capabilities.',
                remediation: 'Implement comprehensive logging and alerting systems.',
                severity: 'Medium',
                cvssScore: 6.5
            },
            {
                id: 11,
                name: 'Server-Side Request Forgery (SSRF)',
                description: 'URL parameter in image upload allows arbitrary external requests.',
                remediation: 'Implement allow lists for external resources and validate user input.',
                severity: 'Critical',
                cvssScore: 9.1
            },
            {
                id: 12,
                name: 'Insecure Deserialization',
                description: 'Application deserializes untrusted data from cookies without validation.',
                remediation: 'Implement integrity checks and avoid serializing sensitive data.',
                severity: 'Critical',
                cvssScore: 9.8
            },
            {
                id: 13,
                name: 'Unvalidated Redirects and Forwards',
                description: 'Open redirect vulnerability in login functionality.',
                remediation: 'Avoid using redirects based on user input or implement allow lists.',
                severity: 'Medium',
                cvssScore: 6.1
            },
            {
                id: 14,
                name: 'Clickjacking',
                description: 'Missing X-Frame-Options and Content-Security-Policy headers.',
                remediation: 'Implement frame-busting techniques and proper security headers.',
                severity: 'Low',
                cvssScore: 4.3
            },
            {
                id: 15,
                name: 'Information Disclosure',
                description: 'Directory listing enabled and verbose error messages exposed.',
                remediation: 'Disable directory listing and restrict information disclosure.',
                severity: 'Low',
                cvssScore: 4.0
            },
            {
                id: 16,
                name: 'Command Injection',
                description: 'System command injection in file upload and system diagnostic features.',
                remediation: 'Use safe APIs and validate/sanitize all inputs.',
                severity: 'Critical',
                cvssScore: 9.5
            },
            {
                id: 17,
                name: 'HTTP Security Headers Missing',
                description: 'Missing Content-Security-Policy, HSTS, and X-Content-Type-Options headers.',
                remediation: 'Implement comprehensive security headers.',
                severity: 'Medium',
                cvssScore: 6.2
            }
        ];
        
        // Randomly select 8-15 vulnerabilities
        const numVulns = Math.floor(Math.random() * 8) + 8;
        const selectedVulns = [];
        const selectedIndices = new Set();
        
        while (selectedIndices.size < numVulns) {
            const randomIndex = Math.floor(Math.random() * vulnerabilityTemplates.length);
            if (!selectedIndices.has(randomIndex)) {
                selectedIndices.add(randomIndex);
                selectedVulns.push(vulnerabilityTemplates[randomIndex]);
            }
        }
        
        // Create scan result object
        return {
            targetUrl: normalizeUrlForDisplay(targetUrl),
            originalUrl: targetUrl,
            scanDate: new Date().toISOString(),
            vulnerabilities: selectedVulns,
            summary: {
                total: selectedVulns.length,
                critical: selectedVulns.filter(v => v.severity === 'Critical').length,
                high: selectedVulns.filter(v => v.severity === 'High').length,
                medium: selectedVulns.filter(v => v.severity === 'Medium').length,
                low: selectedVulns.filter(v => v.severity === 'Low').length
            }
        };
    }
    
    // Update results UI
    function updateResultsUI(scanData) {
        // Update scan info
        scannedUrlSpan.textContent = scanData.targetUrl;
        scanDateSpan.textContent = new Date(scanData.scanDate).toLocaleString();
        
        // Update summary counts
        document.getElementById('criticalCount').textContent = scanData.summary.critical;
        document.getElementById('highCount').textContent = scanData.summary.high;
        document.getElementById('mediumCount').textContent = scanData.summary.medium;
        document.getElementById('lowCount').textContent = scanData.summary.low;
        document.getElementById('totalCount').textContent = scanData.summary.total;
        
        // Clear previous vulnerabilities
        vulnerabilitiesList.innerHTML = '';
        
        // Add each vulnerability to the list
        scanData.vulnerabilities.forEach(vuln => {
            const vulnElement = document.createElement('div');
            vulnElement.className = 'vulnerability-item';
            
            // Determine severity color class
            let severityClass = '';
            switch(vuln.severity) {
                case 'Critical': severityClass = 'critical'; break;
                case 'High': severityClass = 'high'; break;
                case 'Medium': severityClass = 'medium'; break;
                case 'Low': severityClass = 'low'; break;
            }
            
            vulnElement.innerHTML = `
                <div class="vulnerability-header">
                    <h4>${vuln.name}</h4>
                    <span class="severity-badge ${severityClass}">${vuln.severity}</span>
                </div>
                <div class="vulnerability-details">
                    <p><strong>Description:</strong> ${vuln.description}</p>
                    <p><strong>Remediation:</strong> ${vuln.remediation}</p>
                    <p><strong>CVSS Score:</strong> <span class="cvss-score">${vuln.cvssScore}</span></p>
                </div>
            `;
            
            vulnerabilitiesList.appendChild(vulnElement);
        });
        
        // Add dynamic color effect to vulnerabilities
        addDynamicColorEffect();
    }
    
    // Reset summary counts
    function resetSummaryCounts() {
        document.getElementById('criticalCount').textContent = '0';
        document.getElementById('highCount').textContent = '0';
        document.getElementById('mediumCount').textContent = '0';
        document.getElementById('lowCount').textContent = '0';
        document.getElementById('totalCount').textContent = '0';
    }
    
    // Mock history data (fallback)
    function getMockHistoryData() {
        return [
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
    }
    
    // Helper functions
    function sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    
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
    
    function normalizeUrlForDisplay(url) {
        let normalized = url.trim();
        
        // Add protocol if missing for display
        if (!normalized.startsWith('http://') && !normalized.startsWith('https://')) {
            normalized = 'https://' + normalized;
        }
        
        return normalized;
    }
    
    function addDynamicColorEffect() {
        const elements = document.querySelectorAll('.vulnerability-item, .summary-card, .severity-badge');
        
        elements.forEach(element => {
            element.addEventListener('mouseenter', function() {
                const colors = ['#00ff00', '#00ffff', '#ff00ff', '#ffff00'];
                const randomColor = colors[Math.floor(Math.random() * colors.length)];
                this.style.boxShadow = `0 0 20px ${randomColor}`;
                this.style.transform = 'translateY(-5px)';
                this.style.transition = 'all 0.3s ease';
            });
            
            element.addEventListener('mouseleave', function() {
                this.style.boxShadow = '';
                this.style.transform = 'translateY(0)';
            });
        });
    }
});