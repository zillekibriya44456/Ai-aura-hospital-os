/**
 * context_graph.js
 * 
 * INNOVATION / PATENT NOTE:
 * The "Hospital Context Graph" is a novel data structure that maintains a live, 
 * relational map of the hospital's state. Unlike traditional RDBMS (rows/tables),
 * this graph allows the AI engine to traverse relationships (e.g., "Find all doctors
 * assigned to patients with severity > 8 in ICU").
 * 
 * It serves as the single source of truth for the AI's "World Model".
 */

class ContextGraph {
    constructor() {
        // Nodes
        this.patients = new Map();
        this.doctors = new Map();
        this.rooms = new Map();
        this.tasks = new Map();

        // Edges (Relationships) are stored on the nodes or as separate maps if needed.
        // For this frontend demo, we store edges on the objects (e.g., patient.assignedDoctorId).

        // Operational Logs (Human-in-the-Loop Feedback)
        this.aiOverrides = [];

        // LOAD FROM "DB" (LocalStorage)
        this.loadState();
    }

    /**
     * Persistence Layer (Simulated Database)
     */
    saveState() {
        const state = {
            patients: Array.from(this.patients.entries()),
            doctors: Array.from(this.doctors.entries()),
            rooms: Array.from(this.rooms.entries()),
            aiOverrides: this.aiOverrides
        };
        localStorage.setItem('aura_db_v1', JSON.stringify(state));
        // console.log("DB Saved");
    }

    loadState() {
        const raw = localStorage.getItem('aura_db_v1');
        if (raw) {
            const state = JSON.parse(raw);
            this.patients = new Map(state.patients);
            this.doctors = new Map(state.doctors);
            this.rooms = new Map(state.rooms);
            this.aiOverrides = state.aiOverrides || [];
            console.log("DB Loaded", this.patients.size, "patients");
        } else {
            console.log("No DB found, seeding demo data.");
            this.initDump();
            this.saveState();
        }
    }

    /**
     * Seed the graph with initial demo state.
     */
    initDump() {
        console.log("Graph: seeding initial data...");

        // User Requested Capacity (v2.2):
        // ICU: 100, General: 200, Private: 50

        let idCounter = 1;

        // 1. ICU Beds (100)
        for (let i = 0; i < 100; i++) {
            this.addRoom({
                id: `R-ICU-${idCounter++}`,
                type: 'Room',
                name: `ICU Bed ${i + 1}`,
                roomType: 'ICU',
                status: Math.random() > 0.5 ? 'Occupied' : 'Available',
                features: ['Ventilator', 'Monitor'],
                proximityToNurseStation: 'Close'
            });
        }

        // 2. General Ward Beds (200)
        for (let i = 0; i < 200; i++) {
            this.addRoom({
                id: `R-GEN-${idCounter++}`,
                type: 'Room',
                name: `General Ward ${i + 1}`,
                roomType: 'General',
                status: Math.random() > 0.3 ? 'Occupied' : 'Available',
                features: ['Standard Bed'],
                proximityToNurseStation: 'Medium'
            });
        }

        // 3. Private Rooms (50)
        for (let i = 0; i < 50; i++) {
            this.addRoom({
                id: `R-PVT-${idCounter++}`,
                type: 'Room',
                name: `Private Room ${i + 1}`,
                roomType: 'Private',
                status: Math.random() > 0.7 ? 'Occupied' : 'Available', // More validation availability
                features: ['En-suite', 'TV', 'Guest Bed'],
                proximityToNurseStation: 'Far'
            });
        }

        // Doctors (20 diverse specialists)
        const specialties = ['Cardiology', 'Neurology', 'Orthopedics', 'Pediatrics', 'Oncology', 'Dermatology', 'Psychiatry', 'Radiology', 'Surgery', 'General'];
        const names = [
            'Dr. House', 'Dr. Strange', 'Dr. Grey', 'Dr. Watson', 'Dr. Zhivago',
            'Dr. Jekyll', 'Dr. McCoy', 'Dr. Who', 'Dr. Quinn', 'Dr. Dolittle',
            'Dr. Dre', 'Dr. Phil', 'Dr. Oz', 'Dr. Seuss', 'Dr. Lecter',
            'Dr. Doom', 'Dr. Evil', 'Dr. Strangelove', 'Dr. No', 'Dr. Octopus'
        ];

        for (let i = 0; i < names.length; i++) {
            this.addDoctor({
                id: `D-${100 + i}`,
                name: names[i],
                specialty: specialties[i % specialties.length],
                status: Math.random() > 0.3 ? 'Active' : (Math.random() > 0.5 ? 'Busy' : 'Off-Duty'),
                experience: Math.floor(Math.random() * 20) + 5 + ' years'
            });
        }
    }

    // --- CRUD Operations ---

    addPatient(patientData) {
        const id = patientData.id || `P-${Date.now()}`;
        const patient = {
            id,
            ...patientData,
            timestamp: new Date(),
            history: [], // Event log
            triage: null, // Stores AI Triage result
            assignedRoomId: null,
            assignedDoctorId: null
        };
        this.patients.set(id, patient);
        this.saveState();
        return patient;
    }

    updatePatient(id, data) {
        const p = this.patients.get(id);
        if (p) {
            this.patients.set(id, { ...p, ...data });
            this.saveState();
        }
    }

    getPatient(id) {
        return this.patients.get(id);
    }

    getAllPatients() {
        return Array.from(this.patients.values());
    }

    addRoom(room) {
        this.rooms.set(room.id, room);
    }

    getAllRooms() {
        return Array.from(this.rooms.values());
    }

    addDoctor(doc) {
        this.doctors.set(doc.id, doc);
    }

    getAllDoctors() {
        return Array.from(this.doctors.values());
    }

    // --- INNOVATION: Context Slicing ---

    /**
     * Export a "slice" of the graph relevant to a specific decision.
     * This minimizes the token count sent to the AI while preserving necessary context.
     * 
     * @param {string} type - 'TRIAGE_CONTEXT', 'ALLOCATION_CONTEXT'
     * @param {string} focusId - The ID of the node in focus (e.g., patientId)
     */
    getContextSlice(type, focusId) {
        switch (type) {
            case 'ALLOCATION':
                return {
                    patient: this.patients.get(focusId),
                    availableRooms: Array.from(this.rooms.values()).filter(r => r.status === 'Available')
                };
            case 'TRIAGE':
                // For triage, we just need the patient data usually, 
                // but in a complex system, we might include epidemic stats (graph global nodes).
                return this.patients.get(focusId);
            default:
                return {};
        }
    }

    // --- INNOVATION: Human-in-the-Loop Logging ---

    logOverride(decisionType, aiSuggestion, userSelection, reason) {
        const logEntry = {
            timestamp: new Date(),
            type: decisionType,
            aiSuggestion,
            userSelection,
            reason
        };
        this.aiOverrides.push(logEntry);
        console.log("ContextGraph: AI Override Logged", logEntry);
        // In a real system, this would be pushed to a training dataset endpoint.
    }
}

// Singleton
export const contextGraph = new ContextGraph();
