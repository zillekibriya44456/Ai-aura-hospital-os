/**
 * hospital_map.js
 * 
 * Interactive SVG Map.
 */

import { contextGraph } from '../core/context_graph.js';

export class HospitalMap {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
    }

    render() {
        if (!this.container) return;

        const rooms = contextGraph.getAllRooms();

        // Simple 100x100 Grid System for Demo
        let svgContent = '';

        rooms.forEach(room => {
            // Default coords if not present
            const x = room.x || (Math.random() * 80);
            const y = room.y || (Math.random() * 80);

            let fill = '#e2e8f0'; // Gray
            if (room.status === 'Available') fill = '#10b981'; // Green
            if (room.status === 'Occupied') fill = '#ef4444'; // Red
            if (room.type === 'ICU') fill = '#3b82f6'; // Blue

            svgContent += `
                <g class="map-room" data-id="${room.id}" style="cursor: pointer" onclick="alert('${room.name}: ${room.status}')">
                    <rect x="${x}" y="${y}" width="15" height="15" rx="2" fill="${fill}" stroke="#fff" stroke-width="0.5"/>
                    <text x="${x + 7.5}" y="${y + 10}" font-size="4" text-anchor="middle" fill="white" font-weight="bold">${room.id.split('-')[1]}</text>
                </g>
            `;
        });

        this.container.innerHTML = `
            <svg viewBox="0 0 100 100" class="w-full h-full bg-gray-50 border rounded">
                <!-- Background Grid -->
                <defs>
                    <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                        <path d="M 10 0 L 0 0 0 10" fill="none" stroke="gray" stroke-width="0.1"/>
                    </pattern>
                </defs>
                <rect width="100" height="100" fill="url(#grid)" />
                
                ${svgContent}
            </svg>
        `;
    }
}
