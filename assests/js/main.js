// ===== GLOBAL STATE MANAGEMENT =====
const TripPlanner = {
    // Application state
    state: {
        currentPage: 'home',
        user: null,
        currentTrip: null,
        theme: 'hills',
        region: 'north',
        aiAssistantOpen: false
    },
    
    // Initialize application
    init() {
        this.loadState();
        this.setupEventListeners();
        this.applyTheme();
        this.updateUI();
        
        console.log('Trip Planner India initialized');
    },
    
    // Load state from localStorage
    loadState() {
        const savedState = localStorage.getItem('tripPlannerState');
        if (savedState) {
            this.state = { ...this.state, ...JSON.parse(savedState) };
        }
    },
    
    // Save state to localStorage
    saveState() {
        localStorage.setItem('tripPlannerState', JSON.stringify(this.state));
    },
    
    // Setup global event listeners
    setupEventListeners() {
        // Theme switcher
        document.querySelectorAll('[data-theme-switch]').forEach(button => {
            button.addEventListener('click', (e) => {
                const theme = e.target.dataset.themeSwitch;
                this.setTheme(theme);
            });
        });
        
        // Region switcher
        document.querySelectorAll('[data-region-switch]').forEach(button => {
            button.addEventListener('click', (e) => {
                const region = e.target.dataset.regionSwitch;
                this.setRegion(region);
            });
        });
        
        // AI Assistant toggle
        const aiToggle = document.getElementById('aiAssistantToggle');
        if (aiToggle) {
            aiToggle.addEventListener('click', () => this.toggleAIAssistant());
        }
        
        // Navigation links
        document.querySelectorAll('a[data-page]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = e.target.dataset.page;
                this.navigateTo(page);
            });
        });
        
        // Save state before unload
        window.addEventListener('beforeunload', () => this.saveState());
    },
    
    // Set theme globally
    setTheme(theme) {
        this.state.theme = theme;
        this.applyTheme();
        this.saveState();
        this.dispatchEvent('themeChanged', { theme });
    },
    
    // Apply theme to document
    applyTheme() {
        document.documentElement.setAttribute('data-theme', this.state.theme);
        document.documentElement.setAttribute('data-region', this.state.region);
    },
    
    // Set region globally
    setRegion(region) {
        this.state.region = region;
        this.applyTheme();
        this.saveState();
        this.dispatchEvent('regionChanged', { region });
    },
    
    // Toggle AI Assistant
    toggleAIAssistant() {
        this.state.aiAssistantOpen = !this.state.aiAssistantOpen;
        const assistant = document.getElementById('aiAssistant');
        if (assistant) {
            assistant.classList.toggle('active');
        }
        this.saveState();
    },
    
    // Navigate to page
    navigateTo(page) {
        this.state.currentPage = page;
        window.location.href = `${page}.html`;
    },
    
    // Update UI based on state
    updateUI() {
        // Update active navigation
        document.querySelectorAll('.navbar-link').forEach(link => {
            if (link.dataset.page === this.state.currentPage) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });
        
        // Update theme/region indicators
        document.querySelectorAll('.current-theme').forEach(el => {
            el.textContent = this.state.theme;
            el.style.backgroundColor = `var(--theme-primary)`;
        });
        
        document.querySelectorAll('.current-region').forEach(el => {
            el.textContent = this.state.region;
            el.style.backgroundColor = `var(--region-color)`;
        });
    },
    
    // Create a new trip
    createTrip(tripData) {
        this.state.currentTrip = {
            id: `trip_${Date.now()}`,
            createdAt: new Date().toISOString(),
            status: 'draft',
            ...tripData
        };
        
        this.saveState();
        this.dispatchEvent('tripCreated', { trip: this.state.currentTrip });
        
        return this.state.currentTrip;
    },
    
    // Update trip
    updateTrip(updates) {
        if (this.state.currentTrip) {
            this.state.currentTrip = {
                ...this.state.currentTrip,
                ...updates,
                updatedAt: new Date().toISOString()
            };
            
            this.saveState();
            this.dispatchEvent('tripUpdated', { trip: this.state.currentTrip });
        }
    },
    
    // Get current trip
    getCurrentTrip() {
        return this.state.currentTrip;
    },
    
    // Clear current trip
    clearCurrentTrip() {
        this.state.currentTrip = null;
        this.saveState();
    },
    
    // Custom event dispatcher
    dispatchEvent(eventName, detail) {
        const event = new CustomEvent(eventName, { detail });
        document.dispatchEvent(event);
    },
    
    // Format currency
    formatCurrency(amount) {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0
        }).format(amount);
    },
    
    // Format date
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    },
    
    // Show toast notification
    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `
            <span>${message}</span>
            <button class="toast-close">&times;</button>
        `;
        
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? 'var(--success)' : 
                        type === 'error' ? 'var(--error)' : 
                        type === 'warning' ? 'var(--warning)' : 
                        'var(--info)'};
            color: white;
            padding: var(--space-md) var(--space-lg);
            border-radius: var(--radius-md);
            box-shadow: var(--shadow-lg);
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: var(--space-md);
            z-index: 1000;
            animation: slideIn 0.3s ease;
        `;
        
        document.body.appendChild(toast);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 5000);
        
        // Close button
        toast.querySelector('.toast-close').addEventListener('click', () => {
            toast.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        });
    }
};

// ===== AI ASSISTANT =====
class AIAssistant {
    constructor() {
        this.messages = [];
        this.isTyping = false;
    }
    
    init() {
        this.setupUI();
        this.setupEventListeners();
    }
    
    setupUI() {
        // Create AI Assistant UI if not exists
        if (!document.getElementById('aiAssistant')) {
            const assistantHTML = `
                <div id="aiAssistant" class="ai-assistant">
                    <div class="ai-header">
                        <h4>Travel Assistant</h4>
                        <button class="ai-close">&times;</button>
                    </div>
                    <div class="ai-messages"></div>
                    <div class="ai-input">
                        <input type="text" placeholder="Ask me anything about your trip..." />
                        <button class="ai-send">Send</button>
                    </div>
                </div>
            `;
            
            document.body.insertAdjacentHTML('beforeend', assistantHTML);
        }
    }
    
    setupEventListeners() {
        const assistant = document.getElementById('aiAssistant');
        const closeBtn = assistant.querySelector('.ai-close');
        const sendBtn = assistant.querySelector('.ai-send');
        const input = assistant.querySelector('input');
        
        closeBtn.addEventListener('click', () => {
            assistant.classList.remove('active');
        });
        
        sendBtn.addEventListener('click', () => this.sendMessage(input.value));
        
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage(input.value);
            }
        });
    }
    
    async sendMessage(message) {
        if (!message.trim() || this.isTyping) return;
        
        // Add user message
        this.addMessage(message, 'user');
        
        // Clear input
        const input = document.querySelector('#aiAssistant input');
        input.value = '';
        
        // Show typing indicator
        this.showTyping();
        
        // Simulate AI response (replace with actual API call)
        setTimeout(() => {
            const response = this.generateResponse(message);
            this.addMessage(response, 'ai');
            this.hideTyping();
        }, 1000);
    }
    
    addMessage(text, sender) {
        const message = {
            id: Date.now(),
            text,
            sender,
            timestamp: new Date().toISOString()
        };
        
        this.messages.push(message);
        this.renderMessage(message);
    }
    
    renderMessage(message) {
        const messagesContainer = document.querySelector('.ai-messages');
        const messageHTML = `
            <div class="ai-message ${message.sender}">
                <div class="ai-avatar">${message.sender === 'user' ? '👤' : '🤖'}</div>
                <div class="ai-content">
                    <p>${message.text}</p>
                    <span class="ai-time">${new Date(message.timestamp).toLocaleTimeString()}</span>
                </div>
            </div>
        `;
        
        messagesContainer.insertAdjacentHTML('beforeend', messageHTML);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
    
    showTyping() {
        this.isTyping = true;
        const messagesContainer = document.querySelector('.ai-messages');
        const typingHTML = `
            <div class="ai-message ai typing">
                <div class="ai-avatar">🤖</div>
                <div class="ai-content">
                    <div class="typing-indicator">
                        <span></span>
                        <span></span>
                        <span></span>
                    </div>
                </div>
            </div>
        `;
        
        messagesContainer.insertAdjacentHTML('beforeend', typingHTML);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
    
    hideTyping() {
        this.isTyping = false;
        const typingIndicator = document.querySelector('.typing-indicator');
        if (typingIndicator) {
            typingIndicator.parentElement.parentElement.remove();
        }
    }
    
    generateResponse(userMessage) {
        const responses = {
            greetings: [
                "Hello! I'm your travel assistant. How can I help you plan your trip today?",
                "Namaste! Ready to explore incredible India? What would you like to know?",
                "Welcome! I'm here to make your trip planning smooth and exciting!"
            ],
            itinerary: "Based on your preferences, I recommend visiting popular attractions during morning hours to avoid crowds. Would you like me to suggest a detailed day-by-day plan?",
            hotels: "I can help you find the perfect accommodation! What's your budget range and preferred amenities?",
            transport: "For inter-city travel, I suggest checking train availability 3 months in advance. Flights can be booked 6-8 weeks ahead for best prices.",
            budget: "A typical 7-day trip in India ranges from ₹15,000 (budget) to ₹50,000+ (luxury) per person excluding flights. I can help optimize your budget!",
            default: "That's interesting! For personalized recommendations, could you share your travel dates and preferred region?"
        };
        
        const lowerMessage = userMessage.toLowerCase();
        
        if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
            return responses.greetings[Math.floor(Math.random() * responses.greetings.length)];
        } else if (lowerMessage.includes('itinerary') || lowerMessage.includes('plan')) {
            return responses.itinerary;
        } else if (lowerMessage.includes('hotel') || lowerMessage.includes('stay')) {
            return responses.hotels;
        } else if (lowerMessage.includes('transport') || lowerMessage.includes('travel')) {
            return responses.transport;
        } else if (lowerMessage.includes('budget') || lowerMessage.includes('cost')) {
            return responses.budget;
        } else {
            return responses.default;
        }
    }
}

// ===== INITIALIZE ON DOM LOAD =====
document.addEventListener('DOMContentLoaded', () => {
    // Initialize main app
    TripPlanner.init();
    
    // Initialize AI Assistant
    const aiAssistant = new AIAssistant();
    aiAssistant.init();
    
    // Load components
    loadComponents();
});

// ===== COMPONENT LOADER =====
async function loadComponents() {
    const components = ['navbar', 'footer'];
    
    for (const component of components) {
        try {
            const response = await fetch(`components/${component}.html`);
            const html = await response.text();
            
            // Replace all elements with data-component attribute
            document.querySelectorAll(`[data-component="${component}"]`).forEach(el => {
                el.innerHTML = html;
                
                // Initialize component-specific scripts
                if (component === 'navbar') {
                    initNavbar();
                }
            });
        } catch (error) {
            console.warn(`Failed to load component: ${component}`, error);
        }
    }
}

// ===== NAVBAR INITIALIZATION =====
function initNavbar() {
    const toggle = document.querySelector('.navbar-toggle');
    const menu = document.querySelector('.navbar-menu');
    
    if (toggle && menu) {
        toggle.addEventListener('click', () => {
            menu.classList.toggle('active');
            toggle.innerHTML = menu.classList.contains('active') ? '✕' : '☰';
        });
        
        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!toggle.contains(e.target) && !menu.contains(e.target)) {
                menu.classList.remove('active');
                toggle.innerHTML = '☰';
            }
        });
    }
}

// ===== EXPORT FOR MODULES =====
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { TripPlanner, AIAssistant };
}