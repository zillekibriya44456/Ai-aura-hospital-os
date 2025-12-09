/**
 * doctor_workbench.js
 * 
 * INNOVATION / PATENT NOTE:
 * "Generative Clinical Documentation". The workbench allows doctors to input 
 * shorthand bullet points, and the AI expands them into full SOAP notes 
 * and discharge summaries, reducing administrative burnout.
 */

import { aiService } from '../core/aiService.js';
import { contextGraph } from '../core/context_graph.js';

export function initDoctorWorkbench() {
    renderPatientList();

    const btnGen = document.getElementById('btn-gen-summary');
    if (btnGen) {
        btnGen.addEventListener('click', generateClinicalSummary);
    }
}

function renderPatientList() {
    const list = document.getElementById('doc-patient-list');
    if (!list) return;

    list.innerHTML = '';
    const patients = contextGraph.getAllPatients();

    patients.forEach(p => {
        const li = document.createElement('li');
        li.innerHTML = `
            <strong>${p.name}</strong>
            <div class="text-xs text-gray-500">${p.triage ? p.triage.suggestedDept : 'Unprocessed'}</div>
        `;
        li.addEventListener('click', () => {
            // Set Active
            document.querySelectorAll('#doc-patient-list li').forEach(el => el.classList.remove('active'));
            li.classList.add('active');

            openWorkspace(p);
        });
        list.appendChild(li);
    });
}

function openWorkspace(patient) {
    document.getElementById('doc-patient-header').innerText = `Treating: ${patient.name}`;
    document.getElementById('doc-workspace-content').classList.remove('hidden');

    // Store current patient ID on the button for reference
    document.getElementById('btn-gen-summary').dataset.pid = patient.id;
}

async function generateClinicalSummary() {
    const notes = document.getElementById('doc-notes').value;
    const pid = document.getElementById('btn-gen-summary').dataset.pid;
    const patient = contextGraph.getPatient(pid);

    if (!notes) return alert("Please enter some notes first.");

    const outputDiv = document.getElementById('doc-ai-output');
    const summaryText = document.getElementById('doc-summary-text');

    outputDiv.classList.remove('hidden');
    summaryText.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating insights...';

    // Call AI
    const result = await aiService.callAI('DIAGNOSIS', { notes, patient });

    let html = `
        <div class="mb-3">
            <strong>Summary:</strong>
            <p>${result.summary}</p>
        </div>
        
        <div class="mb-3">
            <strong>Suggested Actions:</strong>
            <ul class="list-disc pl-5">
                ${result.suggestions.map(s => `<li>${s}</li>`).join('')}
            </ul>
        </div>

        <div class="bg-blue-100 p-2 rounded text-sm text-blue-800">
            <strong>Patient-Friendly Explanation:</strong>
            <p>${result.patientExplanation}</p>
        </div>
    `;

    summaryText.innerHTML = html;
}
