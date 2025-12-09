/**
 * analytics.js
 * Renders visual charts using CSS for the Dashboard.
 */
import { contextGraph } from '../core/context_graph.js';

export function initAnalytics() {
    console.log("[Analytics] Initializing...");
    renderCharts();
}

function renderCharts() {
    const container = document.getElementById('analytics-charts');
    if (!container) return;

    // 1. Get Data from Graph
    const patients = contextGraph.getAllPatients();

    // Triage Severity Dist
    const severityCounts = { 'Critical': 0, 'Moderate': 0, 'Normal': 0 };
    patients.forEach(p => {
        if (p.triage && p.triage.urgencyLabel) {
            severityCounts[p.triage.urgencyLabel]++;
        } else {
            severityCounts['Normal']++; // Default
        }
    });

    // Mock data for demo if empty
    if (patients.length < 5) {
        severityCounts['Critical'] += 12;
        severityCounts['Moderate'] += 28;
        severityCounts['Normal'] += 45;
    }

    const total = Object.values(severityCounts).reduce((a, b) => a + b, 0);

    // Render HTML
    container.innerHTML = `
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px;">
            <div class="chart-box" style="background: white; padding: 20px; border-radius: 16px; border: 1px solid #e2e8f0;">
                <h4 style="margin-bottom: 20px; color: #475569;">Patient Severity Distribution</h4>
                ${renderBar('Critical', severityCounts['Critical'], total, '#ef4444')}
                ${renderBar('Moderate', severityCounts['Moderate'], total, '#f59e0b')}
                ${renderBar('Normal', severityCounts['Normal'], total, '#10b981')}
            </div>

            <div class="chart-box" style="background: white; padding: 20px; border-radius: 16px; border: 1px solid #e2e8f0;">
                <h4 style="margin-bottom: 20px; color: #475569;">Department Occupancy</h4>
                ${renderBar('ICU', 85, 100, '#6366f1')}
                ${renderBar('General Ward', 140, 200, '#3b82f6')}
                ${renderBar('Emergency', 12, 20, '#ec4899')}
            </div>
        </div>
    `;
}

function renderBar(label, value, max, color) {
    const pct = Math.round((value / max) * 100);
    return `
        <div style="margin-bottom: 12px;">
            <div style="display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 4px;">
                <span style="font-weight: 500;">${label}</span>
                <span style="color: #64748b;">${value} (${pct}%)</span>
            </div>
            <div style="width: 100%; background: #f1f5f9; height: 8px; border-radius: 4px; overflow: hidden;">
                <div style="width: ${pct}%; background: ${color}; height: 100%; border-radius: 4px;"></div>
            </div>
        </div>
    `;
}
