/**
 * appointments.js
 * 
 * Booking system logic.
 */

import { contextGraph } from '../core/context_graph.js';
import { aiService } from '../core/aiService.js';

export function initAppointments() {
    renderAppointmentsList();

    const form = document.getElementById('booking-form');
    if (form) {
        form.addEventListener('submit', handleBooking);
    }
}

async function handleBooking(e) {
    e.preventDefault();
    const name = document.getElementById('booking-name').value;
    const reason = document.getElementById('booking-reason').value;
    const date = document.getElementById('booking-date').value;

    if (!name || !date) return;

    // AI Check for conflicts or optimization
    // (Mocking an AI optimization step)
    const btn = e.target.querySelector('button');
    const oldText = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Checking Availability...';

    await new Promise(r => setTimeout(r, 600)); // Mock delay

    const appointment = {
        id: `APT-${Date.now()}`,
        patientName: name,
        reason,
        date,
        status: 'Scheduled'
    };

    // We don't have a separate appointments map in contextGraph yet, let's add it ad-hoc or modify contextGraph.
    // Ideally we update contextGraph to support appointments.
    // For now, we'll store in a simple array in localStorage to support the feature without breaking shared state structure excessively.

    let apts = JSON.parse(localStorage.getItem('aura_appointments') || '[]');
    apts.push(appointment);
    localStorage.setItem('aura_appointments', JSON.stringify(apts));

    renderAppointmentsList();
    e.target.reset();
    btn.innerHTML = oldText;
    alert('Appointment Confirmed');
}

function renderAppointmentsList() {
    const container = document.getElementById('appointments-list');
    if (!container) return;

    const apts = JSON.parse(localStorage.getItem('aura_appointments') || '[]');
    container.innerHTML = '';

    if (apts.length === 0) {
        container.innerHTML = '<p class="text-gray-500 text-center py-4">No upcoming appointments.</p>';
        return;
    }

    apts.sort((a, b) => new Date(a.date) - new Date(b.date));

    apts.forEach(apt => {
        const div = document.createElement('div');
        div.className = 'flex justify-between items-center p-3 bg-white border rounded mb-2 shadow-sm';
        div.innerHTML = `
            <div>
                <div class="font-bold text-gray-800">${apt.patientName}</div>
                <div class="text-xs text-gray-500">${apt.reason}</div>
            </div>
            <div class="text-right">
                <div class="font-mono text-sm text-blue-600">${new Date(apt.date).toLocaleString()}</div>
                <span class="text-xs px-2 py-0.5 rounded bg-green-100 text-green-700">${apt.status}</span>
            </div>
        `;
        container.appendChild(div);
    });
}
