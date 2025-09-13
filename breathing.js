// breathing.js
class BreathingExercise {
    /**
     * Initialize the breathing exercise with DOM elements and configuration
     */
    constructor() {
        // DOM element references
        this.elements = {
            timer: document.getElementById('timer'),
            phase: document.getElementById('phase'),
            cycle: document.getElementById('cycle'), // New cycle counter element
            instructions: document.getElementById('instructions'),
            completionMessage: document.getElementById('completionMessage'),
            exitBtn: document.getElementById('exitBtn'),
            repeatBtn: document.getElementById('repeatBtn'),
            outerCircle: document.getElementById('circleRing'),
            circleBackground: document.getElementById('circleBackground'),
            exerciseContainer: document.getElementById('exerciseContainer')
        };
        
        // Exercise state
        this.state = {
            currentPhase: 0,        // Current phase index (0-2)
            currentCycle: 1,        // Current cycle number (1-4)
            currentCount: 4,        // Current countdown number
            isRunning: false,       // Whether exercise is active
            animationFrameId: null  // For smooth animations
        };
        
        // Configuration
        this.config = {
            totalCycles: 4          // Total number of cycles to complete
        };
        
        // Configuration for each of three breathing phases
        this.phases = [
            {
                name: 'Inhale',
                count: 4,
                color: 'from-green-200 to-emerald-300',
                instruction: 'Breathe in through your nose. Fill your lungs completely.'
            },
            {
                name: 'Hold',
                count: 7,
                color: 'from-yellow-200 to-amber-300',
                instruction: 'Hold your breath gently. Don\'t strain, just pause naturally.'
            },
            {
                name: 'Exhale',
                count: 8,
                color: 'from-purple-200 to-indigo-300',
                instruction: 'Breathe out forcefully through your mouth with a "whoosh" sound.'
            }
        ];
        
        this.initialize();
    }
    
    /**
     * Initialize the application and set up event listeners and start exercise
     */
    initialize() {
        this.setupEventListeners();
        this.startExercise();
    }
    
    /**
     * Set up all event listeners for user interactions
     */
    setupEventListeners() {
        // Exit button - close window/tab
        this.elements.exitBtn.addEventListener('click', () => {
            this.handleExit();
        });
        
        // Repeat button - restart exercise
        this.elements.repeatBtn.addEventListener('click', () => {
            this.resetExercise();
            this.startExercise();
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (event) => {
            this.handleKeydown(event);
        });
    }
    
    /**
     * Handle keyboard input
     * @param {KeyboardEvent} event - The keyboard event
     */
    handleKeydown(event) {
        switch (event.key) {
            case 'Escape':
                this.handleExit();
                break;
            case 'r':
            case 'R':
                if (!this.state.isRunning) {
                    this.resetExercise();
                    this.startExercise();
                }
                break;
        }
    }
    
    /**
     * Handle exit action - try to close window, fallback to alert
     */
    handleExit() {
        try {
            window.close();
        } catch (error) {
            alert('Close this tab to exit the breathing exercise.');
        }
    }
    
    /**
     * Start the breathing exercise
     */
    startExercise() {
        this.state.isRunning = true;
        this.state.currentPhase = 0;
        this.state.currentCycle = 1;
        this.hideCompletionUI();
        this.updateCycleDisplay();
        this.runCurrentPhase();
    }
    
    /**
     * Update the cycle counter display
     */
    updateCycleDisplay() {
        if (this.elements.cycle) {
            this.elements.cycle.textContent = `Cycle ${this.state.currentCycle} of ${this.config.totalCycles}`;
        }
    }
    
    /**
     * Run the current phase of the breathing exercise
     */
    runCurrentPhase() {
        // Check if current cycle is complete
        if (this.state.currentPhase >= this.phases.length) {
            this.state.currentCycle++;
            this.state.currentPhase = 0;
            
            // Check if all cycles are complete
            if (this.state.currentCycle > this.config.totalCycles) {
                this.completeExercise();
                return;
            }
            
            // Update cycle display and continue with next cycle
            this.updateCycleDisplay();
            setTimeout(() => this.runCurrentPhase(), 1000); // Brief pause between cycles
            return;
        }

        const phase = this.phases[this.state.currentPhase];
        const duration = phase.count * 1000; // Convert to milliseconds
        const startTime = performance.now();

        // Initialize phase UI
        this.state.currentCount = phase.count;
        this.updatePhaseUI(phase);

        // Animation loop for smooth countdown and visual effects
        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1); // Progress from 0 to 1

            // Update countdown timer
            const remaining = Math.max(0, Math.floor((duration - elapsed) / 1000) + 1);
            this.state.currentCount = remaining;
            this.elements.timer.textContent = remaining;

            // Update circle animation
            this.updateCircleAnimation(phase, progress);

            // Continue animation or move to next phase
            if (progress < 1) {
                this.state.animationFrameId = requestAnimationFrame(animate);
            } else {
                this.state.currentPhase++;
                setTimeout(() => this.runCurrentPhase(), 500); // Brief pause between phases
            }
        };

