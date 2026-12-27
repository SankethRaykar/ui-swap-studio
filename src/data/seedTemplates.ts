import type { StudioPage } from '../types'

const LANDING_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PulseFlow — Modern Workflow Automation</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg: #0b0f19;
      --surface: #111827;
      --surface-2: #1a2335;
      --border: #253046;
      --text: #f8fafc;
      --text-muted: #94a3b8;
      --primary: #6366f1;
      --primary-text: #ffffff;
      --accent: #22d3ee;
      --accent-2: #a855f7;
      --success: #10b981;
      --warning: #f59e0b;
      --danger: #ef4444;
      --font-heading: 'Inter', system-ui, sans-serif;
      --font-body: 'Inter', system-ui, sans-serif;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: var(--font-body);
      background-color: var(--bg);
      color: var(--text);
      line-height: 1.6;
      padding-bottom: 64px;
    }
    a { color: inherit; text-decoration: none; }
    .container { max-width: 1080px; margin: 0 auto; padding: 0 24px; }
    .nav {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 18px 24px;
      background-color: rgba(17, 24, 39, 0.85);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--border);
      position: sticky;
      top: 0;
    }
    .brand { display: flex; align-items: center; gap: 10px; font-weight: 800; font-size: 18px; }
    .brand-icon {
      width: 34px; height: 34px; border-radius: 9px;
      background: linear-gradient(135deg, var(--primary), var(--accent-2));
      color: #ffffff; display: flex; align-items: center; justify-content: center;
    }
    .nav-links { display: flex; gap: 24px; color: var(--text-muted); font-size: 14px; font-weight: 500; }
    .nav-actions { display: flex; align-items: center; gap: 10px; }
    .btn-primary {
      display: inline-flex; align-items: center; gap: 8px;
      padding: 10px 20px; border-radius: 9px; border: 1px solid var(--primary);
      background: linear-gradient(135deg, var(--primary), var(--accent-2));
      color: var(--primary-text); font-weight: 600; font-size: 14px; cursor: pointer;
      box-shadow: 0 8px 20px rgba(99, 102, 241, 0.3);
    }
    .btn-secondary {
      display: inline-flex; align-items: center; gap: 8px;
      padding: 10px 20px; border-radius: 9px; border: 1px solid var(--border);
      background-color: var(--surface-2); color: var(--text);
      font-weight: 600; font-size: 14px; cursor: pointer;
    }
    .btn-icon {
      width: 38px; height: 38px; border-radius: 9px;
      border: 1px solid var(--border); background-color: var(--surface-2);
      color: var(--text-muted); display: inline-flex; align-items: center; justify-content: center;
      cursor: pointer;
    }
    .hero { text-align: center; padding: 72px 24px 56px; max-width: 780px; margin: 0 auto; }
    .eyebrow {
      display: inline-block; padding: 6px 14px; border-radius: 9999px;
      border: 1px solid var(--border); background-color: var(--surface);
      color: var(--accent); font-size: 12px; font-weight: 600; margin-bottom: 20px;
      letter-spacing: 0.04em;
    }
    h1 {
      font-family: var(--font-heading); font-size: 46px; line-height: 1.12;
      font-weight: 800; letter-spacing: -0.025em; margin-bottom: 18px;
    }
    .hero p { font-size: 17px; color: var(--text-muted); max-width: 600px; margin: 0 auto 30px; }
    .hero-cta { display: flex; justify-content: center; gap: 14px; flex-wrap: wrap; }
    .section-title { font-family: var(--font-heading); font-size: 28px; font-weight: 700; text-align: center; margin-bottom: 10px; }
    .section-sub { color: var(--text-muted); text-align: center; font-size: 15px; margin-bottom: 36px; }
    .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-bottom: 56px; }
    .card {
      background-color: var(--surface); border: 1px solid var(--border);
      border-radius: 14px; padding: 24px;
      box-shadow: 0 10px 24px rgba(0, 0, 0, 0.2);
    }
    .card-icon {
      width: 42px; height: 42px; border-radius: 10px;
      background-color: var(--surface-2); border: 1px solid var(--border);
      color: var(--accent); display: flex; align-items: center; justify-content: center;
      margin-bottom: 16px;
    }
    .card h3 { font-family: var(--font-heading); font-size: 18px; font-weight: 700; margin-bottom: 8px; }
    .card p { font-size: 14px; color: var(--text-muted); }
    .cta-banner {
      background: linear-gradient(135deg, var(--surface) 0%, var(--surface-2) 100%);
      border: 1px solid var(--border); border-radius: 18px; padding: 40px 32px;
      text-align: center; box-shadow: 0 16px 36px rgba(0, 0, 0, 0.25);
    }
    .cta-banner h2 { font-family: var(--font-heading); font-size: 28px; margin-bottom: 10px; }
    .cta-banner p { color: var(--text-muted); margin-bottom: 24px; font-size: 15px; }
    .footer { margin-top: 48px; padding-top: 24px; border-top: 1px solid var(--border); text-align: center; color: var(--text-muted); font-size: 13px; }
    @media (max-width: 720px) {
      .grid-3 { grid-template-columns: 1fr; }
      h1 { font-size: 32px; }
      .nav-links { display: none; }
    }
  </style>
