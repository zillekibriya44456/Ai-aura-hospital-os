/**
 * admin.js
 * 
 * Manages CRUD operations for Patients and Doctors.
 */

import { contextGraph } from '../core/context_graph.js';

export function initAdmin() {
    // This function will be called by app.js to initialize admin views
    renderDoctorFunctionality();
    renderPatientFunctionality();
}

/**
 * Renders Doctor List and Add Doctor Form
 * (Assuming we add an Admin View to HTML)
 */
function renderDoctorFunctionality() {
    // Logic to populate a doctor list table if present
    const table = document.getElementById('admin-doctor-table-body');
    if (!table) return;

    const render = () => {
        table.innerHTML = '';
        contextGraph.getAllDoctors().forEach(doc => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td class="p-3 border-b">${doc.name}</td>
                <td class="p-3 border-b">${doc.specialty}</td>
                <td class="p-3 border-b"><span class="px-2 py-1 rounded text-xs ${doc.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}">${doc.status}</span></td>
                <td class="p-3 border-b">
                    <button class="text-red-500 hover:text-red-700 btn-delete-doc" data-id="${doc.id}"><i class="fas fa-trash"></i></button>
                </td>
            `;
            table.appendChild(tr);
        });

        // Attach delete listeners
        document.querySelectorAll('.btn-delete-doc').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.dataset.id;
                if (confirm('Delete doctor?')) {
                    contextGraph.doctors.delete(id);
                    contextGraph.saveState();
                    render();
                }
            });
        });
    };

    render();

    // Add Doctor Form
    const form = document.getElementById('admin-add-doctor-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('doc-name-input').value;
            const specialty = document.getElementById('doc-specialty-input').value;

            contextGraph.addDoctor({
                id: `D-${Date.now()}`,
                name,
                specialty,
                status: 'Active'
            });
            contextGraph.saveState();
            form.reset();
            render();
            alert('Doctor Added');
        });
    }
}

function renderPatientFunctionality() {
    // Similar logic for patients list could go here
}
