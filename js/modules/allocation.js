/**
 * allocation.js
 * 
 * INNOVATION / PATENT NOTE:
 * "Context-Aware Resource Matching". Instead of just showing empty beds, 
 * this module asks the AI to rank available beds against the specific 
 * clinical needs of the patient (e.g., negative pressure for infectious diseases).
 */

import { decisionEngine } from '../core/decision_engine.js';
import { contextGraph } from '../core/context_graph.js';
import { ExplainPanel } from '../ui/explain_panel.js';

export function initAllocation() {
    renderOverview();
}

/**
 * Stage 1: The Summary Dashboard
 * Shows 3 Big Cards (ICU, General, Private) with high-level stats.
 */
function renderOverview() {
    const grid = document.getElementById('room-grid');
    if (!grid) return;

    grid.innerHTML = '';
    grid.className = 'allocation-overview-grid'; // Switch to overview grid layout

    // Group Data
    const rooms = contextGraph.getAllRooms();
    const groups = {
        'ICU': { icon: 'fa-heartbeat', color: 'var(--primary)', rooms: rooms.filter(r => r.roomType === 'ICU') },
        'General Ward': { icon: 'fa-procedures', color: '#10b981', rooms: rooms.filter(r => r.roomType === 'General') },
        'Private Room': { icon: 'fa-star', color: '#f59e0b', rooms: rooms.filter(r => r.roomType === 'Private') }
    };

    Object.keys(groups).forEach(type => {
        const data = groups[type];
        const total = data.rooms.length;
        const free = data.rooms.filter(r => r.status === 'Available').length;
        const occupied = total - free;
        const pct = Math.round((occupied / total) * 100);

        const card = document.createElement('div');
        card.className = 'alloc-summary-card';
        card.innerHTML = `
            <div class="icon-box" style="background:${data.color}20; color:${data.color}">
                <i class="fas ${data.icon}"></i>
            </div>
            <div class="info-box">
                <h3>${type}</h3>
                <div class="stats-row">
                    <span class="stat-item"><strong style="color:${data.color}">${free}</strong> Available</span>
                    <span class="stat-item text-muted">/ ${total} Total</span>
                </div>
                <div class="progress-bar-mini">
                    <div class="fill" style="width:${pct}%; background:${data.color}"></div>
                </div>
                <p class="status-text">${pct}% Occupancy</p>
            </div>
        `;

        card.addEventListener('click', () => {
            renderCategoryDetails(type, data.rooms);
        });

        grid.appendChild(card);
    });
}

/**
 * Stage 2: The Detailed Grid
 * Shows individual beds for the selected category.
 */
function renderCategoryDetails(type, rooms) {
    const grid = document.getElementById('room-grid');
    if (!grid) return;

    grid.innerHTML = '';
    grid.className = 'room-map-grid'; // Switch back to grid layout

    // Header with Back Button
    const header = document.createElement('div');
    header.className = 'detail-header';
    header.style.cssText = "grid-column: 1 / -1; display:flex; gap:16px; align-items:center; margin-bottom:20px;";
    header.innerHTML = `
        <button class="btn btn-outline btn-sm" id="btn-back-alloc"><i class="fas fa-arrow-left"></i> Back</button>
        <h3 style="margin:0;">${type} Availability</h3>
    `;
    grid.appendChild(header);

    // Bind Back Button
    document.getElementById('btn-back-alloc').addEventListener('click', () => {
        renderOverview();
    });

    // Render Room Cards
    rooms.forEach(room => {
        const div = document.createElement('div');
        div.className = `room-card ${room.status === 'Occupied' ? 'occupied' : ''}`;
        div.innerHTML = `
            <div class="room-icon"><i class="fas fa-bed"></i></div>
            <h4 class="font-bold">${room.name}</h4>
            <div class="mt-2">
                <span class="text-xs px-2 py-1 rounded border ${room.status === 'Occupied' ? 'bg-red-50 border-red-200 text-red-600' : 'bg-green-50 border-green-200 text-green-600'}">
                    ${room.status}
                </span>
            </div>
        `;
        // Click to allocate
        div.addEventListener('click', () => {
            if (room.status === 'Available') openAllocationModal(room);
        });
        grid.appendChild(div);
    });
}

function openAllocationModal(targetRoom) {
    // Find the highest priority patient without a room
    const pendingPatient = contextGraph.getAllPatients()
        .filter(p => !p.assignedRoomId && p.triage)
        .sort((a, b) => b.triage.severityScore - a.triage.severityScore)[0];

    if (!pendingPatient) {
        alert("No pending patients available to assign.");
        return;
    }

    const modal = document.getElementById('allocation-modal');
    modal.classList.remove('hidden');
    document.getElementById('alloc-patient-name').innerText = pendingPatient.name;

    // Run AI Allocation Logic
    runAIAllocation(pendingPatient, targetRoom);
}

async function runAIAllocation(patient, targetRoom) {
    const container = document.getElementById('alloc-options-list');
    container.innerHTML = '<div class="p-4 text-center">AI ranking rooms... <i class="fas fa-spinner fa-spin"></i></div>';

    // AI Call
    const result = await decisionEngine.runAllocation(patient.id);

    // Render Ranking
    container.innerHTML = '';

    const explainPanel = new ExplainPanel('alloc-explain-container');

    // Check if the user-clicked room is the recommended one
    const isRecommended = result.recommendedRoomId === targetRoom.id;

    explainPanel.render({
        explanation: isRecommended
            ? `Excellent match! ${targetRoom.name} matches the patient's severity and needs.`
            : `AI actually recommends <strong>${result.rankedOptions[0].roomName}</strong> instead, based on patient condition.`,
        confidence: 0.88,
        features: ['Infection Risk', 'Equipment Check']
    });

    // List options
    result.rankedOptions.forEach(opt => {
        const div = document.createElement('div');
        div.className = 'alloc-option-item flex justify-between items-center';
        if (opt.roomId === targetRoom.id) div.style.borderColor = 'var(--primary)';

        div.innerHTML = `
            <div>
                <strong>${opt.roomName}</strong>
                <p class="text-xs text-gray-500">${opt.reason}</p>
            </div>
            <div class="font-bold text-blue-600">${opt.matchScore}% Match</div>
        `;
        div.addEventListener('click', () => {
            // Assign
            contextGraph.updatePatient(patient.id, { assignedRoomId: opt.roomId });

            // Log if override
            if (opt.roomId !== result.recommendedRoomId) {
                decisionEngine.submitOverride('BED_ALLOCATION', result, opt.id, "User preference");
            }

            // Update room status
            const room = contextGraph.rooms.get(opt.roomId);
            room.status = 'Occupied';

            document.getElementById('allocation-modal').classList.add('hidden');
            renderRoomGrid(); // Refresh UI
            alert(`Assigned ${patient.name} to ${opt.roomName}`);
        });
        container.appendChild(div);
    });
}
