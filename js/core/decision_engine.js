/**
 * decision_engine.js
 * 
 * INNOVATION / PATENT NOTE:
 * The "Unified AI Engine". Instead of disparate scripts, this engine acts as the 
 * middleware between the Context Graph (State) and the AI Service (Intelligence).
 * 
 * It standardizes:
 * 1. Intent Detection
 * 2. Context Gathering (Slicing)
 * 3. AI Execution
 * 4. Result Application
 * 5. Explanability formatting
 */

import { aiService } from './aiService.js';
import { contextGraph } from './context_graph.js';

class DecisionEngine {

    /**
     * Run the Triage Workflow for a patient.
     * @param {string} patientId 
     */
    async runTriage(patientId) {
        // 1. Get Context
        const patient = contextGraph.getPatient(patientId);
        if (!patient) throw new Error("Patient not found");

        // 2. Prepare Payload
        const payload = {
            symptoms: patient.symptoms,
            age: patient.age,
            vitals: patient.vitals || {}
        };

        // 3. Call AI
        const result = await aiService.callAI('TRIAGE', payload);

        // 4. Update Graph (State) with AI opinion
        contextGraph.updatePatient(patientId, { triage: result });

        return result;
    }

    /**
     * Run Room Allocation Workflow.
     * @param {string} patientId 
     */
    async runAllocation(patientId) {
        // 1. Get Context (Patient + Available Rooms)
        const slice = contextGraph.getContextSlice('ALLOCATION', patientId);

        // 2. Call AI
        const result = await aiService.callAI('ALLOCATION', slice);

        return result; // We assume the user must confirm this, so we don't update graph yet.
    }

    /**
     * Submit a human override to the learning system.
     */
    submitOverride(type, aiData, userChoice, reason) {
        contextGraph.logOverride(type, aiData, userChoice, reason);
    }
}

export const decisionEngine = new DecisionEngine();
