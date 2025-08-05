// Main application logic
class FitnessApp {
    constructor() {
        this.currentDateRange = 'month';
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadAndDisplayData();
        this.setTodayDate();
    }

    setupEventListeners() {
        // Date range filter
        const dateRangeSelect = document.getElementById('dateRange');
        if (dateRangeSelect) {
            dateRangeSelect.addEventListener('change', (e) => {
                this.currentDateRange = e.target.value;
                this.loadAndDisplayData();
            });
        }

        // Export button
        const exportBtn = document.getElementById('exportBtn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => {
                this.exportData();
            });
        }

        // Data form
        const dataForm = document.getElementById('dataForm');
        if (dataForm) {
            dataForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addNewData();
            });
        }
    }

    setTodayDate() {
        const dateInput = document.getElementById('date');
        if (dateInput) {
            const today = new Date();
            dateInput.valueAsDate = today;
        }
    }

    loadAndDisplayData() {
        const allData = window.fitnessDataManager.loadFitnessData();
        const filteredData = window.fitnessDataManager.filterDataByDateRange(allData, this.currentDateRange);
        const goals = window.fitnessDataManager.defaultGoals;
        
        this.updateKPIs(filteredData, goals);
        this.updateCharts(filteredData, goals);
        this.updateInsights(filteredData, goals);
        this.updateRecordCount(filteredData.length);
    }

    updateKPIs(data, goals) {
        const metrics = window.fitnessDataManager.calculatePerformanceMetrics(data, goals);
        const streaks = window.fitnessDataManager.calculateStreaks(data, goals);

        if (!metrics) return;

        // Update total steps
        this.updateElement('totalSteps', metrics.totalSteps.toLocaleString());
        this.updateElement('avgSteps', Math.round(metrics.totalSteps / data.length).toLocaleString());
        this.updateElement('stepsAchievement', metrics.goalAchievementPercentage.steps);
        this.updateElement('stepsStreak', streaks.stepsStreak);
        this.updateProgressBar('stepsProgress', metrics.goalAchievementPercentage.steps);

        // Update total calories
        this.updateElement('totalCalories', (data.reduce((sum, day) => sum + day.caloriesBurned, 0)).toLocaleString());
        this.updateElement('avgCalories', metrics.avgCalories.toLocaleString());
        this.updateElement('caloriesAchievement', metrics.goalAchievementPercentage.calories);
        this.updateElement('caloriesStreak', streaks.caloriesStreak);
        this.updateProgressBar('caloriesProgress', metrics.goalAchievementPercentage.calories);

        // Update active minutes
        this.updateElement('totalActiveMinutes', metrics.totalActiveMinutes.toLocaleString());
        this.updateElement('avgActiveMinutes', Math.round(metrics.totalActiveMinutes / data.length));
        this.updateElement('activeAchievement', metrics.goalAchievementPercentage.activeMinutes);
        this.updateElement('activeStreak', streaks.activeMinutesStreak);
        this.updateProgressBar('activeProgress', metrics.goalAchievementPercentage.activeMinutes);
    }

    updateElement(id, value) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
        }
    }

    updateProgressBar(id, percentage) {
        const element = document.getElementById(id);
        if (element) {
            element.style.width = `${Math.min(percentage, 100)}%`;
        }
    }

    updateCharts(data, goals) {
        window.chartManager.updateAllCharts(data, goals);
    }

    updateInsights(data, goals) {
        const metrics = window.fitnessDataManager.calculatePerformanceMetrics(data, goals);
        const streaks = window.fitnessDataManager.calculateStreaks(data, goals);

        if (!metrics) return;

        // Consistency insight
        const consistencyText = `You've achieved your step goal ${metrics.goalAchievementPercentage.steps}% of the time in this period. ${
            metrics.goalAchievementPercentage.steps >= 80 ? 'Excellent consistency!' : 'Try to maintain more regular activity.'
        }`;
        this.updateElement('consistencyInsight', consistencyText);

        // Performance insight
        const performanceText = `Your current step streak is ${streaks.stepsStreak} days. ${
            streaks.stepsStreak >= 7 ? 'Outstanding commitment!' : 'Focus on building consistent daily habits.'
        }`;
        this.updateElement('performanceInsight', performanceText);

        // Recommendation insight
        const avgSteps = Math.round(metrics.totalSteps / data.length);
        const recommendationText = `Based on your activity patterns, ${
            avgSteps >= goals.dailySteps ? 'consider setting higher step goals to continue challenging yourself.' : 'aim for gradual increases in daily activity to reach your goals.'
        }`;
        this.updateElement('recommendationInsight', recommendationText);
    }

    updateRecordCount(count) {
        this.updateElement('recordCount', count);
    }

    addNewData() {
        const date = document.getElementById('date').value;
        const steps = parseInt(document.getElementById('steps').value);
        const calories = parseInt(document.getElementById('calories').value);
        const activeMinutes = parseInt(document.getElementById('activeMinutes').value);

        if (!date || !steps || !calories || !activeMinutes) {
            alert('Please fill in all fields');
            return;
        }

        const newData = {
            date,
            steps,
            caloriesBurned: calories,
            activeMinutes
        };

        window.fitnessDataManager.addFitnessData(newData);
        this.loadAndDisplayData();
        
        // Reset form
        document.getElementById('dataForm').reset();
        this.setTodayDate();
        
        alert('Data added successfully!');
    }

    exportData() {
        const allData = window.fitnessDataManager.loadFitnessData();
        const filteredData = window.fitnessDataManager.filterDataByDateRange(allData, this.currentDateRange);
        const filename = `fitness-report-${this.currentDateRange}-${new Date().toISOString().split('T')[0]}.csv`;
        
        window.fitnessDataManager.exportToCsv(filteredData, filename);
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.fitnessApp = new FitnessApp();
});