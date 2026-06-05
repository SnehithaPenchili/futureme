// API Base configuration
// If served from Express (localhost:5000), use relative paths. Otherwise, point to port 5000.
const API_BASE = window.location.origin.includes('localhost:5000') || window.location.origin.includes('127.0.0.1:5000')
    ? ''
    : 'http://localhost:5000';

// App State
let userProfile = null;
let generatedData = null;
let chatHistory = [];
let loadingInterval = null;

/**
 * Switch between application steps/views
 */
function showStep(stepId) {
    const steps = ['setup-step', 'loading-step', 'result-step'];
    steps.forEach(id => {
        const el = document.getElementById(id);
        if (id === stepId) {
            el.style.display = 'block';
            // Trigger browser reflow for CSS transitions
            el.offsetHeight; 
            el.classList.add('active');
        } else {
            el.classList.remove('active');
            el.style.display = 'none';
        }
    });
}

/**
 * Setup and animate loading text prompts
 */
function startLoadingAnimation() {
    const loadingText = document.getElementById('loading-text');
    const prompts = [
        "Reaching out to your timeline...",
        "Connecting variables to the future...",
        "Gathering wisdom from hurdles yet passed...",
        "Analyzing current bottlenecks & struggles...",
        "Synthesizing your 3 immediate strategic moves...",
        "Drafting your FutureMe transmission..."
    ];
    
    let index = 0;
    loadingText.innerText = prompts[0];
    
    loadingInterval = setInterval(() => {
        index = (index + 1) % prompts.length;
        // Fade out slightly before changing text
        loadingText.style.opacity = 0.5;
        setTimeout(() => {
            loadingText.innerText = prompts[index];
            loadingText.style.opacity = 1;
        }, 300);
    }, 2200);
}

function stopLoadingAnimation() {
    if (loadingInterval) {
        clearInterval(loadingInterval);
        loadingInterval = null;
    }
}

/**
 * Handle form generation request
 */
async function handleGenerate(event) {
    event.preventDefault();

    // Disable button to prevent duplicate clicks
    const generateBtn = document.getElementById('generate-btn');
    generateBtn.disabled = true;

    // Collect values
    const name = document.getElementById('form-name').value.trim();
    const age = document.getElementById('form-age').value.trim();
    const goal = document.getElementById('form-goal').value.trim();
    const struggle = document.getElementById('form-struggle').value.trim();
    const vision = document.getElementById('form-vision').value.trim();
    const tone = document.querySelector('input[name="form-tone"]:checked').value;

    // Save profile for later context
    userProfile = { name, age, goal, struggle, oneYearVision: vision, tone };

    // Shift to loading phase
    showStep('loading-step');
    startLoadingAnimation();

    try {
        const response = await fetch(`${API_BASE}/api/generate-futureme`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userProfile)
        });

        const result = await response.json();

        if (result.success) {
            generatedData = result.data;
            populateResults();
            showStep('result-step');
            showToast(`Wisdom card generated successfully!`, 'success');
        } else {
            throw new Error(result.error || 'Failed to generate content');
        }
    } catch (err) {
        console.error(err);
        showToast(err.message || 'FutureMe could not respond right now. Try again.', 'error');
        showStep('setup-step');
    } finally {
        stopLoadingAnimation();
        generateBtn.disabled = false;
    }
}

/**
 * Populate generated results in step 3
 */
function populateResults() {
    if (!generatedData) return;

    // Tone Badge and Identity
    const tonePill = document.getElementById('res-identity-pill');
    tonePill.innerText = `${userProfile.tone} • Future Self`;
    
    const identityTitle = document.getElementById('res-identity-title');
    identityTitle.innerText = generatedData.futureIdentity || 'The Future You';

    // Letter Message
    const messageEl = document.getElementById('res-message');
    messageEl.innerText = generatedData.message || '';

    // Next Moves Checklist
    const movesList = document.getElementById('res-moves-list');
    movesList.innerHTML = '';
    
    const moves = generatedData.nextMoves || [];
    moves.forEach((move, idx) => {
        const li = document.createElement('li');
        li.innerHTML = `
            <div class="checklist-check">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
            </div>
            <span>${move}</span>
        `;
        li.addEventListener('click', () => {
            li.classList.toggle('checked');
        });
        movesList.appendChild(li);
    });

    // Habit
    document.getElementById('res-habit').innerText = generatedData.habit || 'Focus on your core tasks.';

    // Warning
    document.getElementById('res-warning').innerText = generatedData.warning || 'Do not waste time.';

    // Mantra
    document.getElementById('res-mantra').innerText = generatedData.mantra ? `“${generatedData.mantra}”` : 'Focus and execute.';

    // Hide Chat panel initially
    document.getElementById('chat-section').classList.remove('active');
    
    // Reset Chat messages status
    chatHistory = [];
}

/**
 * Copy results package to clipboard
 */
