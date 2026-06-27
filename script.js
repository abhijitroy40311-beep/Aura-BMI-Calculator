/**
 * Aura BMI Calculator Core Logic
 * Pure Vanilla JavaScript implementation with no external dependencies.
 */

document.addEventListener('DOMContentLoaded', () => {
    // --- State & Constants ---
    const CATEGORIES = {
        UNDERWEIGHT: { label: 'Underweight', color: 'var(--c-underweight)', class: 'underweight', min: 0, max: 18.5 },
        NORMAL: { label: 'Normal', color: 'var(--c-normal)', class: 'normal', min: 18.5, max: 25 },
        OVERWEIGHT: { label: 'Overweight', color: 'var(--c-overweight)', class: 'overweight', min: 25, max: 30 },
        OBESE: { label: 'Obese', color: 'var(--c-obese)', class: 'obese', min: 30, max: Infinity }
    };

    const TIPS = {
        UNDERWEIGHT: [
            'Focus on nutrient-dense foods like nuts, seeds, and avocados.',
            'Incorporate strength training to build healthy muscle mass.',
            'Eat more frequent meals throughout the day.',
            'Include healthy smoothies or shakes to increase caloric intake.'
        ],
        NORMAL: [
            'Maintain your balanced diet rich in whole foods.',
            'Keep up with regular physical activity (at least 150 mins/week).',
            'Ensure adequate hydration and consistent sleep schedules.',
            'Focus on flexibility and core strength for long-term health.'
        ],
        OVERWEIGHT: [
            'Aim for 30 minutes of brisk walking or cardio daily.',
            'Incorporate more vegetables and lean proteins into your meals.',
            'Monitor portion sizes and practice mindful eating habits.',
            'Stay hydrated, often thirst is mistaken for hunger.'
        ],
        OBESE: [
            'Consult with a healthcare professional for a personalized, safe plan.',
            'Start with low-impact exercises like swimming or cycling.',
            'Focus on gradual, sustainable dietary changes rather than strict diets.',
            'Prioritize getting enough quality sleep to regulate metabolism.'
        ]
    };

    const state = {
        unit: 'metric', // 'metric' or 'imperial'
        theme: localStorage.getItem('aura_theme') || 'light',
        history: JSON.parse(localStorage.getItem('aura_history') || '[]'),
        currentBMI: null,
        currentCategory: null
    };

    // --- DOM Elements ---
    const themeToggleBtn = document.getElementById('theme-toggle');
    const iconSun = document.getElementById('theme-icon-sun');
    const iconMoon = document.getElementById('theme-icon-moon');
    
    const tabs = document.querySelectorAll('.tab');
    const form = document.getElementById('bmi-form');
    
    const weightInput = document.getElementById('weight');
    const heightMetricInput = document.getElementById('height');
    const heightFtInput = document.getElementById('height-ft');
    const heightInInput = document.getElementById('height-in');
    
    const heightMetricGroup = document.getElementById('height-metric-group');
    const heightImperialGroup = document.getElementById('height-imperial-group');
    const weightUnitLabel = document.getElementById('weight-unit');
    
    const resetBtn = document.getElementById('reset-btn');
    
    // Result Elements
    const scoreEl = document.getElementById('bmi-score');
    const badgeEl = document.getElementById('bmi-badge');
    const pointerEl = document.getElementById('bmi-pointer');
    const messageEl = document.getElementById('health-message');
    const rangeEl = document.getElementById('healthy-range');
    const tipsSection = document.getElementById('tips-section');
    const tipsList = document.getElementById('health-tips-list');
    
    // Action Buttons
    const copyBtn = document.getElementById('copy-btn');
    const shareBtn = document.getElementById('share-btn');
    const printBtn = document.getElementById('print-btn');
    
    // History Elements
    const historyTbody = document.getElementById('history-tbody');
    const emptyHistory = document.getElementById('empty-history');
    const clearHistoryBtn = document.getElementById('clear-history-btn');
    const exportBtn = document.getElementById('export-btn');
    const importInput = document.getElementById('import-file');
    const fab = document.getElementById('fab');

    // --- Initialization ---
    initTheme();
    setupRippleEffect();
    renderHistory();
    setupEventListeners();
    
    // Check form valid state on load in case of browser autofill
    if (weightInput.value || heightMetricInput.value) {
        checkAndCalculate(false);
    }

    // --- Core Logic Functions ---
    
    function setupEventListeners() {
        // Theme
        themeToggleBtn.addEventListener('click', toggleTheme);
        
        // Tabs (Unit toggle)
        tabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                e.preventDefault();
                setUnit(tab.dataset.unit);
            });
        });

        // Form handling
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            if (validateInputs()) {
                calculateAndShowBMI(true);
            }
        });

        resetBtn.addEventListener('click', resetCalculator);

        // Real-time calculation
        const inputs = [weightInput, heightMetricInput, heightFtInput, heightInInput];
        inputs.forEach(input => {
            input.addEventListener('input', () => {
                clearErrors();
                checkAndCalculate(false);
            });
        });

        // Keyboard Shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') resetCalculator();
        });

        // Action Buttons
        copyBtn.addEventListener('click', copyResult);
        shareBtn.addEventListener('click', shareResult);
        printBtn.addEventListener('click', () => window.print());

        // History Actions
        clearHistoryBtn.addEventListener('click', clearHistory);
        exportBtn.addEventListener('click', exportHistory);
        importInput.addEventListener('change', importHistory);
        
        // Arrow key navigation for history table
        historyTbody.addEventListener('keydown', handleTableKeydown);

        // FAB Scroll
        window.addEventListener('scroll', () => {
            if (window.scrollY > 300) {
                fab.classList.remove('hidden');
            } else {
                fab.classList.add('hidden');
            }
        });

        fab.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });

        // Tabs keyboard nav
        tabs.forEach((tab, index) => {
            tab.addEventListener('keydown', (e) => {
                if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                    e.preventDefault();
                    let targetIndex = e.key === 'ArrowRight' ? (index + 1) % tabs.length : (index - 1 + tabs.length) % tabs.length;
                    tabs[targetIndex].focus();
                    setUnit(tabs[targetIndex].dataset.unit);
                }
            });
        });

        // Accordion functionality for FAQ
        document.querySelectorAll('.accordion-header').forEach(button => {
            button.addEventListener('click', () => {
                const expanded = button.getAttribute('aria-expanded') === 'true';
                const content = document.getElementById(button.getAttribute('aria-controls'));
                
                button.setAttribute('aria-expanded', !expanded);
                if (expanded) {
                    content.hidden = true;
                } else {
                    content.hidden = false;
                }
            });
        });
    }

    // --- PWA Setup ---
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('/sw.js').catch(error => {
                console.error('ServiceWorker registration failed: ', error);
            });
        });
    }

    // --- Theme Management ---
    function initTheme() {
        document.documentElement.setAttribute('data-theme', state.theme);
        updateThemeIcons();
    }

    function toggleTheme() {
        state.theme = state.theme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', state.theme);
        localStorage.setItem('aura_theme', state.theme);
        updateThemeIcons();
    }

    function updateThemeIcons() {
        if (state.theme === 'dark') {
            iconMoon.classList.add('hidden');
            iconSun.classList.remove('hidden');
        } else {
            iconSun.classList.add('hidden');
            iconMoon.classList.remove('hidden');
        }
    }

    // --- UI State Management ---
    function setUnit(unit) {
        if (state.unit === unit) return;
        state.unit = unit;
        
        // Update Tabs
        tabs.forEach(t => {
            t.classList.remove('active');
            t.setAttribute('aria-selected', 'false');
            t.setAttribute('tabindex', '-1');
        });
        const activeTab = document.querySelector(`.tab[data-unit="${unit}"]`);
        activeTab.classList.add('active');
        activeTab.setAttribute('aria-selected', 'true');
        activeTab.setAttribute('tabindex', '0');

        // Toggle visibility
        if (unit === 'metric') {
            heightMetricGroup.classList.remove('hidden');
            heightImperialGroup.classList.add('hidden');
            weightUnitLabel.textContent = 'kg';
            weightInput.placeholder = 'e.g. 70';
        } else {
            heightMetricGroup.classList.add('hidden');
            heightImperialGroup.classList.remove('hidden');
            weightUnitLabel.textContent = 'lb';
            weightInput.placeholder = 'e.g. 154';
        }

        // Reset and clear inputs when switching units for clean UX
        form.reset();
        clearErrors();
        resetResultUI();
    }

    function resetCalculator() {
        form.reset();
        clearErrors();
        resetResultUI();
        weightInput.focus();
    }

    function clearErrors() {
        document.querySelectorAll('.error-msg').forEach(el => el.textContent = '');
        document.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));
    }

    function showError(inputId, message) {
        const inputGrp = document.getElementById(inputId).closest('.input-group');
        inputGrp.classList.add('input-error');
        inputGrp.querySelector('.error-msg').textContent = message;
    }

    function resetResultUI() {
        scoreEl.textContent = '0.0';
        scoreEl.style.color = 'var(--text-main)';
        badgeEl.textContent = 'Awaiting Input';
        badgeEl.style.backgroundColor = 'var(--bg)';
        badgeEl.style.color = 'var(--text-muted)';
        badgeEl.style.borderColor = 'var(--border)';
        
        pointerEl.style.left = '0%';
        pointerEl.style.backgroundColor = 'var(--text-main)';
        
        messageEl.textContent = 'Enter your metrics to reveal your personalized body mass index analysis.';
        rangeEl.textContent = '';
        tipsSection.classList.add('hidden');
        
        state.currentBMI = null;
        state.currentCategory = null;
    }

    // --- Calculation Engine ---
    
    function validateInputs() {
        let isValid = true;
        clearErrors();

        const w = parseFloat(weightInput.value);
        if (isNaN(w) || w <= 0 || w > 1000) {
            showError('weight', 'Please enter a valid weight.');
            isValid = false;
        }

        if (state.unit === 'metric') {
            const h = parseFloat(heightMetricInput.value);
            if (isNaN(h) || h <= 0 || h > 300) {
                showError('height', 'Please enter a valid height in cm.');
                isValid = false;
            }
        } else {
            const ft = parseFloat(heightFtInput.value) || 0;
            const ins = parseFloat(heightInInput.value) || 0;
            if ((ft === 0 && ins === 0) || ft < 0 || ft > 9 || ins < 0 || ins > 11.99) {
                showError('height-ft', 'Please enter valid height in ft/in.');
                isValid = false;
            }
        }

        return isValid;
    }

    function checkAndCalculate(saveHistory) {
        // Only run real-time if fields are populated
        const w = parseFloat(weightInput.value);
        let hasHeight = false;
        
        if (state.unit === 'metric') {
            hasHeight = parseFloat(heightMetricInput.value) > 0;
        } else {
            hasHeight = (parseFloat(heightFtInput.value) > 0 || parseFloat(heightInInput.value) > 0);
        }

        if (w > 0 && hasHeight) {
            if (validateInputs()) {
                calculateAndShowBMI(saveHistory);
            }
        } else {
            resetResultUI();
        }
    }

    function calculateAndShowBMI(saveToHistory) {
        let weight = parseFloat(weightInput.value);
        let bmi = 0;
        let healthyRangeMin = 0;
        let healthyRangeMax = 0;
        let heightStr = '';
        let weightStr = `${weight} ${state.unit === 'metric' ? 'kg' : 'lbs'}`;

        if (state.unit === 'metric') {
            let heightCm = parseFloat(heightMetricInput.value);
            let heightM = heightCm / 100;
            bmi = weight / (heightM * heightM);
            
            healthyRangeMin = 18.5 * (heightM * heightM);
            healthyRangeMax = 24.9 * (heightM * heightM);
            heightStr = `${heightCm} cm`;
        } else {
            let ft = parseFloat(heightFtInput.value) || 0;
            let ins = parseFloat(heightInInput.value) || 0;
            let heightInches = (ft * 12) + ins;
            
            bmi = 703 * weight / (heightInches * heightInches);
            
            healthyRangeMin = 18.5 * (heightInches * heightInches) / 703;
            healthyRangeMax = 24.9 * (heightInches * heightInches) / 703;
            heightStr = `${ft}'${ins}"`;
        }

        bmi = parseFloat(bmi.toFixed(2));
        healthyRangeMin = healthyRangeMin.toFixed(1);
        healthyRangeMax = healthyRangeMax.toFixed(1);

        state.currentBMI = bmi;
        
        // Determine Category
        let categoryKey = 'NORMAL';
        if (bmi < CATEGORIES.UNDERWEIGHT.max) categoryKey = 'UNDERWEIGHT';
        else if (bmi < CATEGORIES.NORMAL.max) categoryKey = 'NORMAL';
        else if (bmi < CATEGORIES.OVERWEIGHT.max) categoryKey = 'OVERWEIGHT';
        else categoryKey = 'OBESE';

        const category = CATEGORIES[categoryKey];
        state.currentCategory = category;

        // Update UI
        scoreEl.textContent = bmi;
        scoreEl.style.color = category.color;
        
        badgeEl.textContent = category.label;
        badgeEl.style.color = category.color;
        badgeEl.style.borderColor = category.color;
        badgeEl.style.backgroundColor = `color-mix(in srgb, ${category.color} 10%, transparent)`;
        
        updateGaugePointer(bmi, category.color);
        
        // Explicit fitness suggestion
        let fitnessMsg = '';
        if (categoryKey === 'NORMAL') {
            fitnessMsg = `Great job! You are in a <strong style="color: var(--c-normal);">fit and healthy</strong> weight range.`;
        } else if (categoryKey === 'UNDERWEIGHT') {
            fitnessMsg = `You are considered <strong>underweight</strong>. Gaining healthy weight can improve your fitness.`;
        } else if (categoryKey === 'OVERWEIGHT') {
            fitnessMsg = `You are considered <strong>overweight</strong>. Reaching a normal range can improve your fitness.`;
        } else {
            fitnessMsg = `You are considered <strong>obese</strong>. Prioritizing health and fitness is recommended.`;
        }
        messageEl.innerHTML = fitnessMsg;
        
        const unitLabel = state.unit === 'metric' ? 'kg' : 'lbs';
        rangeEl.innerHTML = `Healthy weight range for your height: <strong>${healthyRangeMin} - ${healthyRangeMax} ${unitLabel}</strong>`;
        
        // Update Tips
        tipsList.innerHTML = '';
        TIPS[categoryKey].forEach(tip => {
            const li = document.createElement('li');
            li.textContent = tip;
            tipsList.appendChild(li);
        });
        tipsSection.classList.remove('hidden');

        // Confetti trigger
        if (saveToHistory && categoryKey === 'NORMAL') {
            triggerConfetti();
        }

        if (saveToHistory) {
            addToHistory(weightStr, heightStr, bmi, category);
            
            // Scroll to result on mobile
            if (window.innerWidth < 860) {
                document.getElementById('result-card').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
        }
    }

    function updateGaugePointer(bmi, color) {
        // Map BMI to percentage (0% to 100%)
        // Ranges: <18.5 (0-25%), 18.5-25 (25-50%), 25-30 (50-75%), >30 (75-100%)
        let percentage = 0;
        
        if (bmi < 18.5) {
            // Map 10-18.5 to 0-25%
            percentage = Math.max(0, (bmi - 10) / 8.5 * 25);
        } else if (bmi < 25) {
            percentage = 25 + ((bmi - 18.5) / 6.5 * 25);
        } else if (bmi < 30) {
            percentage = 50 + ((bmi - 25) / 5 * 25);
        } else {
            // Map 30-40 to 75-100%
            percentage = Math.min(100, 75 + ((bmi - 30) / 10 * 25));
        }
        
        // Add small delay for smooth visual transition
        setTimeout(() => {
            pointerEl.style.left = `${percentage}%`;
            pointerEl.style.backgroundColor = color;
        }, 50);
    }

    // --- History Management ---
    
    function addToHistory(weight, height, bmi, category) {
        const entry = {
            id: Date.now().toString(),
            date: new Date().toISOString(),
            weight,
            height,
            bmi,
            categoryLabel: category.label,
            categoryColor: category.color
        };

        state.history.unshift(entry);
        // Keep only last 50 entries to prevent local storage bloat
        if (state.history.length > 50) state.history.pop();
        
        saveHistory();
        renderHistory();
        showToast('Result saved to history', 'success');
    }

    function saveHistory() {
        localStorage.setItem('aura_history', JSON.stringify(state.history));
    }

    function renderHistory() {
        historyTbody.innerHTML = '';
        
        if (state.history.length === 0) {
            emptyHistory.classList.remove('hidden');
            document.querySelector('.table-responsive').classList.add('hidden');
            return;
        }

        emptyHistory.classList.add('hidden');
        document.querySelector('.table-responsive').classList.remove('hidden');

        state.history.forEach((entry, index) => {
            const tr = document.createElement('tr');
            tr.setAttribute('tabindex', '0');
            tr.setAttribute('role', 'row');
            tr.dataset.index = index;
            
            const date = new Date(entry.date).toLocaleDateString(undefined, { 
                month: 'short', day: 'numeric', year: 'numeric' 
            });

            tr.innerHTML = `
                <td data-label="Date">${date}</td>
                <td data-label="Weight">${entry.weight}</td>
                <td data-label="Height">${entry.height}</td>
                <td data-label="BMI"><strong>${entry.bmi}</strong></td>
                <td data-label="Category">
                    <span class="history-badge" style="background-color: ${entry.categoryColor}">
                        ${entry.categoryLabel}
                    </span>
                </td>
                <td data-label="Action">
                    <button class="delete-row-btn" data-id="${entry.id}" aria-label="Delete entry" title="Delete" tabindex="0">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
                    </button>
                </td>
            `;
            historyTbody.appendChild(tr);
        });

        // Add delete listeners
        document.querySelectorAll('.delete-row-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.dataset.id;
                deleteHistoryEntry(id);
            });
        });
    }

    function handleTableKeydown(e) {
        const row = e.target.closest('tr');
        if (!row) return;

        const index = parseInt(row.dataset.index);
        let targetRow;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            targetRow = historyTbody.querySelector(`tr[data-index="${index + 1}"]`);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            targetRow = historyTbody.querySelector(`tr[data-index="${index - 1}"]`);
        } else if (e.key === 'Enter' || e.key === ' ') {
            if (e.target === row) {
                e.preventDefault();
                const deleteBtn = row.querySelector('.delete-row-btn');
                if (deleteBtn) deleteBtn.focus();
            }
        } else if (e.key === 'Escape') {
            if (e.target.classList.contains('delete-row-btn')) {
                e.preventDefault();
                row.focus();
            }
        }

        if (targetRow) {
            targetRow.focus();
        }
    }

    function deleteHistoryEntry(id) {
        state.history = state.history.filter(entry => entry.id !== id);
        saveHistory();
        renderHistory();
        showToast('Entry deleted', 'default');
    }

    function clearHistory() {
        if (state.history.length === 0) return;
        if (confirm('Are you sure you want to clear all history? This action cannot be undone.')) {
            state.history = [];
            saveHistory();
            renderHistory();
            showToast('History cleared', 'success');
        }
    }

    function exportHistory() {
        if (state.history.length === 0) {
            showToast('No history to export', 'error');
            return;
        }
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state.history, null, 2));
        const anchor = document.createElement('a');
        anchor.setAttribute("href", dataStr);
        anchor.setAttribute("download", "aura_bmi_history.json");
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        showToast('History exported successfully', 'success');
    }

    function importHistory(e) {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = function(event) {
            try {
                const imported = JSON.parse(event.target.result);
                if (Array.isArray(imported)) {
                    // Basic validation
                    const validData = imported.filter(item => item.id && item.bmi && item.date);
                    if (validData.length > 0) {
                        state.history = validData;
                        saveHistory();
                        renderHistory();
                        showToast(`Imported ${validData.length} records`, 'success');
                    } else {
                        showToast('Invalid JSON structure', 'error');
                    }
                }
            } catch (err) {
                showToast('Failed to parse JSON file', 'error');
            }
            // Reset input
            importInput.value = '';
        };
        reader.readAsText(file);
    }

    // --- Sharing & Actions ---
    
    function copyResult() {
        if (!state.currentBMI) {
            showToast('No result to copy. Calculate BMI first.', 'error');
            return;
        }
        const text = `My BMI is ${state.currentBMI} (${state.currentCategory.label}). Calculated via Aura BMI Tracker.`;
        navigator.clipboard.writeText(text).then(() => {
            showToast('Result copied to clipboard', 'success');
        }).catch(() => {
            showToast('Failed to copy', 'error');
        });
    }

    function shareResult() {
        if (!state.currentBMI) {
            showToast('No result to share. Calculate BMI first.', 'error');
            return;
        }
        const text = `My BMI is ${state.currentBMI} (${state.currentCategory.label}).`;
        if (navigator.share) {
            navigator.share({
                title: 'My BMI Result',
                text: text,
                url: window.location.href
            }).catch(console.error);
        } else {
            copyResult(); // Fallback
        }
    }

    // --- Utilities ---
    
    function showToast(message, type = 'default') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = 'toast';
        
        // Icon based on type
        let icon = '';
        if (type === 'success') {
            icon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--c-normal)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`;
        } else if (type === 'error') {
            icon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--c-obese)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`;
        } else {
            icon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`;
        }

        toast.innerHTML = `${icon} <span>${message}</span>`;
        container.appendChild(toast);

        setTimeout(() => {
            toast.classList.add('hiding');
            toast.addEventListener('animationend', () => toast.remove());
        }, 3000);
    }

    function setupRippleEffect() {
        document.body.addEventListener('mousedown', function(e) {
            const btn = e.target.closest('.ripple');
            if (!btn) return;
            
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const circle = document.createElement('span');
            circle.classList.add('ripple-effect');
            circle.style.left = `${x}px`;
            circle.style.top = `${y}px`;
            
            btn.appendChild(circle);
            setTimeout(() => circle.remove(), 600);
        });
    }

    function triggerConfetti() {
        const colors = ['#10b981', '#3b82f6', '#f59e0b', '#eab308'];
        for (let i = 0; i < 70; i++) {
            const confetti = document.createElement('div');
            confetti.classList.add('confetti-piece');
            confetti.style.left = Math.random() * 100 + 'vw';
            confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            
            // Randomize size and animation
            const size = (Math.random() * 6 + 6) + 'px';
            confetti.style.width = size;
            confetti.style.height = (Math.random() > 0.5 ? size : (parseInt(size) * 2) + 'px');
            
            confetti.style.animationDuration = (Math.random() * 2 + 2) + 's';
            confetti.style.animationDelay = Math.random() * 0.2 + 's';
            
            document.body.appendChild(confetti);
            setTimeout(() => {
                if (confetti.parentNode) confetti.remove();
            }, 5000);
        }
    }
});
