# Mini-Project
# Web Application Vulnerability Scanner

A full-stack cybersecurity-themed web application vulnerability scanner with a modern UI.

## Features

- **Authentication System**: Secure login with role-based access
- **Vulnerability Scanning**: Simulates scanning for 15+ web vulnerabilities
- **PDF Report Generation**: Export comprehensive scan reports as PDF
- **Cybersecurity Themed UI**: Black background with dynamic color effects
- **Real-time Scanning Simulation**: Progress bar with scanning steps
- **Scan History**: Track previous scans and results
- **Responsive Design**: Works on desktop and mobile devices

## Vulnerabilities Detected

1. SQL Injection
2. Cross-Site Scripting (XSS)
3. Cross-Site Request Forgery (CSRF)
4. Security Misconfiguration
5. Broken Authentication
6. Sensitive Data Exposure
7. XML External Entities (XXE)
8. Broken Access Control
9. Using Components with Known Vulnerabilities
10. Insufficient Logging & Monitoring
11. Server-Side Request Forgery (SSRF)
12. Insecure Deserialization
13. Unvalidated Redirects and Forwards
14. Clickjacking
15. Information Disclosure
16. Command Injection
17. HTTP Security Headers Missing

## Installation

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
   ```
   cd backend
   ```
2. Install dependencies:
   ```
   npm install
   ```
3. Start the backend server:
   ```
   node server.js

   ```


### Frontend Setup
The frontend is static HTML/CSS/JS and doesn't require build steps

Open frontend/index.html in a browser or serve it with a local server

### Usage
Login: Use one of the demo credentials:

Username: admin, Password: admin123

Username: scanner, Password: scan123

### Start a Scan:

Enter a target URL (e.g., https://example.com)

Click "START SCAN"

Watch the progress as vulnerabilities are detected

### View Results:

See vulnerability counts by severity

View detailed information for each vulnerability

Export results as PDF

### View History:

Check previous scan results

View scan statistics