function copyResults() {
    if (!generatedData) return;

    const movesText = (generatedData.nextMoves || []).map((m, i) => `${i + 1}. ${m}`).join('\n');
    
    const shareTemplate = `--- FUTUREME REFLECTION RESULTS ---
Future Identity: ${generatedData.futureIdentity}
Tone of Self: ${userProfile.tone}

[Message from the Future Self]
"${generatedData.message}"

[Next 3 Moves]
${movesText}

[Small Daily Habit]
${generatedData.habit}

[Future Warning]
${generatedData.warning}

[Mantra]
"${generatedData.mantra}"
---------------------------------
Generated via Snehitha's Labs`;

    navigator.clipboard.writeText(shareTemplate)
        .then(() => {
            showToast('Result copied to clipboard!', 'success');
        })
        .catch(err => {
            console.error('Failed to copy text: ', err);
            showToast('Failed to copy to clipboard.', 'error');
        });
}

/**
 * Initialize and open Chat Mode
 */
function startChatMode() {
    const chatSection = document.getElementById('chat-section');
    const chatBox = document.getElementById('chat-box');
    const chatToneInfo = document.getElementById('chat-active-tone');
    
    chatToneInfo.innerText = `Connected • ${userProfile.tone} Mode`;
    chatSection.classList.add('active');
    
    // Clear chat box and load welcome message
    chatBox.innerHTML = '';
    chatHistory = [];

    const welcomeMsg = `Hello ${userProfile.name}. I am the version of you who successfully achieved our goal: "${userProfile.goal}". Looking back from the future, I know exactly what it took. Ask me anything.`;
    
    appendChatMessage('futureme', welcomeMsg);
    
    // Scroll chat section into view smoothly
    chatSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/**
 * Send user chat message to the server
 */
async function sendChatMessage() {
    const inputEl = document.getElementById('user-chat-input');
    const question = inputEl.value.trim();
    if (!question) return;

    // Append user message to box & history
    appendChatMessage('user', question);
    inputEl.value = '';

    // Add typing loader indicator
    const chatBox = document.getElementById('chat-box');
    const typingBubble = document.createElement('div');
    typingBubble.id = 'chat-typing-indicator';
    typingBubble.className = 'typing-bubble';
    typingBubble.innerHTML = `
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
    `;
    chatBox.appendChild(typingBubble);
    chatBox.scrollTop = chatBox.scrollHeight;

    // Prepare payload
    // chatHistory on frontend maintains { role: 'user'|'futureme', message: '...' }
    const payload = {
        userProfile,
        chatHistory,
        question
    };

    // Push current message to history context
    chatHistory.push({ role: 'user', message: question });

    try {
        const response = await fetch(`${API_BASE}/api/chat-futureme`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        const result = await response.json();
        
        // Remove typing indicator
        const indicator = document.getElementById('chat-typing-indicator');
        if (indicator) indicator.remove();

        if (result.success) {
            const reply = result.reply;
            appendChatMessage('futureme', reply);
            chatHistory.push({ role: 'futureme', message: reply });
        } else {
            throw new Error(result.error || 'Failed to fetch reply');
        }
    } catch (err) {
        console.error(err);
        const indicator = document.getElementById('chat-typing-indicator');
        if (indicator) indicator.remove();
        
        showToast('FutureMe connection lost. Try sending again.', 'error');
        // Remove user question from history so they can retry
        chatHistory.pop();
    }
}

/**
 * Handle Enter Key in input
 */
function handleKeyPress(e) {
    if (e.key === 'Enter') handleGenerate(e);
}

function handleChatKeyPress(e) {
    if (e.key === 'Enter') sendChatMessage();
}

/**
 * Append message bubble to Chatbox DOM
 */
function appendChatMessage(role, text) {
    const chatBox = document.getElementById('chat-box');
    const bubble = document.createElement('div');
    bubble.className = `chat-bubble chat-bubble-${role === 'user' ? 'user' : 'ai'}`;
    
    // Replace newlines with <br> to format paragraphs properly
    bubble.innerHTML = text.replace(/\n/g, '<br>');
    
    chatBox.appendChild(bubble);
    chatBox.scrollTop = chatBox.scrollHeight;
}

/**
 * Display toast alert
 */
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    // Icon selection
    const icon = type === 'success' 
        ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${window.getComputedStyle(document.documentElement).getPropertyValue('--success-color')}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`
        : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${window.getComputedStyle(document.documentElement).getPropertyValue('--error-color')}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`;

    toast.innerHTML = `
        ${icon}
        <span>${message}</span>
    `;
    container.appendChild(toast);

    // Auto-remove toast
    setTimeout(() => {
        toast.style.opacity = 0;
        toast.style.transform = 'translateY(20px)';
        toast.style.transition = 'all 0.3s ease';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3500);
}

/**
 * Reset App to setup form
 */
function resetApp() {
    generatedData = null;
    chatHistory = [];
    document.getElementById('reflection-form').reset();
    showStep('setup-step');
    showToast('Reflection card reset.', 'success');
}