</head>
<body>
  <header class="nav">
    <a id="nav-brand-link" href="#top" class="brand">
      <span class="brand-icon">
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/></svg>
      </span>
      PulseFlow
    </a>
    <nav class="nav-links">
      <a href="#features">Features</a>
      <a href="#pricing">Pricing</a>
      <a href="#docs">Docs</a>
    </nav>
    <div class="nav-actions">
      <button id="btn-nav-theme" class="btn-icon" type="button" onclick="alert('Theme toggled')">
        <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
      </button>
      <a id="nav-login-btn" href="login.html" class="btn-secondary">Sign In</a>
    </div>
  </header>

  <main class="container">
    <section class="hero">
      <span class="eyebrow">NEW · AI WORKFLOW ENGINE v3.0</span>
      <h1>Ship faster without cookie-cutter templates</h1>
      <p>Automate deployments, sync team analytics, and customize every UI interaction with zero lock-in. Built for high-velocity engineering teams.</p>
      <div class="hero-cta">
        <button id="cta-primary" name="start-trial" type="button" class="btn-primary" onclick="console.log('trial-started')">Start Free Trial</button>
        <a id="cta-demo" href="#demo" class="btn-secondary">Watch Live Demo</a>
      </div>
    </section>

    <section id="features">
      <h2 class="section-title">Everything your stack needs</h2>
      <p class="section-sub">Drag any component style, icon, font, or theme directly onto this canvas.</p>
      <div class="grid-3">
        <article id="card-speed" class="card">
          <div class="card-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/></svg>
          </div>
          <h3>Instant Pipelines</h3>
          <p>Zero-config builds that deploy globally in under 4 seconds with full rollback history.</p>
        </article>
        <article id="card-security" class="card">
          <div class="card-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>
          </div>
          <h3>Enterprise Guardrails</h3>
          <p>Automated compliance audits verify accessibility, IDs, and legacy HTML readiness.</p>
        </article>
        <article id="card-analytics" class="card">
          <div class="card-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></svg>
          </div>
          <h3>Real-Time Insights</h3>
          <p>Track conversions, performance budgets, and legacy fallback coverage in one place.</p>
        </article>
      </div>
    </section>

    <section id="pricing" class="cta-banner">
      <h2>Ready to upgrade your UI identity?</h2>
      <p>Export clean Modern HTML or compatibility-safe Legacy / Flash HTML anytime.</p>
      <div class="hero-cta">
        <button id="cta-pricing-pro" type="button" class="btn-primary" onclick="console.log('upgrade')">Upgrade to Pro</button>
        <a id="cta-contact-sales" href="mailto:sales@pulseflow.dev" class="btn-secondary">Contact Sales</a>
      </div>
    </section>
  </main>

  <footer class="footer container">
    <p>© 2026 PulseFlow Inc. Starter template generated for UI Swap Studio customization.</p>
  </footer>