        requestAnimationFrame(animate);
    }
    
    /**
     * Update the UI for the current phase
     * @param {Object} phase - The current phase configuration
     */
    updatePhaseUI(phase) {
        // Update timer and phase text
        this.elements.timer.textContent = phase.count;
        this.elements.phase.textContent = phase.name;
        
        // Update circle background color
        this.elements.circleBackground.className = 
            `absolute inset-0 bg-gradient-to-br ${phase.color} rounded-full transition-all duration-1000 ease-in-out opacity-60`;
        
        // Update instructions
        this.updateInstructions(phase.instruction);
    }

    /**
     * Update the breathing circle animation based on phase and progress
     * @param {Object} phase - Current phase configuration
     * @param {number} progress - Animation progress (0-1)
     */
    updateCircleAnimation(phase, progress) {
        let scaleFactor;

        switch (phase.name) {
            case 'Inhale':
                // Grow from normal to 1.5x size
                scaleFactor = 1 + 0.4 * progress;
                break;
            case 'Exhale':
                // Shrink from 1.5x back to normal size
                scaleFactor = 1.4 - 0.4 * progress;
                break;
            case 'Hold':
            default:
                // Maintain expanded size
                scaleFactor = 1.4;
                break;
        }

        this.elements.outerCircle.style.transform = `scale(${scaleFactor})`;
    }
    
    /**
     * Update the instruction text
     * @param {string} instruction - The instruction text to display
     */
    updateInstructions(instruction) {
        this.elements.instructions.innerHTML = 
            `<p class="text-xl text-slate-600 leading-relaxed font-light">${instruction}</p>`;
    }
    
    /**
     * Complete the exercise and show completion UI
     */
    completeExercise() {
        this.state.isRunning = false;
        this.showCompletionUI();
    }

    /**
     * Show the completion message and control buttons
     */
    showCompletionUI() {
        this.elements.exerciseContainer.style.display = 'none';
        this.elements.completionMessage.classList.remove('hidden');
        this.elements.exitBtn.classList.remove('hidden');
        this.elements.repeatBtn.classList.remove('hidden');
    }

    /**
     * Hide the completion UI and show the exercise interface
     */
    hideCompletionUI() {
        this.elements.exerciseContainer.style.display = 'flex';
        this.elements.exerciseContainer.style.flexDirection = 'column';
        this.elements.exerciseContainer.style.alignItems = 'center';
        this.elements.exerciseContainer.style.justifyContent = 'center';
        
        this.elements.completionMessage.classList.add('hidden');
        this.elements.exitBtn.classList.add('hidden');
        this.elements.repeatBtn.classList.add('hidden');
    }
    
    /**
     * Reset the exercise state to initial values
     */
    resetExercise() {
        // Cancel any ongoing animation
        if (this.state.animationFrameId) {
            cancelAnimationFrame(this.state.animationFrameId);
            this.state.animationFrameId = null;
        }
        
        // Reset state
        this.state.currentPhase = 0;
        this.state.currentCycle = 1;
        this.state.currentCount = 4;
        this.state.isRunning = false;
        
        // Reset circle scale
        this.elements.outerCircle.style.transform = 'scale(1)';
    }
}

// Initialize the breathing exercise when the DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new BreathingExercise();
});