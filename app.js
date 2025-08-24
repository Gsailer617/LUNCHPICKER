/**
 * Free Lunch Picker - A restaurant selection app with spinning wheel animation
 * Features: Fair mode, budget filtering, data persistence, export/import
 */

class FreeLunchPicker {
    constructor() {
        this.options = [];
        this.history = [];
        this.settings = {
            fairMode: false,
            budgetCap: '',
            excludeLastWinner: false,
            soundEnabled: false
        };
        
        this.isSpinning = false;
        this.canvas = null;
        this.ctx = null;
        
        this.presetOptions = [
            { name: "Pizza Palace", cost: 2 },
            { name: "Burger Barn", cost: 2 },
            { name: "Sushi Spot", cost: 3 },
            { name: "Taco Truck", cost: 1 },
            { name: "Italian Bistro", cost: 3 },
            { name: "Chinese Garden", cost: 2 }
        ];
        
        this.init();
    }

    init() {
        this.initializeElements();
        this.setupEventListeners();
        this.loadData();
        this.updateUI();
        this.setupCanvas();
        this.drawWheel();
        
        // Initialize Feather icons
        if (typeof feather !== 'undefined') {
            feather.replace();
        }
    }

    initializeElements() {
        // Input elements
        this.restaurantInput = document.getElementById('restaurant-input');
        this.costSelect = document.getElementById('cost-select');
        this.addBtn = document.getElementById('add-btn');
        this.bulkInput = document.getElementById('bulk-input');
        this.bulkAddBtn = document.getElementById('bulk-add-btn');
        
        // Settings
        this.fairModeToggle = document.getElementById('fair-mode-toggle');
        this.budgetCapSelect = document.getElementById('budget-cap');
        this.excludeLastWinnerToggle = document.getElementById('exclude-last-winner');
        this.soundToggle = document.getElementById('sound-toggle');
        
        // Display elements
        this.optionsList = document.getElementById('options-list');
        this.optionsCount = document.getElementById('options-count');
        this.emptyState = document.getElementById('empty-state');
        this.wheelCanvas = document.getElementById('wheel-canvas');
        this.spinBtn = document.getElementById('spin-btn');
        this.spinStatus = document.getElementById('spin-status');
        this.winnerCard = document.getElementById('winner-card');
        this.historyList = document.getElementById('history-list');
        this.confettiContainer = document.getElementById('confetti-container');
        
        // Control buttons
        this.loadPresetsBtn = document.getElementById('load-presets-btn');
        this.clearHistoryBtn = document.getElementById('clear-history-btn');
        this.exportBtn = document.getElementById('export-btn');
        this.importFile = document.getElementById('import-file');
        this.clearAllBtn = document.getElementById('clear-all-btn');
        
        // Validation messages
        this.addValidation = document.getElementById('add-validation');
        this.bulkValidation = document.getElementById('bulk-validation');
        this.importValidation = document.getElementById('import-validation');
    }