</body>
</html>`

const DASHBOARD_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PulseFlow — Analytics Dashboard</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg: #0b0f19;
      --surface: #111827;
      --surface-2: #1a2335;
      --border: #253046;
      --text: #f8fafc;
      --text-muted: #94a3b8;
      --primary: #6366f1;
      --primary-text: #ffffff;
      --accent: #22d3ee;
      --accent-2: #a855f7;
      --success: #10b981;
      --warning: #f59e0b;
      --danger: #ef4444;
      --font-heading: 'Inter', system-ui, sans-serif;
      --font-body: 'Inter', system-ui, sans-serif;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: var(--font-body);
      background-color: var(--bg);
      color: var(--text);
      display: flex;
      min-height: 100vh;
    }
    .sidebar {
      width: 220px; background-color: var(--surface); border-right: 1px solid var(--border);
      padding: 20px 14px; flex-shrink: 0;
    }
    .sidebar h2 { font-family: var(--font-heading); font-size: 16px; font-weight: 800; padding: 0 10px 18px; }
    .nav-item {
      display: flex; align-items: center; gap: 10px; padding: 9px 12px;
      border-radius: 8px; color: var(--text-muted); font-size: 14px; font-weight: 500;
      margin-bottom: 4px; text-decoration: none;
    }
    .nav-item.active { background-color: var(--surface-2); color: var(--text); border: 1px solid var(--border); }
    .main { flex: 1; padding: 28px 32px; overflow: hidden; }
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; gap: 12px; flex-wrap: wrap; }
    .header h1 { font-family: var(--font-heading); font-size: 26px; font-weight: 800; }
    .header p { font-size: 13px; color: var(--text-muted); }
    .actions { display: flex; gap: 10px; }
    .btn-primary {
      display: inline-flex; align-items: center; gap: 8px;
      padding: 9px 18px; border-radius: 8px; border: 1px solid var(--primary);
      background-color: var(--primary); color: var(--primary-text);
      font-weight: 600; font-size: 13px; cursor: pointer;
    }
    .btn-secondary {
      display: inline-flex; align-items: center; gap: 8px;
      padding: 9px 16px; border-radius: 8px; border: 1px solid var(--border);
      background-color: var(--surface-2); color: var(--text);
      font-weight: 600; font-size: 13px; cursor: pointer;
    }
    .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 24px; }
    .card {
      background-color: var(--surface); border: 1px solid var(--border);
      border-radius: 12px; padding: 20px; box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
    }
    .stat-label { font-size: 12px; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 6px; }
    .stat-val { font-family: var(--font-heading); font-size: 28px; font-weight: 800; }
    .stat-delta { font-size: 12px; color: var(--success); margin-top: 6px; font-weight: 600; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 13px; }
    th, td { text-align: left; padding: 12px 10px; border-bottom: 1px solid var(--border); }
    th { color: var(--text-muted); font-weight: 600; font-size: 12px; text-transform: uppercase; }
    .badge {
      display: inline-block; padding: 3px 9px; border-radius: 9999px;
      font-size: 11px; font-weight: 600; background-color: var(--surface-2); color: var(--success);
      border: 1px solid var(--border);
    }
    .badge-warn { color: var(--warning); }
    @media (max-width: 720px) {
      .sidebar { display: none; }
      .stats { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <aside class="sidebar">
    <h2>PulseFlow HQ</h2>
    <a class="nav-item active" href="#overview">
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></svg>
      Overview
    </a>
    <a class="nav-item" href="#deployments">
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>
      Deployments
    </a>
    <a class="nav-item" href="#team">
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
      Team Access
    </a>
    <a class="nav-item" href="#billing">
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>
      Billing
    </a>
  </aside>

  <main class="main">
    <div class="header">
      <div>
        <h1>Workspace Overview</h1>
        <p>Live build metrics and recent deployments across all environments.</p>
      </div>
      <div class="actions">
        <button id="btn-export-csv" type="button" class="btn-secondary" onclick="console.log('export-csv')">Export Report</button>
        <button id="btn-new-deploy" type="button" class="btn-primary" onclick="console.log('new-deploy')">New Deployment</button>
      </div>
    </div>

    <div class="stats">
      <div id="stat-revenue" class="card">
        <div class="stat-label">Monthly Revenue</div>
        <div class="stat-val">$48,290</div>
        <div class="stat-delta">+18.4% vs last month</div>
      </div>
      <div id="stat-users" class="card">
        <div class="stat-label">Active Teams</div>
        <div class="stat-val">1,482</div>
        <div class="stat-delta">+94 new this week</div>
      </div>
      <div id="stat-latency" class="card">
        <div class="stat-label">Edge Latency</div>
        <div class="stat-val">38 ms</div>
        <div class="stat-delta">99.98% uptime SLA</div>
      </div>
    </div>

    <div id="table-deployments" class="card">
      <h3 style="font-size: 16px; font-weight: 700; margin-bottom: 6px;">Recent Releases</h3>
      <table>
        <thead>
          <tr>
            <th>Service</th>
            <th>Branch</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>web-storefront</td>
            <td>main</td>
            <td><span class="badge">Live</span></td>
            <td><a id="row-inspect-1" href="#release-1" class="btn-secondary">Inspect</a></td>
          </tr>
          <tr>
            <td>api-gateway</td>
            <td>release/v2.4</td>
            <td><span class="badge badge-warn">Canary</span></td>
            <td><a id="row-inspect-2" href="#release-2" class="btn-secondary">Promote</a></td>
          </tr>
          <tr>
            <td>legacy-portal</td>
            <td>flash-compat</td>
            <td><span class="badge">Live</span></td>
            <td><a id="row-inspect-3" href="#release-3" class="btn-secondary">Rollback</a></td>
          </tr>
        </tbody>
      </table>
    </div>
  </main>
</body>
</html>`

