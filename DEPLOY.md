# Deployment Guide: Aura Hospital OS

This project is a static web application with a simple Python backend for local testing. It can be deployed to any static site host (Vercel, Netlify, GitHub Pages) or a traditional web server (Nginx, Apache).

## 1. Quick Start (Local)
To run the application locally:
```bash
./start_app.sh
```
This will start a local server at `http://localhost:8090`.

## 2. Deploying to Vercel / Netlify (Recommended)
Since the app is primarily static HTML/JS:
1.  Upload the `hopital` folder to your GitHub repository.
2.  Connect your repo to Vercel or Netlify.
3.  **Build Settings**:
    - **Framework Preset**: None / Other
    - **Root Directory**: `.` (switch depending on repo structure)
    - **Build Command**: (Empty)
    - **Output Directory**: `.`
4.  Deploy.

## 3. Configuration
The application uses `js/config.js` for API keys.
> [!WARNING]
> **Security Note:** The current architecture exposes the API Key in the frontend code (`js/config.js`). For a production environment, you should proxy these requests through a backend server to hide your API keys.

## 4. Folder Structure
- `index.html`: Main dashboard (SPA entry point).
- `login.html`: Authentication page.
- `js/`: Core logic and modules.
- `styles.css`: Global styles.

## 5. Troubleshooting
- **API Errors**: If the AI features (Chat, Triage) stop working, check the quota of the API key in `js/config.js`.
- **Login Issues**: Clear your browser's Local Storage (`zk_hospital_users`) if you encounter session issues.
