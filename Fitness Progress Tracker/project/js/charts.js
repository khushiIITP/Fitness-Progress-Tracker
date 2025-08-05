// Chart management and visualization
class ChartManager {
    constructor() {
        this.charts = {};
        this.colors = {
            steps: '#2E86AB',
            calories: '#A23B72',
            activeMinutes: '#F18F01'
        };
    }

    createStepsChart(data, goal) {
        const ctx = document.getElementById('stepsChart');
        if (!ctx) return;

        if (this.charts.steps) {
            this.charts.steps.destroy();
        }

        const labels = data.map(item => {
            const date = new Date(item.date);
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        });

        this.charts.steps = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Daily Steps',
                    data: data.map(item => item.steps),
                    borderColor: this.colors.steps,
                    backgroundColor: this.colors.steps + '20',
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: this.colors.steps,
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 4
                }, {
                    label: 'Goal',
                    data: new Array(data.length).fill(goal),
                    borderColor: '#ff6b6b',
                    backgroundColor: 'transparent',
                    borderDash: [5, 5],
                    pointRadius: 0,
                    tension: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top'
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        borderColor: this.colors.steps,
                        borderWidth: 1
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(0, 0, 0, 0.1)'
                        },
                        ticks: {
                            callback: function(value) {
                                return value.toLocaleString();
                            }
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                },
                interaction: {
                    mode: 'nearest',
                    axis: 'x',
                    intersect: false
                }
            }
        });
    }

    createCaloriesChart(data, goal) {
        const ctx = document.getElementById('caloriesChart');
        if (!ctx) return;

        if (this.charts.calories) {
            this.charts.calories.destroy();
        }

        const labels = data.map(item => {
            const date = new Date(item.date);
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        });

        this.charts.calories = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Calories Burned',
                    data: data.map(item => item.caloriesBurned),
                    borderColor: this.colors.calories,
                    backgroundColor: this.colors.calories + '20',
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: this.colors.calories,
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 4
                }, {
                    label: 'Goal',
                    data: new Array(data.length).fill(goal),
                    borderColor: '#ff6b6b',
                    backgroundColor: 'transparent',
                    borderDash: [5, 5],
                    pointRadius: 0,
                    tension: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top'
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        borderColor: this.colors.calories,
                        borderWidth: 1
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(0, 0, 0, 0.1)'
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                },
                interaction: {
                    mode: 'nearest',
                    axis: 'x',
                    intersect: false
                }
            }
        });
    }

    createWeeklyChart(data) {
        const ctx = document.getElementById('weeklyChart');
        if (!ctx) return;

        if (this.charts.weekly) {
            this.charts.weekly.destroy();
        }

        // Get last 7 days of data
        const last7Days = data.slice(-7);
        const labels = last7Days.map(item => {
            const date = new Date(item.date);
            return date.toLocaleDateString('en-US', { weekday: 'short' });
        });

        this.charts.weekly = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Steps',
                    data: last7Days.map(item => item.steps),
                    backgroundColor: this.colors.steps + '80',
                    borderColor: this.colors.steps,
                    borderWidth: 2,
                    yAxisID: 'y'
                }, {
                    label: 'Calories',
                    data: last7Days.map(item => item.caloriesBurned),
                    backgroundColor: this.colors.calories + '80',
                    borderColor: this.colors.calories,
                    borderWidth: 2,
                    yAxisID: 'y1'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top'
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: '#fff',
                        bodyColor: '#fff'
                    }
                },
                scales: {
                    y: {
                        type: 'linear',
                        display: true,
                        position: 'left',
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Steps'
                        },
                        grid: {
                            color: 'rgba(0, 0, 0, 0.1)'
                        }
                    },
                    y1: {
                        type: 'linear',
                        display: true,
                        position: 'right',
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Calories'
                        },
                        grid: {
                            drawOnChartArea: false
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });
    }

    createActivityChart(data) {
        const ctx = document.getElementById('activityChart');
        if (!ctx) return;

        if (this.charts.activity) {
            this.charts.activity.destroy();
        }

        const totalSteps = data.reduce((sum, item) => sum + item.steps, 0);
        const totalCalories = data.reduce((sum, item) => sum + item.caloriesBurned, 0);
        const totalActiveMinutes = data.reduce((sum, item) => sum + item.activeMinutes, 0);

        // Normalize values for better pie chart representation
        const stepsPortion = totalSteps / 1000; // Convert to thousands
        const caloriesPortion = totalCalories;
        const activeMinutesPortion = totalActiveMinutes * 10; // Scale up for visibility

        this.charts.activity = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: ['Steps (thousands)', 'Calories Burned', 'Active Minutes (×10)'],
                datasets: [{
                    data: [stepsPortion, caloriesPortion, activeMinutesPortion],
                    backgroundColor: [
                        this.colors.steps + '80',
                        this.colors.calories + '80',
                        this.colors.activeMinutes + '80'
                    ],
                    borderColor: [
                        this.colors.steps,
                        this.colors.calories,
                        this.colors.activeMinutes
                    ],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'bottom'
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        callbacks: {
                            label: function(context) {
                                const label = context.label || '';
                                const value = context.parsed;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = ((value / total) * 100).toFixed(1);
                                return `${label}: ${percentage}%`;
                            }
                        }
                    }
                }
            }
        });
    }

    updateAllCharts(data, goals) {
        this.createStepsChart(data, goals.dailySteps);
        this.createCaloriesChart(data, goals.dailyCalories);
        this.createWeeklyChart(data);
        this.createActivityChart(data);
    }

    destroyAllCharts() {
        Object.values(this.charts).forEach(chart => {
            if (chart) chart.destroy();
        });
        this.charts = {};
    }
}

// Global instance
window.chartManager = new ChartManager();