/**
 * patient_portal.js
 * 
 * INNOVATION / PATENT NOTE:
 * "Virtual Recovery Companion". A context-aware chatbot that knows the patient's 
 * specific procedure and discharge instruction, offering personalized aftercare guidance.
 */

import { aiService } from '../core/aiService.js';

export function initPatientPortal() {
    console.log("[Patient Portal] Initializing...");
    const sendBtn = document.getElementById('btn-chat-send');
    const input = document.getElementById('chat-input');

    if (sendBtn && input) {
        console.log("[Patient Portal] Chat Interface Found. Attaching listeners.");
        sendBtn.addEventListener('click', () => handleSend(input));
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleSend(input);
        });

        // Debug Tool: Add a visible Test Button
        const header = document.querySelector('.chat-header');
        if (header) {
            const testBtn = document.createElement('button');
            testBtn.innerText = "🔌 Test AI Connection";
            testBtn.className = "btn btn-sm btn-outline";
            testBtn.style.marginTop = "10px";
            testBtn.onclick = async () => {
                testBtn.innerText = "Testing...";
                try {
                    const result = await aiService.callAI('CHAT', { question: "Ping", patientId: "TEST" });
                    if (result.answer && !result.answer.includes("OFFLINE")) {
                        alert("✅ SUCCESS! AI is connected.\nResponse: " + result.answer);
                        testBtn.innerText = "✅ Online";
                    } else {
                        alert("❌ CONNECTION FAILED.\n" + result.answer);
                        testBtn.innerText = "❌ Offline";
                    }
                } catch (e) {
                    alert("❌ CRITICAL ERROR:\n" + e.message);
                }
            };
            header.appendChild(testBtn);
        }
    } else {
        console.error("[Patient Portal] Chat Elements NOT found!");
    }
}

async function handleSend(inputElement) {
    const text = inputElement.value;
    if (!text.trim()) return;

    // 1. Add User Message
    addMessage(text, 'user');
    inputElement.value = '';

    // 2. Show Loading Indicator
    const loadingId = addMessage('...', 'bot typing');

    try {
        // 3. Call Real AI
        const aiResponse = await aiService.callAI('CHAT', { question: text, patientId: 'CURRENT_USER' });

        // 4. Remove Loading & Show Answer
        removeMessage(loadingId);
        if (aiResponse && aiResponse.answer) {
            addMessage(aiResponse.answer, 'bot');
        } else {
            addMessage("I'm having trouble connecting. Please try again.", 'bot error');
        }
    } catch (err) {
        removeMessage(loadingId);
        addMessage("Connection error. Please check your network.", 'bot error');
        console.error(err);
    }
}

function removeMessage(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
}

function addMessage(text, type) {
    const container = document.getElementById('chat-messages');
    const div = document.createElement('div');
    const id = 'msg-' + Date.now();
    div.id = id;

    // Handle specific styles
    div.className = `msg ${type}`;
    if (type.includes('typing')) {
        div.classList.add('pulse'); // Assumes global pulse or we can add inline
        div.style.opacity = '0.7';
        div.style.fontStyle = 'italic';
        div.innerText = text;
    } else {
        // Parse basic Markdown for "Gemini-like" feel
        // 1. Bold: **text** -> <b>text</b>
        // 2. Lists: - item -> <li>item</li>
        // 3. Line breaks: \n -> <br>

        let html = text
            .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>') // Bold
            .replace(/\n- (.*)/g, '<br>• $1')      // Bullet points
            .replace(/\n/g, '<br>');               // Line breaks

        div.innerHTML = html;
    }

    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
    return id;
}
