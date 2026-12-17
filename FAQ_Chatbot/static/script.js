// script.js
/**
 * CodeAlpha AI Internship - FAQ Chatbot Frontend Script
 * This file handles client-side event listeners, visual UI updates, 
 * asynchronous POST requests to our Flask server, and layout management.
 */

document.addEventListener('DOMContentLoaded', () => {
    // --- Cached Dom References ---
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const chatMessages = document.getElementById('chat-messages');
    const chatLoading = document.getElementById('chat-loading');
    const clearChatBtn = document.getElementById('clear-chat-btn');
    const welcomeTime = document.getElementById('welcome-time');
    const suggestionChips = document.querySelectorAll('.suggest-chip');
    const categoryItems = document.querySelectorAll('.category-item');
    let selectedCategory = 'all';

    // --- Helper Functions ---
    
    /**
     * Formats the current local time into a human-readable 12-hour AM/PM string.
     * Example: "02:45 PM"
     */
    function getFormattedTime() {
        const now = new Date();
        let hours = now.getHours();
        const minutes = now.getMinutes().toString().padStart(2, '0');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12; // convert '0' hour to '12'
        return `${hours.toString().padStart(2, '0')}:${minutes} ${ampm}`;
    }

    // Set initial welcome message timestamp to the current local time
    if (welcomeTime) {
        welcomeTime.textContent = getFormattedTime();
    }

    /**
     * Automatically scrolls the chat messages view container to the very bottom.
     */
    function scrollToBottom() {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    /**
     * Inserts a message bubble into the conversation viewport.
     * 
     * @param {string} sender - Who sent the message ("bot" or "user")
     * @param {string} text - Message text or answer content
     * @param {object} metadata - Optional analysis info (confidence, category)
     */
    function appendMessage(sender, text, metadata = null) {
        const timeStr = getFormattedTime();
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message', `${sender}-message`, 'fade-in');

        // Create specific layout depending on user vs bot
        if (sender === 'user') {
            messageDiv.innerHTML = `
                <div class="message-avatar">
                    <i class="fa-solid fa-circle-user"></i>
                </div>
                <div class="message-bubble">
                    <div class="message-header">
                        <span class="sender-name">You</span>
                        <span class="message-time">${timeStr} <i class="fa-solid fa-check-double checkmark"></i></span>
                    </div>
                    <p>${escapeHTML(text)}</p>
                </div>
            `;
        } else {
            // Bot message layout (with optional metadata pills)
            let metadataHTML = '';
            if (metadata) {
                const confidence = metadata.confidence || 0;
                const category = metadata.category || '';
                
                // Determine confidence badge color based on match strength
                const confidenceClass = confidence >= 0.5 ? 'confidence-high' : 'confidence-low';
                
                metadataHTML = `
                    <div class="meta-pills">
                        <span class="meta-pill ${confidenceClass}">
                            <i class="fa-solid fa-chart-bar"></i> Similarity: ${confidence}
                        </span>
                        ${category ? `
                        <span class="meta-pill category-tag">
                            <i class="fa-solid fa-tag"></i> ${category}
                        </span>` : ''}
                    </div>
                `;
            }

            messageDiv.innerHTML = `
                <div class="message-avatar">
                    <i class="fa-solid fa-robot"></i>
                </div>
                <div class="message-bubble">
                    <div class="message-header">
                        <span class="sender-name">AlphaBot</span>
                        <span class="message-time">${timeStr}</span>
                    </div>
                    <div>${text}</div>
                    ${metadataHTML}
                </div>
            `;
        }

        chatMessages.appendChild(messageDiv);
        scrollToBottom();
    }

    /**
     * Simple utility to sanitize raw text input and prevent Cross-Side Scripting (XSS).
     */
    function escapeHTML(str) {
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    // --- Interactive Submit Logic ---

    /**
     * Submits a question string to the server backend and renders the response.
     * @param {string} rawMessage - Clear text message.
     */
    async function handleQuerySubmit(rawMessage) {
        const query = rawMessage.trim();
        if (!query) return;

        // 1. Display User Message in right-aligned bubble
        appendMessage('user', query);

        // 2. Clear user input text box
        userInput.value = '';

        // 3. Show Loading Spinner
        chatLoading.classList.remove('hidden');
        scrollToBottom();

        try {
            // 4. Fire API call to Flask /chat route
            const response = await fetch('/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ message: query, category: selectedCategory }),
            });

            if (!response.ok) {
                throw new Error(`HTTP Error status ${response.status}`);
            }

            const data = await response.json();

            // Simulate minor system analytical delay for optimal UX animation feel (450ms)
            setTimeout(() => {
                // 5. Hide loading animation
                chatLoading.classList.add('hidden');

                // 6. Display response block
                appendMessage('bot', data.answer, {
                    confidence: data.confidence,
                    category: data.category
                });
            }, 450);

        } catch (error) {
            console.error('Chat error:', error);
            
            setTimeout(() => {
                chatLoading.classList.add('hidden');
                appendMessage('bot', `<span class="text-rose">Oops, I failed to communicate with the flask backend. Make sure 'python app.py' is running on port 5000 and dependencies are correctly initialized! Error: ${error.message}</span>`);
            }, 450);
        }
    }

    // --- Event Listeners ---

    // 1. Listen for Form submission (hitting Enter keys or clicking Send Plane)
    chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = userInput.value;
        handleQuerySubmit(text);
    });

    // 2. Clear Chat History Button Handler
    clearChatBtn.addEventListener('click', () => {
        if (confirm("Are you sure you want to clear your current conversation history?")) {
            // Delete all message nodes except the initial welcome block
            const initialWelcome = chatMessages.firstElementChild;
            chatMessages.innerHTML = '';
            if (initialWelcome) {
                chatMessages.appendChild(initialWelcome);
                // Refresh the welcome timestamp to the exact clear moment
                welcomeTime.textContent = getFormattedTime();
            }
            scrollToBottom();
        }
    });

    // 3. Setup Chip click event listeners
    suggestionChips.forEach(chip => {
        chip.addEventListener('click', () => {
            const chosenText = chip.textContent;
            handleQuerySubmit(chosenText);
        });
    });

    // 4. Sidebar Category Filter decoration (Visual feedback only on standard static UI)
    categoryItems.forEach(item => {
        item.addEventListener('click', () => {
            categoryItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            
            selectedCategory = item.getAttribute('data-category') || 'all';
            
            // Log for debugging
            console.log(`Filtering FAQ categories visually: ${selectedCategory}`);
            
            // System announcement
            appendMessage('bot', `You filtered by Category: <strong>${selectedCategory}</strong>. Ask me a question from this area and I will perform TF-IDF matching on my datasets!`);
        });
    });
});
