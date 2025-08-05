// Fitness data management and utilities
class FitnessDataManager {
    constructor() {
        this.defaultGoals = {
            dailySteps: 10000,
            dailyCalories: 400,
            dailyActiveMinutes: 30
        };
        this.initializeData();
    }

    initializeData() {
        if (!localStorage.getItem('fitnessData')) {
            const sampleData = this.generateSampleData();
            this.saveFitnessData(sampleData);
        }
    }

    generateSampleData() {
        const data = [];
        const today = new Date();
        
        for (let i = 29; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            
            const baseSteps = 8000 + Math.random() * 4000;
            const steps = Math.floor(baseSteps * (0.8 + Math.random() * 0.4));
            const caloriesBurned = Math.floor(steps * 0.04 + Math.random() * 200);
            const activeMinutes = Math.floor(steps / 100 + Math.random() * 40);
            const distanceKm = parseFloat((steps * 0.0008).toFixed(2));
            
            data.push({
                id: `fitness-${this.formatDate(date)}`,
                date: this.formatDate(date),
                steps,
                caloriesBurned,
                activeMinutes,
                distanceKm
            });
        }
        
        return data;
    }

    formatDate(date) {
        return date.toISOString().split('T')[0];
    }

    saveFitnessData(data) {
        localStorage.setItem('fitnessData', JSON.stringify(data));
    }

    loadFitnessData() {
        const stored = localStorage.getItem('fitnessData');
        if (stored) {
            return JSON.parse(stored);
        }
        const sampleData = this.generateSampleData();
        this.saveFitnessData(sampleData);
        return sampleData;
    }

    addFitnessData(newData) {
        const data = this.loadFitnessData();
        const existingIndex = data.findIndex(item => item.date === newData.date);
        
        if (existingIndex >= 0) {
            data[existingIndex] = { ...data[existingIndex], ...newData };
        } else {
            data.push({
                id: `fitness-${newData.date}`,
                ...newData,
                distanceKm: parseFloat((newData.steps * 0.0008).toFixed(2))
            });
        }
        
        data.sort((a, b) => new Date(a.date) - new Date(b.date));
        this.saveFitnessData(data);
        return data;
    }

    filterDataByDateRange(data, range) {
        const today = new Date();
        let startDate;
        
        switch (range) {
            case 'week':
                startDate = new Date(today);
                startDate.setDate(today.getDate() - 6);
                break;
            case 'month':
                startDate = new Date(today);
                startDate.setDate(today.getDate() - 29);
                break;
            default:
                return data;
        }
        
        const startDateStr = this.formatDate(startDate);
        const endDateStr = this.formatDate(today);
        
        return data.filter(item => item.date >= startDateStr && item.date <= endDateStr);
    }

    calculateStreaks(data, goals) {
        const sortedData = [...data].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        
        let stepsStreak = 0;
        let caloriesStreak = 0;
        let activeMinutesStreak = 0;
        
        for (const day of sortedData) {
            if (day.steps >= goals.dailySteps) stepsStreak++;
            else break;
        }
        
        for (const day of sortedData) {
            if (day.caloriesBurned >= goals.dailyCalories) caloriesStreak++;
            else break;
        }
        
        for (const day of sortedData) {
            if (day.activeMinutes >= goals.dailyActiveMinutes) activeMinutesStreak++;
            else break;
        }
        
        return { stepsStreak, caloriesStreak, activeMinutesStreak };
    }

    calculatePerformanceMetrics(data, goals) {
        if (!data.length) return null;

        const totalSteps = data.reduce((sum, day) => sum + day.steps, 0);
        const avgCalories = Math.round(data.reduce((sum, day) => sum + day.caloriesBurned, 0) / data.length);
        const totalActiveMinutes = data.reduce((sum, day) => sum + day.activeMinutes, 0);
        
        const stepsGoalDays = data.filter(day => day.steps >= goals.dailySteps).length;
        const caloriesGoalDays = data.filter(day => day.caloriesBurned >= goals.dailyCalories).length;
        const activeMinutesGoalDays = data.filter(day => day.activeMinutes >= goals.dailyActiveMinutes).length;
        
        return {
            totalSteps,
            avgCalories,
            totalActiveMinutes,
            goalAchievementPercentage: {
                steps: Math.round((stepsGoalDays / data.length) * 100),
                calories: Math.round((caloriesGoalDays / data.length) * 100),
                activeMinutes: Math.round((activeMinutesGoalDays / data.length) * 100)
            }
        };
    }

    exportToCsv(data, filename = 'fitness-data.csv') {
        const csvContent = [
            'Date,Steps,Calories,Active Minutes,Distance (km)',
            ...data.map(item => 
                `${item.date},${item.steps},${item.caloriesBurned},${item.activeMinutes},${item.distanceKm}`
            )
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        window.URL.revokeObjectURL(url);
    }
}

// Global instance
window.fitnessDataManager = new FitnessDataManager();