const LOGIN_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Sign In — PulseFlow</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg: #0b0f19;
      --surface: #111827;
      --surface-2: #1a2335;
      --border: #253046;
      --text: #f8fafc;
      --text-muted: #94a3b8;
      --primary: #6366f1;
      --primary-text: #ffffff;
      --accent: #22d3ee;
      --accent-2: #a855f7;
      --success: #10b981;
      --warning: #f59e0b;
      --danger: #ef4444;
      --font-heading: 'Inter', system-ui, sans-serif;
      --font-body: 'Inter', system-ui, sans-serif;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: var(--font-body);
      background: linear-gradient(160deg, var(--bg) 0%, var(--surface) 100%);
      color: var(--text);
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
    }
    .card {
      width: 100%; max-width: 420px;
      background-color: var(--surface); border: 1px solid var(--border);
      border-radius: 16px; padding: 32px;
      box-shadow: 0 24px 48px rgba(0, 0, 0, 0.35);
      backdrop-filter: blur(12px);
    }
    .logo-badge {
      width: 44px; height: 44px; border-radius: 12px;
      background: linear-gradient(135deg, var(--primary), var(--accent-2));
      color: #ffffff; display: flex; align-items: center; justify-content: center;
      margin: 0 auto 18px;
    }
    h1 { font-family: var(--font-heading); font-size: 24px; font-weight: 800; text-align: center; margin-bottom: 6px; }
    .sub { text-align: center; font-size: 14px; color: var(--text-muted); margin-bottom: 24px; }
    .social-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 20px; }
    .btn-secondary {
      display: inline-flex; align-items: center; justify-content: center; gap: 8px;
      width: 100%; padding: 10px 14px; border-radius: 9px;
      border: 1px solid var(--border); background-color: var(--surface-2);
      color: var(--text); font-weight: 600; font-size: 13px; cursor: pointer;
    }
    .divider { text-align: center; font-size: 12px; color: var(--text-muted); margin-bottom: 18px; }
    .field { margin-bottom: 16px; }
    label { display: block; font-size: 13px; font-weight: 500; margin-bottom: 6px; color: var(--text); }
    input {
      width: 100%; padding: 10px 12px; border-radius: 8px;
      border: 1px solid var(--border); background-color: var(--bg);
      color: var(--text); font-size: 14px; outline: none;
    }
    .btn-primary {
      display: inline-flex; align-items: center; justify-content: center; gap: 8px;
      width: 100%; padding: 11px 18px; border-radius: 9px;
      border: 1px solid var(--primary);
      background: linear-gradient(135deg, var(--primary), var(--accent-2));
      color: var(--primary-text); font-weight: 700; font-size: 14px; cursor: pointer;
      margin-top: 6px;
    }
    .footer-note { text-align: center; font-size: 13px; color: var(--text-muted); margin-top: 20px; }
    .footer-note a { color: var(--accent); text-decoration: none; font-weight: 600; }
  </style>
</head>
<body>
  <div id="auth-card" class="card">
    <div class="logo-badge">
      <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
    </div>
    <h1>Welcome back</h1>
    <p class="sub">Sign in to your PulseFlow workspace</p>

    <div class="social-row">
      <button id="btn-sso-github" type="button" class="btn-secondary" onclick="console.log('github')">GitHub</button>
      <button id="btn-sso-google" type="button" class="btn-secondary" onclick="console.log('google')">Google</button>
    </div>

    <div class="divider">or continue with email</div>

    <form id="login-form" action="/api/auth/login" method="POST">
      <div class="field">
        <label for="email">Work Email</label>
        <input id="email" name="email" type="email" placeholder="alex@company.com" required />
      </div>
      <div class="field">
        <label for="password">Password</label>
        <input id="password" name="password" type="password" placeholder="••••••••" required />
      </div>
      <button id="btn-submit-login" name="submit-login" type="submit" class="btn-primary">Sign In to Studio</button>
    </form>

    <p class="footer-note">Don't have an account? <a id="link-signup" href="#signup">Create workspace</a></p>
  </div>
</body>
</html>`

export const SEED_TEMPLATES: Omit<StudioPage, 'originalHooks' | 'past' | 'future' | 'updatedAt'>[] = [
  {
    id: 'page-landing',
    filename: 'index.html',
    title: 'Landing Page',
    originalHtml: LANDING_HTML,
    html: LANDING_HTML,
    activeThemeId: 'theme-midnight-indigo',
    activeFontId: 'font-inter',
  },
  {
    id: 'page-dashboard',
    filename: 'dashboard.html',
    title: 'Dashboard',
    originalHtml: DASHBOARD_HTML,
    html: DASHBOARD_HTML,
    activeThemeId: 'theme-midnight-indigo',
    activeFontId: 'font-inter',
  },
  {
    id: 'page-login',
    filename: 'login.html',
    title: 'Login',
    originalHtml: LOGIN_HTML,
    html: LOGIN_HTML,
    activeThemeId: 'theme-midnight-indigo',
    activeFontId: 'font-inter',
  },
]
