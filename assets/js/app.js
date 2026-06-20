/* ============================================
  SecureScan Pro — Main JavaScript
   ============================================ */

'use strict';

/* ── 1. NAVBAR ──────────────────────────────── */
(function initNavbar() {
  const toggle = document.getElementById('nav-toggle');
  const links  = document.getElementById('nav-links');
  const nav    = document.getElementById('navbar');
  if (!toggle || !links) return;

  toggle.addEventListener('click', () => {
    links.classList.toggle('open');
    const spans = toggle.querySelectorAll('span');
    toggle.classList.toggle('active');
    toggle.setAttribute('aria-expanded', String(toggle.classList.contains('active')));
    if (toggle.classList.contains('active')) {
      spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
      spans[1].style.opacity   = '0';
      spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
    } else {
      spans[0].style.transform = '';
      spans[1].style.opacity   = '';
      spans[2].style.transform = '';
    }
  });

  // close on link click (mobile)
  links.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      links.classList.remove('open');
      toggle.classList.remove('active');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.querySelectorAll('span').forEach(s => {
        s.style.transform = '';
        s.style.opacity   = '';
      });
    });
  });

  window.addEventListener('scroll', () => {
    if (nav) {
      nav.classList.toggle('is-scrolled', window.scrollY > 20);
    }
  });
})();


/* ── 2. REPORT DATE ─────────────────────────── */
(function setReportDate() {
  const el = document.getElementById('report-date');
  if (!el) return;
  const d = new Date();
  el.textContent = d.toISOString().split('T')[0];
})();


/* ── 3. REPORT RISK ENGINE ─────────────────── */
(function initRiskEngine() {
  const riskScoreEl = document.getElementById('risk-score');
  const riskLevelEl = document.getElementById('risk-level');
  const riskLevelVisualEl = document.getElementById('risk-level-visual');
  if (!riskScoreEl && !riskLevelEl && !riskLevelVisualEl) return;

  const severityWeights = {
    Critical: 10,
    High: 7,
    Medium: 4,
    Low: 1
  };

  const rows = Array.from(document.querySelectorAll('#findings-table tbody tr'));
  const findings = rows.map((row) => {
    const cells = row.querySelectorAll('td');
    return {
      severity: cells[3]?.textContent.trim() || 'Low',
      status: cells[4]?.textContent.trim() || 'Open'
    };
  });

  const totalScore = findings.reduce((score, finding) => score + (severityWeights[finding.severity] || 1), 0);
  const remediationPenalty = findings.filter((finding) => /open|review/i.test(finding.status)).length;
  const normalized = Math.max(0, Math.min(100, Math.round((totalScore * 8) + remediationPenalty * 4)));

  let level = 'Low';
  if (normalized >= 80) level = 'Critical';
  else if (normalized >= 55) level = 'High';
  else if (normalized >= 30) level = 'Medium';

  if (riskScoreEl) riskScoreEl.textContent = `${normalized}/100`;
  if (riskLevelEl) riskLevelEl.textContent = level;
  if (riskLevelVisualEl) riskLevelVisualEl.textContent = level.toUpperCase();
})();


