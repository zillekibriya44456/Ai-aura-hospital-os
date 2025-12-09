# Aura Hospital OS

**Aura Hospital OS** is a futuristic, AI-powered specialized hospital operating system designed to streamline patient triage, resource allocation, and clinical decision-making.

![Aura OS](https://via.placeholder.com/800x400?text=Aura+Hospital+OS)

## 🚀 Features

-   **AI Triage & Diagnosis**: Real-time patient assessment using Google Gemini.
-   **Intelligent Resource Allocation**: Smart room and bed management.
-   **Interactive Hospital Map**: Visual layout of the facility.
-   **Staff & Patient Portals**: Targeted interfaces for different users.
-   **Analytics Dashboard**: Live overview of hospital status.

## 🛠️ Installation & Setup

1.  **Clone the repository**:
    ```bash
    git clone https://github.com/yourusername/aura-hospital-os.git
    cd aura-hospital-os
    ```

2.  **Configuration**:
    -   Open `js/config.js`.
    -   **IMPORTANT**: Replace the `GEMINI_API_KEY` with your own Google Gemini API key.
    -   *Note: Do not commit your real API key to a public GitHub repository.*

3.  **Run Locally**:
    ```bash
    ./start_app.sh
    ```
    Or simply serve the directory with any static server (e.g., `python3 -m http.server 8090`).

4.  **Visit**: Open `http://localhost:8090` in your browser.

## 📦 Deployment

This is a static web application. You can deploy it easily to:
-   **Vercel**
-   **Netlify**
-   **GitHub Pages**

Just upload the files (excluding `start_app.sh` if not needed) and point the build to the root directory.

## 🛑 Disclaimer
This is a demonstration project. **Do not use for real medical emergencies.**
The AI recommendations are for simulation purposes only.

## 📄 License
MIT
