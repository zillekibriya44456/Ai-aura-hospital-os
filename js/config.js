/**
 * config.js
 * 
 * Stores application-wide configuration and secrets.
 * WARNING: available to the client browser. Do not store sensitive production keys here.
 */

export const CONFIG = {
    // Google Gemini API Key
    // User provided key (sanitized): 
    GEMINI_API_KEY: "YOUR_GEMINI_API_KEY_HERE",

    // API Endpoint for Gemini Flash Lite (Optimized for Quota)
    GEMINI_API_URL: "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent"
};