/* ── 4. QUIZ ENGINE ─────────────────────────── */
(function initQuiz() {
  if (!document.getElementById('quiz-card')) return;

  /* ── Question Bank ── */
  const questions = [
    {
      category: 'SQL Injection',
      categoryClass: 'badge-critical',
      question: 'What vulnerability exists in the following code?',
      code: `const query = "SELECT * FROM users\n  WHERE username = '" + req.body.user + "'\n  AND password = '" + req.body.pass + "'";`,
      options: [
        'Cross-Site Scripting (XSS)',
        'SQL Injection',
        'Weak Password Policy',
        'Insecure Deserialization'
      ],
      correct: 1,
      explanation: 'Correct. Concatenating user input directly into a SQL string allows attackers to manipulate the query. For example, entering \' OR \'1\'=\'1 can bypass authentication entirely.'
    },
    {
      category: 'XSS',
      categoryClass: 'badge-high',
      question: 'Which line of code below introduces a Cross-Site Scripting (XSS) vulnerability?',
      code: `// Option A\ndiv.textContent = userInput;\n\n// Option B\ndiv.innerHTML = userInput;\n\n// Option C\ndiv.setAttribute('data-val', userInput);`,
      options: [
        'div.textContent = userInput',
        'div.setAttribute("data-val", userInput)',
        'div.innerHTML = userInput',
        'None of the above'
      ],
      correct: 2,
      explanation: 'Correct. innerHTML renders HTML and can execute embedded scripts. Use textContent for plain text, or sanitize with DOMPurify if HTML is required.'
    },
    {
      category: 'Secrets',
      categoryClass: 'badge-critical',
      question: 'A developer pushes this code to a public GitHub repository. What is the main security risk?',
      code: `const config = {\n  db_host: 'prod.db.example.com',\n  db_pass: 'SuperSecret#99',\n  api_key: 'sk-live-abc123xyz'\n};`,
      options: [
        'The code will crash at runtime',
        'The database password is too short',
        'Credentials are hardcoded and exposed in source control',
        'The variable name "config" is reserved'
      ],
      correct: 2,
      explanation: 'Correct. Hardcoded credentials in public repositories are immediately visible to anyone. Attackers regularly scan GitHub for leaked API keys and passwords. Use environment variables or a secrets manager.'
    },
    {
      category: 'Passwords',
      categoryClass: 'badge-high',
      question: 'Which of the following is the MOST secure way to store a user\'s password in a database?',
      options: [
        'Store it as plain text for easy retrieval',
        'Encode it with Base64',
        'Hash it with MD5',
        'Hash it with bcrypt and a unique salt'
      ],
      correct: 3,
      explanation: 'Correct. bcrypt is purpose-built for password hashing. It includes salting and has a configurable cost factor that makes brute-forcing slow and expensive.'
    },
    {
      category: 'Input Validation',
      categoryClass: 'badge-medium',
      question: 'A registration form validates user email in JavaScript before submitting. Why is this NOT enough?',
      options: [
        'JavaScript validation is always accurate',
        'Attackers can bypass client-side validation and send raw HTTP requests directly to the server',
        'Email validation is not necessary for security',
        'Browsers automatically validate all form inputs'
      ],
      correct: 1,
      explanation: 'Correct. Client-side validation can be bypassed using tools like Postman, curl, or browser developer tools. Server-side validation is always required as the authoritative check.'
    },
    {
      category: 'Best Practices',
      categoryClass: 'badge-low',
      question: 'What does the Principle of Least Privilege mean in software security?',
      options: [
        'All users should have administrator access for convenience',
        'Users and systems should only have the minimum permissions needed to perform their tasks',
        'Developers should write as little code as possible',
        'Privileges should be granted based on seniority'
      ],
      correct: 1,
      explanation: 'Correct. The Principle of Least Privilege limits the damage an attacker can do by ensuring that compromised accounts or components only have the minimum access required.'
    },
    {
      category: 'MFA',
      categoryClass: 'badge-high',
      question: 'Which Multi-Factor Authentication (MFA) method is considered LEAST secure?',
      options: [
        'Hardware security keys (FIDO2/WebAuthn)',
        'Time-based One-Time Passwords (TOTP) via authenticator app',
        'SMS-based one-time codes',
        'Push notifications via a dedicated auth app'
      ],
      correct: 2,
      explanation: 'Correct. SMS-based MFA is vulnerable to SIM-swapping attacks, where an attacker can intercept verification codes after transferring your phone number to a new SIM card.'
    },
    {
      category: 'XSS Prevention',
      categoryClass: 'badge-high',
      question: 'Which HTTP security header helps mitigate Cross-Site Scripting (XSS) attacks by controlling which scripts can execute?',
      options: [
        'X-Frame-Options',
        'Strict-Transport-Security',
        'Content-Security-Policy (CSP)',
        'X-Content-Type-Options'
      ],
      correct: 2,
      explanation: 'Correct. The Content-Security-Policy header lets you define which sources are trusted for scripts, styles, and other resources. A strict CSP can block most XSS attacks even if an attacker manages to inject a script tag.'
    }
  ];

  /* ── State ── */
  let currentQ  = 0;
  let score     = 0;
  let answered  = false;
  let userAnswers = [];

  /* ── DOM refs ── */
  const qNum        = document.getElementById('q-num');
  const qCat        = document.getElementById('q-category');
  const qText       = document.getElementById('quiz-question');
  const qCodeWrap   = document.getElementById('quiz-code-wrap');
  const qCodeBlock  = document.getElementById('quiz-code-block');
  const qOptions    = document.getElementById('quiz-options');
  const qFeedback   = document.getElementById('quiz-feedback');
  const nextBtn     = document.getElementById('next-btn');
  const progressBar = document.getElementById('progress-bar');
  const progressInfo= document.getElementById('progress-info');
  const scoreDisp   = document.getElementById('score-display');
  const quizCard    = document.getElementById('quiz-card');
  const quizResult  = document.getElementById('quiz-result');
  const resultNum   = document.getElementById('result-num');
  const resultTitle = document.getElementById('result-title');
  const resultMsg   = document.getElementById('result-msg');

  /* ── Load question ── */
  function loadQuestion() {
    if (currentQ >= questions.length) { showResult(); return; }

    answered = false;
    const q  = questions[currentQ];
    const letters = ['A', 'B', 'C', 'D'];

    // header
    qNum.textContent = `Question ${String(currentQ + 1).padStart(2, '0')}`;
    qCat.className   = `badge ${q.categoryClass}`;
    qCat.textContent = q.category;

    // question text
    qText.textContent = q.question;

    // code snippet
    if (q.code) {
      qCodeWrap.style.display = 'block';
      qCodeBlock.textContent  = q.code;
    } else {
      qCodeWrap.style.display = 'none';
    }

    // options
    qOptions.innerHTML = '';
    q.options.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-option';
      btn.id        = `option-${i}`;
      const letter = document.createElement('span');
      letter.className = 'option-letter';
      letter.textContent = letters[i];
      const label = document.createElement('span');
      label.textContent = opt;
      btn.append(letter, label);
      btn.addEventListener('click', () => selectAnswer(i));
      qOptions.appendChild(btn);
    });

    // feedback + next
    qFeedback.className = 'quiz-feedback';
    qFeedback.textContent = '';
    nextBtn.style.display = 'none';

    // progress
    const pct = ((currentQ) / questions.length) * 100;
    progressBar.style.width   = `${pct}%`;
    progressInfo.textContent  = `Question ${currentQ + 1} of ${questions.length}`;
    scoreDisp.textContent     = `Score: ${score}`;
  }

  /* ── Select answer ── */
  function selectAnswer(idx) {
    if (answered) return;
    answered = true;

    const q       = questions[currentQ];
    const correct = q.correct;
    const opts    = qOptions.querySelectorAll('.quiz-option');

    opts.forEach(o => o.disabled = true);

    userAnswers.push({ q: currentQ, selected: idx, correct: correct });

    if (idx === correct) {
      score++;
      opts[idx].classList.add('correct');
      qFeedback.className = 'quiz-feedback correct-fb show';
      qFeedback.textContent = `Correct. ${q.explanation}`;
    } else {
      opts[idx].classList.add('wrong');
      opts[correct].classList.add('correct');
      qFeedback.className = 'quiz-feedback wrong-fb show';
      qFeedback.textContent = `Incorrect. ${q.explanation}`;
    }

    nextBtn.style.display = 'inline-flex';
    scoreDisp.textContent = `Score: ${score}`;
  }

  /* ── Next question ── */
  window.nextQuestion = function () {
    currentQ++;
    if (currentQ >= questions.length) {
      showResult();
    } else {
      loadQuestion();
    }
  };

  /* ── Show result ── */
  function showResult() {
    quizCard.style.display = 'none';
    document.getElementById('quiz-progress').style.display = 'none';
    quizResult.classList.add('show');

    resultNum.textContent = score;

    const pct = Math.round((score / questions.length) * 100);

    let title, msg;
    if (pct === 100) {
      title = '🏆 Perfect Score!';
      msg   = 'Outstanding! You have a solid understanding of secure coding principles. You\'re well on your way to becoming a security-conscious developer.';
    } else if (pct >= 75) {
      title = '🎉 Great Job!';
      msg   = 'You have a good grasp of secure coding concepts. Review the questions you missed and check out the Vulnerabilities and Best Practices pages to strengthen your knowledge.';
    } else if (pct >= 50) {
      title = '📚 Keep Learning!';
      msg   = 'You\'re on the right track! Revisit the Code Review and Best Practices sections to brush up on the topics you found tricky.';
    } else {
      title = '🔍 Room to Grow!';
      msg   = 'Don\'t worry — security is a journey, not a destination. Explore the Vulnerabilities and Code Review pages, then try the quiz again!';
    }

    resultTitle.textContent = title;
    resultMsg.textContent   = msg;

    // Breakdown
    const bd = document.getElementById('result-breakdown');
    if (bd) {
      bd.innerHTML = '';
      const heading = document.createElement('h4');
      heading.className = 'quiz-breakdown-title';
      heading.textContent = 'Question Breakdown';
      bd.appendChild(heading);

      userAnswers.forEach((a, i) => {
        const row = document.createElement('div');
        row.className = 'quiz-breakdown-row';

        const status = document.createElement('span');
        status.className = `quiz-breakdown-status ${a.selected === a.correct ? 'is-correct' : 'is-wrong'}`;
        status.textContent = a.selected === a.correct ? '✓' : '✗';

        const label = document.createElement('span');
        label.className = 'quiz-breakdown-label';
        label.textContent = `Q${i + 1}: ${questions[a.q].category}`;

        const state = document.createElement('span');
        state.className = 'quiz-breakdown-state';
        state.textContent = a.selected === a.correct ? 'Correct' : 'Wrong';

        row.append(status, label, state);
        bd.appendChild(row);
      });
    }
  }

  /* ── Restart ── */
  window.restartQuiz = function () {
    currentQ    = 0;
    score       = 0;
    answered    = false;
    userAnswers = [];

    quizResult.classList.remove('show');
    quizCard.style.display = '';
    document.getElementById('quiz-progress').style.display = '';
    progressBar.style.width = '12.5%';

    loadQuestion();
  };

  // Boot
  loadQuestion();
})();
