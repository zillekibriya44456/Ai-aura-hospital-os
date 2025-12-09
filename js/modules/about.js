/**
 * about.js
 * Renders the hospital details and doctor directory.
 */
import { contextGraph } from '../core/context_graph.js';

export function initAbout() {
    console.log("[About Module] Initializing...");
    renderSystemFeatures();
    renderFacilities();
    renderDoctors();
}

function renderSystemFeatures() {
    const container = document.getElementById('about-features-container');
    if (!container) return; // Must add this ID to HTML first

    container.innerHTML = '';

    // Core System Features (The "How it Works")
    const features = [
        {
            title: "Smart Triage Engine",
            icon: "fa-user-clock",
            desc: "AI-powered intake system that analyzes symptoms in real-time to assign severity scores (1-10) and routing priority.",
            color: "#3b82f6"
        },
        {
            title: "Context-Aware Allocation",
            icon: "fa-project-diagram",
            desc: "Dynamic matchmaking algorithm. It doesn't just find empty beds; it aligns patient needs (infection risk, equipment) with room capabilities.",
            color: "#8b5cf6"
        },
        {
            title: "Doctor AI Workbench",
            icon: "fa-stethoscope",
            desc: "A clinical co-pilot that drafts discharge summaries, suggests diagnoses, and highlights critical lab values instantly.",
            color: "#10b981"
        },
        {
            title: "Hybrid Neural Core",
            icon: "fa-brain",
            desc: "Our unique robust architecture. It seamlessly switches between Cloud AI (Gemini) and Local Edge AI to ensure 100% uptime during outages.",
            color: "#f59e0b"
        }
    ];

    features.forEach(feat => {
        const card = document.createElement('div');
        card.className = "feat-card";
        card.style.cssText = `
            background: white; padding: 24px; border-radius: 16px;
            border: 1px solid #e2e8f0; display:flex; flex-direction:column; gap:12px;
            transition: transform 0.2s; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);
        `;
        card.innerHTML = `
            <div style="font-size:32px; color:${feat.color}; margin-bottom:8px;">
                <i class="fas ${feat.icon}"></i>
            </div>
            <h4 style="margin:0; font-size:18px; color:#1e293b;">${feat.title}</h4>
            <p style="margin:0; font-size:14px; color:#64748b; line-height:1.5;">${feat.desc}</p>
        `;
        container.appendChild(card);
    });
}

function renderFacilities() {
    const container = document.getElementById('about-facilities-grid');
    if (!container) return;

    const facilities = [
        { icon: 'fa-procedures', name: 'Advanced ICU', desc: '100 Ventilator-equipped beds with AI Monitoring.' },
        { icon: 'fa-x-ray', name: 'Radiology Center', desc: '3 Tesla MRI, CT-Scan, and Digital X-Ray Labs.' },
        { icon: 'fa-dna', name: 'Genomic Lab', desc: 'Rapid DNA sequencing for personalized medicine.' },
        { icon: 'fa-ambulance', name: 'Emergency', desc: '24/7 Trauma Center with Helipad access.' },
        { icon: 'fa-heartbeat', name: 'Cardiac Wing', desc: 'Specialized Cath Labs and CCU units.' },
        { icon: 'fa-robot', name: 'Robotic Surgery', desc: 'Da Vinci Surgical Systems for precision ops.' }
    ];

    container.innerHTML = '';
    facilities.forEach(fac => {
        const div = document.createElement('div');
        div.className = "fac-card";
        div.style.cssText = `
            background: white; padding: 20px; border-radius: 12px;
            border: 1px solid #e2e8f0; display: flex; align-items: center; gap: 16px;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
        `;
        div.innerHTML = `
            <div style="font-size: 24px; color: var(--primary); width: 40px; text-align: center;">
                <i class="fas ${fac.icon}"></i>
            </div>
            <div>
                <h4 style="margin: 0; color: var(--secondary); font-size: 16px;">${fac.name}</h4>
                <p style="margin: 4px 0 0 0; color: var(--text-muted); font-size: 13px;">${fac.desc}</p>
            </div>
        `;
        container.appendChild(div);
    });
}

function renderDoctors() {
    const container = document.getElementById('about-doctor-grid');
    if (!container) return;

    const doctors = contextGraph.getAllDoctors();
    container.innerHTML = '';

    doctors.forEach(doc => {
        const card = document.createElement('div');
        card.className = "doc-card";
        card.style.cssText = `
            background: #f8fafc;
            padding: 16px;
            border-radius: 12px;
            text-align: center;
            border: 1px solid #e2e8f0;
            transition: transform 0.2s;
        `;

        // Status Color
        let statusColor = '#94a3b8'; // gray
        if (doc.status === 'Active') statusColor = '#10b981'; // green
        if (doc.status === 'Busy') statusColor = '#f59e0b'; // orange

        card.innerHTML = `
            <div style="font-size: 32px; color: #475569; margin-bottom:10px;"><i class="fas fa-user-md"></i></div>
            <h4 style="font-weight:600; color:#1e293b;">${doc.name}</h4>
            <p style="color:#64748b; font-size:14px;">${doc.specialty}</p>
            <div style="margin-top:10px; display:flex; align-items:center; justify-content:center; gap:6px;">
                <span style="width:8px; height:8px; border-radius:50%; background:${statusColor}; display:inline-block;"></span>
                <span style="font-size:12px; text-transform:uppercase;">${doc.status}</span>
            </div>
        `;

        container.appendChild(card);
    });
}
