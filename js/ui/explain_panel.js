/**
 * explain_panel.js
 * 
 * INNOVATION / PATENT NOTE:
 * A reusable "Explainability Widget" that demystifies AI decisions.
 * This component standardizes how "Black Box" AI logic is presented to clinical staff,
 * fostering trust and safety.
 */

export class ExplainPanel {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
    }

    /**
     * Render the explanation UI.
     * @param {object} data - { title, explanation, confidence, features }
     */
    render(data) {
        if (!this.container) return;

        const confidencePercent = Math.round((data.confidence || 0.9) * 100);

        let colorClass = 'text-green-600';
        if (confidencePercent < 70) colorClass = 'text-yellow-600';
        if (confidencePercent < 50) colorClass = 'text-red-600';

        this.container.innerHTML = `
            <div class="explain-box bg-blue-50 border-l-4 border-blue-500 p-4 rounded shadow-sm my-4">
                <div class="flex justify-between items-center mb-2">
                    <h4 class="font-bold text-blue-800 text-sm uppercase tracking-wide">
                        <i class="fas fa-robot mr-2"></i> AI Insight
                    </h4>
                    <span class="text-xs font-mono bg-white px-2 py-1 rounded border ${colorClass}">
                        Confidence: ${confidencePercent}%
                    </span>
                </div>
                
                <p class="text-gray-700 mb-3 text-sm leading-relaxed">
                    ${data.explanation}
                </p>

                ${data.features ? `
                    <div class="text-xs text-gray-500 mt-2 pt-2 border-t border-blue-100">
                        <strong>Key Factors:</strong> ${data.features.join(', ')}
                    </div>
                ` : ''}
            </div>
        `;

        // Simple animation
        this.container.style.opacity = '0';
        this.container.classList.remove('hidden');
        setTimeout(() => {
            this.container.style.transition = 'opacity 0.5s';
            this.container.style.opacity = '1';
        }, 10);
    }

    clear() {
        if (this.container) {
            this.container.innerHTML = '';
            this.container.classList.add('hidden');
        }
    }
}
