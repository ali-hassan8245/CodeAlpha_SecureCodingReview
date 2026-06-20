# SecureScan Pro

SecureScan Pro is a static, enterprise-styled secure coding review dashboard for showcasing manual vulnerability analysis, remediation guidance, and security awareness training.

## What It Includes

- Vulnerability summaries with severity ratings
- Secure vs vulnerable code comparison examples
- A risk-scored audit report
- Secure coding best practices
- An interactive security quiz with explanations

## Tech Stack

- HTML5
- CSS3
- JavaScript
- Optional Node.js static server

## Project Structure

```txt
SecureCodingReview/
├── index.html
├── pages/
│   ├── vulnerabilities.html
│   ├── review.html
│   ├── best-practices.html
│   ├── report.html
│   └── challenge.html
├── assets/
│   ├── css/
│   │   └── main.css
│   └── js/
│       └── app.js
├── server.js
├── package.json
└── requirements.txt
```

## How to Run

### Node.js local server

1. Open a terminal in the project root.
2. Run:

```bash
npm install
npm start
```

3. Open [http://localhost:3000/](http://localhost:3000/) in your browser.

If `npm start` is blocked on Windows PowerShell because of execution policy settings, run:

```bash
node server.js
```

### Open the static pages directly

Open [index.html](index.html) in your browser, or use VS Code Live Server for a quick preview. Secondary pages are in [pages/](pages/).

### Python

```bash
pip install -r requirements.txt
```

No Python dependencies are required for the current static build, but the file is included so the documented command succeeds.

## Key Security Themes

- SQL injection prevention
- XSS-safe DOM rendering
- Hardcoded secret removal
- Server-side validation
- Password hashing and MFA guidance
- Least-privilege and secure reporting practices

## Notes

- Project branding has been standardized to SecureScan Pro.
- Navigation uses relative paths so the site works from a subfolder or local server.
- The report page computes a simple risk score in the browser from the current findings table.