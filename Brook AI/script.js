document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chatForm');
    const chatInput = document.getElementById('chatInput');
    const sendBtn = document.getElementById('sendBtn');
    const chatContainer = document.getElementById('chatContainer');
    const errorNotification = document.getElementById('errorNotification');
    const errorMessage = document.getElementById('errorMessage');

    // Previous mock chat history based on the report
    const initialHistory = [
        {
            role: 'user',
            text: 'What was the total revenue for 2026?',
            time: '09:42 AM'
        },
        {
            role: 'ai',
            text: 'The total revenue for the fiscal year 2026 was **$14.2M**, representing a 14.5% increase year-over-year. This growth was largely driven by expansion into European markets during Q3.',
            time: '09:42 AM'
        }
    ];

    // Format time helper
    const getCurrentTime = () => {
        return new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    };

    // Render a single message
    const renderMessage = (role, text, time) => {
        const isUser = role === 'user';
        
        const wrapper = document.createElement('div');
        wrapper.className = `message-wrapper mb-4 ${isUser ? 'user-message' : 'ai-message'}`;
        
        // Convert markdown bold to HTML bold for simple rendering
        const formattedText = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

        if (isUser) {
            wrapper.innerHTML = `
                <div class="message-content">
                    <div class="message-bubble shadow-sm rounded-4 rounded-top-right-0 p-3">
                        <p class="mb-0">${formattedText}</p>
                    </div>
                    <small class="text-muted mt-1 d-block time-stamp">${time}</small>
                </div>
            `;
        } else {
            wrapper.innerHTML = `
                <div class="d-flex gap-3">
                    <div class="avatar-sm rounded-circle bg-primary-soft text-primary d-flex align-items-center justify-content-center flex-shrink-0">
                        <i class="bi bi-robot"></i>
                    </div>
                    <div class="message-content">
                        <div class="message-bubble bg-white border shadow-sm rounded-4 rounded-top-left-0 p-3">
                            <p class="mb-0 text-dark">${formattedText}</p>
                        </div>
                        <small class="text-muted mt-1 d-block time-stamp">${time}</small>
                    </div>
                </div>
            `;
        }

        chatContainer.appendChild(wrapper);
        scrollToBottom();
    };

    // Render typing indicator
    const showTypingIndicator = () => {
        const wrapper = document.createElement('div');
        wrapper.className = 'message-wrapper ai-message mb-4 typing-container';
        wrapper.id = 'typingIndicator';
        
        wrapper.innerHTML = `
            <div class="d-flex gap-3">
                <div class="avatar-sm rounded-circle bg-primary-soft text-primary d-flex align-items-center justify-content-center flex-shrink-0">
                    <i class="bi bi-robot"></i>
                </div>
                <div class="message-content">
                    <div class="message-bubble bg-white border shadow-sm rounded-4 rounded-top-left-0 p-2">
                        <div class="typing-indicator">
                            <div class="typing-dot"></div>
                            <div class="typing-dot"></div>
                            <div class="typing-dot"></div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        chatContainer.appendChild(wrapper);
        scrollToBottom();
    };

    const removeTypingIndicator = () => {
        const indicator = document.getElementById('typingIndicator');
        if (indicator) {
            indicator.remove();
        }
    };

    // Scroll to bottom of chat
    const scrollToBottom = () => {
        chatContainer.scrollTop = chatContainer.scrollHeight;
    };

    const showError = (message) => {
        errorMessage.textContent = message;
        errorNotification.style.display = 'block';
        // Auto-hide after 5 seconds
        setTimeout(() => {
            errorNotification.style.display = 'none';
        }, 5000);
    };

    // Mock API Interaction
    const mockSendQuestion = async (question) => {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const lowerQ = question.toLowerCase();
                
                // Simulate rate limit / error
                if (lowerQ.includes('error') || lowerQ.includes('limit')) {
                    reject({ message: 'API Rate Limit Exceeded. Please try again later.' });
                    return;
                }
                
                // Simple mock responses based on keywords
                if (lowerQ.includes('margin')) {
                    resolve("The net margin for 2026 was **22.4%**, which is an increase of 3.2% compared to the previous year.");
                } else if (lowerQ.includes('opex') || lowerQ.includes('costs')) {
                    resolve("Operational expenses (OpEx) were stable at **$4.1M**, despite facing inflationary pressures throughout the year.");
                } else if (lowerQ.includes('hi') || lowerQ.includes('hello')) {
                    resolve("Hello! How can I help you analyze the Annual Financial Report today?");
                } else {
                    resolve("Based on the report, I don't have specific data for that query, but the overall financial health shows strong growth and stable operational costs.");
                }
            }, 1500); // 1.5s simulated delay
        });
    };

    // Form submission handler
    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const question = chatInput.value.trim();
        if (!question) return;

        // Hide any previous errors
        errorNotification.style.display = 'none';

        // 1. Render user message
        renderMessage('user', question, getCurrentTime());
        
        // 2. Clear input & disable form
        chatInput.value = '';
        sendBtn.disabled = true;
        chatInput.disabled = true;

        // 3. Show typing indicator
        showTypingIndicator();

        try {
            // 4. Fetch response from mock API
            const responseText = await mockSendQuestion(question);
            
            // 5. Remove typing indicator & render AI response
            removeTypingIndicator();
            renderMessage('ai', responseText, getCurrentTime());
            
        } catch (error) {
            // Handle error state
            removeTypingIndicator();
            showError(error.message || 'An unexpected error occurred.');
        } finally {
            // 6. Re-enable form
            chatInput.disabled = false;
            chatInput.focus();
            // Input event listener handles sendBtn disabled state
        }
    });

    // Input state management
    chatInput.addEventListener('input', () => {
        sendBtn.disabled = chatInput.value.trim().length === 0;
    });

    // Render initial history
    initialHistory.forEach(msg => {
        renderMessage(msg.role, msg.text, msg.time);
    });
});