    setupEventListeners() {
        // Add single option
        this.addBtn.addEventListener('click', () => this.addSingleOption());
        this.restaurantInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addSingleOption();
        });
        
        // Bulk add options
        this.bulkAddBtn.addEventListener('click', () => this.bulkAddOptions());
        this.bulkInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && e.ctrlKey) this.bulkAddOptions();
        });
        
        // Settings changes
        this.fairModeToggle.addEventListener('change', () => this.updateSetting('fairMode', this.fairModeToggle.checked));
        this.budgetCapSelect.addEventListener('change', () => this.updateSetting('budgetCap', this.budgetCapSelect.value));
        this.excludeLastWinnerToggle.addEventListener('change', () => this.updateSetting('excludeLastWinner', this.excludeLastWinnerToggle.checked));
        this.soundToggle.addEventListener('change', () => this.updateSetting('soundEnabled', this.soundToggle.checked));
        
        // Wheel spinning
        this.spinBtn.addEventListener('click', () => this.spinWheel());
        document.addEventListener('keypress', (e) => {
            if ((e.key === ' ' || e.key === 'Enter') && e.target === document.body && !this.isSpinning) {
                e.preventDefault();
                this.spinWheel();
            }
        });
        
        // Control buttons
        this.loadPresetsBtn.addEventListener('click', () => this.loadPresets());
        this.clearHistoryBtn.addEventListener('click', () => this.clearHistory());
        this.exportBtn.addEventListener('click', () => this.exportData());
        this.importFile.addEventListener('change', (e) => this.importData(e));
        this.clearAllBtn.addEventListener('click', () => this.clearAllData());
    }

    setupCanvas() {
        this.canvas = this.wheelCanvas;
        this.ctx = this.canvas.getContext('2d');
        
        // Set up high DPI canvas
        const rect = this.canvas.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        this.canvas.width = rect.width * dpr;
        this.canvas.height = rect.height * dpr;
        this.ctx.scale(dpr, dpr);
        this.canvas.style.width = rect.width + 'px';
        this.canvas.style.height = rect.height + 'px';
    }

    addSingleOption() {
        const name = this.restaurantInput.value.trim();
        const cost = this.costSelect.value ? parseInt(this.costSelect.value) : null;
        
        if (!this.validateOptionName(name, this.addValidation)) return;
        
        this.options.push({ name, cost });
        this.restaurantInput.value = '';
        this.costSelect.value = '';
        this.saveData();
        this.updateUI();
        this.drawWheel();
        this.showValidation(this.addValidation, `"${name}" added successfully!`, 'success');
        
        // Clear success message after 3 seconds
        setTimeout(() => this.hideValidation(this.addValidation), 3000);
    }

    bulkAddOptions() {
        const input = this.bulkInput.value.trim();
        if (!input) {
            this.showValidation(this.bulkValidation, 'Please enter restaurant names', 'error');
            return;
        }
        
        const names = input.split(',').map(name => name.trim()).filter(name => name);
        if (names.length === 0) {
            this.showValidation(this.bulkValidation, 'No valid restaurant names found', 'error');
            return;
        }
        
        let addedCount = 0;
        let skippedCount = 0;
        
        names.forEach(name => {
            if (this.isValidOptionName(name) && !this.isDuplicate(name)) {
                this.options.push({ name, cost: null });
                addedCount++;
            } else {
                skippedCount++;
            }
        });
        
        if (addedCount > 0) {
            this.bulkInput.value = '';
            this.saveData();
            this.updateUI();
            this.drawWheel();
            
            let message = `Added ${addedCount} restaurant${addedCount > 1 ? 's' : ''}`;
            if (skippedCount > 0) {
                message += `, skipped ${skippedCount} (duplicates/invalid)`;
            }
            this.showValidation(this.bulkValidation, message, 'success');
        } else {
            this.showValidation(this.bulkValidation, 'No valid restaurants to add (all duplicates or invalid)', 'error');
        }
        
        setTimeout(() => this.hideValidation(this.bulkValidation), 5000);
    }

    validateOptionName(name, validationElement) {
        if (!this.isValidOptionName(name)) {
            this.showValidation(validationElement, 'Please enter a restaurant name', 'error');
            return false;
        }
        
        if (this.isDuplicate(name)) {
            this.showValidation(validationElement, 'This restaurant is already in the list', 'error');
            return false;
        }
        
        this.hideValidation(validationElement);
        return true;
    }

    isValidOptionName(name) {
        return name && name.length > 0 && name.length <= 50;
    }

    isDuplicate(name) {
        return this.options.some(option => option.name.toLowerCase() === name.toLowerCase());
    }

    removeOption(index) {
        const removed = this.options.splice(index, 1)[0];
        this.saveData();
        this.updateUI();
        this.drawWheel();
        
        // Show brief confirmation
        this.spinStatus.textContent = `"${removed.name}" removed`;
        setTimeout(() => {
            if (this.spinStatus.textContent === `"${removed.name}" removed`) {
                this.spinStatus.textContent = '';
            }
        }, 2000);
    }

    updateSetting(key, value) {
        this.settings[key] = value;
        this.saveData();
        
        // Update UI if needed
        if (key === 'budgetCap' || key === 'excludeLastWinner') {
            this.updateSpinButtonState();
        }
    }

    getFilteredOptions() {
        let filtered = [...this.options];
        
        // Apply budget cap filter
        if (this.settings.budgetCap) {
            const maxCost = parseInt(this.settings.budgetCap);
            filtered = filtered.filter(option => !option.cost || option.cost <= maxCost);
        }
        
        // Apply exclude last winner filter
        if (this.settings.excludeLastWinner && this.history.length > 0) {
            const lastWinner = this.history[0].name;
            filtered = filtered.filter(option => option.name !== lastWinner);
        }
        
        return filtered;
    }

    spinWheel() {
        if (this.isSpinning) return;
        
        const availableOptions = this.getFilteredOptions();
        if (availableOptions.length === 0) {
            this.spinStatus.textContent = 'No options available with current filters!';
            return;
        }
        
        this.isSpinning = true;
        this.spinBtn.disabled = true;
        this.spinBtn.classList.add('spinning');
        this.spinBtn.querySelector('.spin-text').textContent = 'SPINNING...';
        this.spinStatus.textContent = 'Spinning...';
        
        // Select winner using fair mode if enabled
        const winner = this.settings.fairMode ? 
            this.selectWeightedRandom(availableOptions) : 
            availableOptions[Math.floor(Math.random() * availableOptions.length)];
        
        // Animate the wheel
        this.animateWheel(winner, availableOptions);
    }

    selectWeightedRandom(options) {
        // Calculate weights based on recent wins
        const recentWins = this.getRecentWinCounts();
        const weights = options.map(option => {
            const winCount = recentWins[option.name] || 0;
            return 1 / (1 + winCount);
        });
        
        // Normalize weights
        const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
        const normalizedWeights = weights.map(weight => weight / totalWeight);
        
        // Select using cumulative distribution
        const random = Math.random();
        let cumulative = 0;
        
        for (let i = 0; i < options.length; i++) {
            cumulative += normalizedWeights[i];
            if (random <= cumulative) {
                return options[i];
            }
        }
        
        // Fallback to last option
        return options[options.length - 1];
    }

    getRecentWinCounts() {
        const counts = {};
        // Count wins in last 10 results
        this.history.slice(0, 10).forEach(entry => {
            counts[entry.name] = (counts[entry.name] || 0) + 1;
        });
        return counts;
    }

    animateWheel(winner, availableOptions) {
        const startTime = Date.now();
        const duration = 3000 + Math.random() * 2000; // 3-5 seconds
        const startRotation = 0;
        const endRotation = 360 * (5 + Math.random() * 3); // 5-8 full rotations
        
        // Calculate target angle for winner - pointer is at top, segments start at top
        const segmentAngle = 360 / availableOptions.length;
        const winnerIndex = availableOptions.indexOf(winner);
        // Since segments start at top (index 0), we want the winner segment to end up at top
        // The wheel spins clockwise, so we need to position the winner segment at the top
        const targetAngle = winnerIndex * segmentAngle;
        const finalRotation = endRotation + (360 - targetAngle);
        
        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Easing function for smooth deceleration
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const currentRotation = startRotation + (finalRotation * easeOut);
            
            // Draw wheel with rotation
            this.drawWheel(availableOptions, currentRotation);
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                // Animation complete
                this.onSpinComplete(winner);
            }
        };
        
        requestAnimationFrame(animate);
    }

    onSpinComplete(winner) {
        this.isSpinning = false;
        this.spinBtn.disabled = false;
        this.spinBtn.classList.remove('spinning');
        this.spinBtn.querySelector('.spin-text').textContent = 'SPIN';
        
        // Add to history
        this.addToHistory(winner);
        
        // Update UI
        this.updateWinnerCard(winner);
        this.updateHistoryDisplay();
        this.spinStatus.textContent = `Winner: ${winner.name}!`;
        
        // Trigger confetti
        this.showConfetti();
        
        // Play sound if enabled
        if (this.settings.soundEnabled) {
            this.playWinSound();
        }
        
        // Save data
        this.saveData();
        
        // Clear status after 5 seconds
        setTimeout(() => {
            if (this.spinStatus.textContent === `Winner: ${winner.name}!`) {
                this.spinStatus.textContent = '';
            }
        }, 5000);
    }

    drawWheel(optionsToShow = null, rotation = 0) {
        const options = optionsToShow || this.getFilteredOptions();
        const centerX = this.canvas.width / (2 * (window.devicePixelRatio || 1));
        const centerY = this.canvas.height / (2 * (window.devicePixelRatio || 1));
        const radius = Math.min(centerX, centerY) - 20;
        
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        if (options.length === 0) {
            // Draw empty state
            this.ctx.fillStyle = '#e2e8f0';
            this.ctx.beginPath();
            this.ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
            this.ctx.fill();
            
            this.ctx.fillStyle = '#666';
            this.ctx.font = '16px sans-serif';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('Add restaurants to spin!', centerX, centerY);
            return;
        }
        
        const segmentAngle = (2 * Math.PI) / options.length;
        const colors = [
            '#667eea', '#764ba2', '#48bb78', '#ed8936', '#e53e3e', '#d53f8c',
            '#805ad5', '#3182ce', '#319795', '#d69e2e', '#dd6b20', '#c53030'
        ];
        
        // Save context for rotation
        this.ctx.save();
        this.ctx.translate(centerX, centerY);
        this.ctx.rotate((rotation * Math.PI) / 180);
        
        // Draw segments - start at top (12 o'clock) where pointer is
        options.forEach((option, index) => {
            const startAngle = index * segmentAngle - Math.PI / 2; // Start at top (-90 degrees)
            const endAngle = startAngle + segmentAngle;
            const color = colors[index % colors.length];
            
            // Draw segment
            this.ctx.beginPath();
            this.ctx.moveTo(0, 0);
            this.ctx.arc(0, 0, radius, startAngle, endAngle);
            this.ctx.closePath();
            this.ctx.fillStyle = color;
            this.ctx.fill();
            
            // Draw border
            this.ctx.strokeStyle = '#fff';
            this.ctx.lineWidth = 2;
            this.ctx.stroke();
            
            // Draw text
            const textAngle = startAngle + segmentAngle / 2;
            const textX = Math.cos(textAngle) * (radius * 0.7);
            const textY = Math.sin(textAngle) * (radius * 0.7);
            
            this.ctx.save();
            this.ctx.translate(textX, textY);
            this.ctx.rotate(textAngle + Math.PI / 2);
            
            this.ctx.fillStyle = '#fff';
            this.ctx.font = 'bold 12px sans-serif';
            this.ctx.textAlign = 'center';
            
            // Truncate long names
            let displayName = option.name;
            if (displayName.length > 12) {
                displayName = displayName.substring(0, 12) + '...';
            }
            
            this.ctx.fillText(displayName, 0, 0);
            
            // Draw cost if available
            if (option.cost) {
                const costText = '$'.repeat(option.cost);
                this.ctx.font = '10px sans-serif';
                this.ctx.fillText(costText, 0, 15);
            }
            
            this.ctx.restore();
        });
        
        // Restore context
        this.ctx.restore();
        
        // Draw center circle
        this.ctx.beginPath();
        this.ctx.arc(centerX, centerY, 20, 0, 2 * Math.PI);
        this.ctx.fillStyle = '#333';
        this.ctx.fill();
        this.ctx.strokeStyle = '#fff';
        this.ctx.lineWidth = 3;
        this.ctx.stroke();
    }

    addToHistory(winner) {
        const entry = {
            name: winner.name,
            cost: winner.cost,
            timestamp: new Date().toISOString()
        };
        
        this.history.unshift(entry);
        
        // Keep only last 10 entries
        if (this.history.length > 10) {
            this.history = this.history.slice(0, 10);
        }
    }

    updateWinnerCard(winner) {
        const costText = winner.cost ? '$'.repeat(winner.cost) : '';
        this.winnerCard.innerHTML = `
            <div class="winner-name">${winner.name}</div>
            ${costText ? `<div class="winner-cost">${costText}</div>` : ''}
        `;
    }

    updateHistoryDisplay() {
        if (this.history.length === 0) {
            this.historyList.innerHTML = '<div class="empty-history">No history yet</div>';
            return;
        }
        
        this.historyList.innerHTML = this.history.map(entry => {
            const date = new Date(entry.timestamp);
            const timeStr = date.toLocaleString();
            const costText = entry.cost ? `(${'$'.repeat(entry.cost)})` : '';
            
            return `
                <div class="history-item">
                    <span>${entry.name} ${costText}</span>
                    <span class="history-time">${timeStr}</span>
                </div>
            `;
        }).join('');
    }

    showConfetti() {
        const container = this.confettiContainer;
        const colors = ['#667eea', '#48bb78', '#ed8936', '#e53e3e', '#d53f8c'];
        
        for (let i = 0; i < 50; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'confetti';
            confetti.style.left = Math.random() * 100 + '%';
            confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.animationDelay = Math.random() * 3 + 's';
            confetti.style.animationDuration = (Math.random() * 2 + 2) + 's';
            
            container.appendChild(confetti);
        }
        
        // Clean up confetti after animation
        setTimeout(() => {
            container.innerHTML = '';
        }, 5000);
    }

    playWinSound() {
        // Create a simple celebratory sound using Web Audio API
        if (typeof AudioContext !== 'undefined' || typeof webkitAudioContext !== 'undefined') {
            try {
                const AudioCtx = AudioContext || webkitAudioContext;
                const audioCtx = new AudioCtx();
                
                // Play a chord progression
                const frequencies = [523.25, 659.25, 783.99]; // C5, E5, G5
                frequencies.forEach((freq, index) => {
                    const oscillator = audioCtx.createOscillator();
                    const gainNode = audioCtx.createGain();
                    
                    oscillator.connect(gainNode);
                    gainNode.connect(audioCtx.destination);
                    
                    oscillator.frequency.setValueAtTime(freq, audioCtx.currentTime);
                    oscillator.type = 'sine';
                    
                    gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
                    gainNode.gain.linearRampToValueAtTime(0.1, audioCtx.currentTime + 0.01);
                    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.5);
                    
                    oscillator.start(audioCtx.currentTime + index * 0.1);
                    oscillator.stop(audioCtx.currentTime + 0.5 + index * 0.1);
                });
            } catch (error) {
                console.log('Could not play sound:', error);
            }
        }
    }

    loadPresets() {
        this.options = [...this.presetOptions];
        this.saveData();
        this.updateUI();
        this.drawWheel();
        this.spinStatus.textContent = 'Sample restaurants loaded!';
        setTimeout(() => {
            if (this.spinStatus.textContent === 'Sample restaurants loaded!') {
                this.spinStatus.textContent = '';
            }
        }, 3000);
    }

    clearHistory() {
        if (confirm('Are you sure you want to clear the history?')) {
            this.history = [];
            this.saveData();
            this.updateHistoryDisplay();
            this.winnerCard.innerHTML = '<div class="no-winner">No spin yet!</div>';
        }
    }

    exportData() {
        const data = {
            options: this.options,
            history: this.history,
            settings: this.settings,
            exportDate: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `lunch-picker-data-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.spinStatus.textContent = 'Data exported successfully!';
        setTimeout(() => {
            if (this.spinStatus.textContent === 'Data exported successfully!') {
                this.spinStatus.textContent = '';
            }
        }, 3000);
    }

    importData(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                
                // Validate data structure
                if (!this.validateImportData(data)) {
                    this.showValidation(this.importValidation, 'Invalid file format', 'error');
                    return;
                }
                
                // Import data
                this.options = data.options || [];
                this.history = (data.history || []).slice(0, 10); // Keep only last 10
                this.settings = { ...this.settings, ...data.settings };
                
                this.saveData();
                this.updateUI();
                this.drawWheel();
                this.showValidation(this.importValidation, 'Data imported successfully!', 'success');
                
                setTimeout(() => this.hideValidation(this.importValidation), 3000);
                
            } catch (error) {
                this.showValidation(this.importValidation, 'Error reading file: ' + error.message, 'error');
            }
        };
        
        reader.readAsText(file);
        event.target.value = ''; // Reset file input
    }

    validateImportData(data) {
        if (!data || typeof data !== 'object') return false;
        
        // Validate options
        if (data.options && Array.isArray(data.options)) {
            for (const option of data.options) {
                if (!option.name || typeof option.name !== 'string') return false;
                if (option.cost && (!Number.isInteger(option.cost) || option.cost < 1 || option.cost > 4)) {
                    return false;
                }
            }
        }
        
        // Validate history
        if (data.history && Array.isArray(data.history)) {
            for (const entry of data.history) {
                if (!entry.name || !entry.timestamp) return false;
            }
        }
        
        return true;
    }

    clearAllData() {
        if (confirm('Are you sure you want to clear ALL data? This cannot be undone.')) {
            this.options = [];
            this.history = [];
            this.settings = {
                fairMode: false,
                budgetCap: '',
                excludeLastWinner: false,
                soundEnabled: false
            };
            
            localStorage.removeItem('freeLunchPicker');
            this.updateUI();
            this.drawWheel();
            this.spinStatus.textContent = 'All data cleared!';
            
            setTimeout(() => {
                if (this.spinStatus.textContent === 'All data cleared!') {
                    this.spinStatus.textContent = '';
                }
            }, 3000);
        }
    }

    updateUI() {
        this.updateOptionsList();
        this.updateOptionsCount();
        this.updateSettingsUI();
        this.updateSpinButtonState();
        this.updateHistoryDisplay();
    }

    updateOptionsList() {
        if (this.options.length === 0) {
            this.emptyState.style.display = 'block';
            this.optionsList.innerHTML = '';
            this.optionsList.appendChild(this.emptyState);
            return;
        }
        
        this.emptyState.style.display = 'none';
        
        this.optionsList.innerHTML = this.options.map((option, index) => {
            const costText = option.cost ? '$'.repeat(option.cost) : '';
            return `
                <div class="option-item" role="listitem">
                    <div class="option-content">
                        <span class="option-name">${option.name}</span>
                        ${costText ? `<span class="option-cost">${costText}</span>` : ''}
                    </div>
                    <button class="delete-btn" onclick="app.removeOption(${index})" aria-label="Remove ${option.name}">
                        🗑
                    </button>
                </div>
            `;
        }).join('');
    }

    updateOptionsCount() {
        const filteredCount = this.getFilteredOptions().length;
        const totalCount = this.options.length;
        
        if (filteredCount !== totalCount) {
            this.optionsCount.textContent = `${filteredCount}/${totalCount}`;
        } else {
            this.optionsCount.textContent = totalCount;
        }
    }

    updateSettingsUI() {
        this.fairModeToggle.checked = this.settings.fairMode;
        this.budgetCapSelect.value = this.settings.budgetCap;
        this.excludeLastWinnerToggle.checked = this.settings.excludeLastWinner;
        this.soundToggle.checked = this.settings.soundEnabled;
    }

    updateSpinButtonState() {
        const availableOptions = this.getFilteredOptions();
        this.spinBtn.disabled = availableOptions.length === 0 || this.isSpinning;
        
        if (availableOptions.length === 0) {
            this.spinBtn.setAttribute('title', 'Add restaurants to enable spinning');
        } else {
            this.spinBtn.removeAttribute('title');
        }
    }

    showValidation(element, message, type) {
        element.textContent = message;
        element.className = `validation-message ${type}`;
        element.style.display = 'block';
    }

    hideValidation(element) {
        element.style.display = 'none';
        element.className = 'validation-message';
    }

    saveData() {
        const data = {
            options: this.options,
            history: this.history,
            settings: this.settings
        };
        localStorage.setItem('freeLunchPicker', JSON.stringify(data));
    }

    loadData() {
        try {
            const data = localStorage.getItem('freeLunchPicker');
            if (data) {
                const parsed = JSON.parse(data);
                this.options = parsed.options || [];
                this.history = parsed.history || [];
                this.settings = { ...this.settings, ...parsed.settings };
            }
        } catch (error) {
            console.error('Error loading data:', error);
        }
    }
}

// Initialize the app when the page loads
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new FreeLunchPicker();
});

// Handle window resize to redraw canvas
window.addEventListener('resize', () => {
    if (app && app.canvas) {
        app.setupCanvas();
        app.drawWheel();
    }
});
