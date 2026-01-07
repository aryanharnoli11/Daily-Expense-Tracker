const Charts = {
    pieChart: null,
    barChart: null,
    lineChart: null,
    analyticsPieChart: null,
    analyticsBarChart: null,
    analyticsLineChart: null,

    init() {
        this.createPieChart();
        this.createBarChart();
        this.createLineChart();
        this.createAnalyticsCharts();
    },

    createPieChart() {
        const ctx = document.getElementById('pieChart');
        if (!ctx) return;

        const expenses = Storage.getExpenses();
        const data = this.getCategoryData(expenses);

        this.pieChart = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: data.labels,
                datasets: [{
                    data: data.values,
                    backgroundColor: [
                        '#667eea',
                        '#f093fb',
                        '#4facfe',
                        '#43e97b',
                        '#f5576c',
                        '#fbbf24',
                        '#38f9d7',
                        '#764ba2',
                        '#50c878',
                        '#ff6b6b'
                    ],
                    borderWidth: 2,
                    borderColor: '#ffffff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 15,
                            font: {
                                family: 'Poppins',
                                size: 12
                            }
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: (context) => {
                                const label = context.label || '';
                                const value = context.parsed || 0;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = ((value / total) * 100).toFixed(1);
                                return `${label}: ${Storage.formatAmount(value)} (${percentage}%)`;
                            }
                        }
                    }
                }
            }
        });
    },

    createBarChart() {
        const ctx = document.getElementById('barChart');
        if (!ctx) return;

        const expenses = Storage.getExpenses();
        const data = this.getMonthlyData(expenses);

        this.barChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                datasets: [{
                    label: 'Monthly Expenses',
                    data: data,
                    backgroundColor: 'rgba(74, 144, 226, 0.8)',
                    borderColor: '#4a90e2',
                    borderWidth: 2,
                    borderRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: (context) => {
                                return `Expenses: ${Storage.formatAmount(context.parsed.y)}`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: (value) => {
                                return Storage.formatAmount(value);
                            }
                        }
                    }
                }
            }
        });
    },

    createLineChart() {
        const ctx = document.getElementById('lineChart');
        if (!ctx) return;

        const expenses = Storage.getExpenses();
        const data = this.getDailyData(expenses);

        this.lineChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.labels,
                datasets: [{
                    label: 'Daily Expenses',
                    data: data.values,
                    borderColor: '#4a90e2',
                    backgroundColor: 'rgba(74, 144, 226, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    pointBackgroundColor: '#4a90e2',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: (context) => {
                                return `Expenses: ${Storage.formatAmount(context.parsed.y)}`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: (value) => {
                                return Storage.formatAmount(value);
                            }
                        }
                    }
                }
            }
        });
    },

    createAnalyticsCharts() {
        const pieCtx = document.getElementById('analyticsPieChart');
        const barCtx = document.getElementById('analyticsBarChart');
        const lineCtx = document.getElementById('analyticsLineChart');

        if (pieCtx) {
            const expenses = Storage.getExpenses();
            const data = this.getCategoryData(expenses);

            this.analyticsPieChart = new Chart(pieCtx, {
                type: 'pie',
                data: {
                    labels: data.labels,
                    datasets: [{
                        data: data.values,
                        backgroundColor: [
                            '#667eea',
                            '#f093fb',
                            '#4facfe',
                            '#43e97b',
                            '#f5576c',
                            '#fbbf24',
                            '#38f9d7',
                            '#764ba2',
                            '#50c878',
                            '#ff6b6b'
                        ],
                        borderWidth: 2,
                        borderColor: '#ffffff'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: {
                                padding: 15,
                                font: {
                                    family: 'Poppins',
                                    size: 12
                                }
                            }
                        },
                        tooltip: {
                            callbacks: {
                                label: (context) => {
                                    const label = context.label || '';
                                    const value = context.parsed || 0;
                                    const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                    const percentage = ((value / total) * 100).toFixed(1);
                                    return `${label}: ${Storage.formatAmount(value)} (${percentage}%)`;
                                }
                            }
                        }
                    }
                }
            });
        }

        if (barCtx) {
            const expenses = Storage.getExpenses();
            const data = this.getMonthlyData(expenses);

            this.analyticsBarChart = new Chart(barCtx, {
                type: 'bar',
                data: {
                    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                    datasets: [{
                        label: 'Monthly Expenses',
                        data: data,
                        backgroundColor: 'rgba(74, 144, 226, 0.8)',
                        borderColor: '#4a90e2',
                        borderWidth: 2,
                        borderRadius: 8
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    plugins: {
                        legend: {
                            display: false
                        },
                        tooltip: {
                            callbacks: {
                                label: (context) => {
                                    return `Expenses: ${Storage.formatAmount(context.parsed.y)}`;
                                }
                            }
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: {
                                callback: (value) => {
                                    return Storage.formatAmount(value);
                                }
                            }
                        }
                    }
                }
            });
        }

        if (lineCtx) {
            const expenses = Storage.getExpenses();
            const data = this.getDailyData(expenses);

            this.analyticsLineChart = new Chart(lineCtx, {
                type: 'line',
                data: {
                    labels: data.labels,
                    datasets: [{
                        label: 'Daily Expenses',
                        data: data.values,
                        borderColor: '#4a90e2',
                        backgroundColor: 'rgba(74, 144, 226, 0.1)',
                        borderWidth: 3,
                        fill: true,
                        tension: 0.4,
                        pointRadius: 4,
                        pointHoverRadius: 6,
                        pointBackgroundColor: '#4a90e2',
                        pointBorderColor: '#ffffff',
                        pointBorderWidth: 2
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    plugins: {
                        legend: {
                            display: false
                        },
                        tooltip: {
                            callbacks: {
                                label: (context) => {
                                    return `Expenses: ${Storage.formatAmount(context.parsed.y)}`;
                                }
                            }
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: {
                                callback: (value) => {
                                    return Storage.formatAmount(value);
                                }
                            }
                        }
                    }
                }
            });
        }
    },

    getCategoryData(expenses) {
        const categoryTotals = {};
        expenses.forEach(exp => {
            categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount;
        });

        const sorted = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);
        return {
            labels: sorted.map(([cat]) => cat),
            values: sorted.map(([, amount]) => amount)
        };
    },

    getMonthlyData(expenses) {
        const monthly = new Array(12).fill(0);
        expenses.forEach(exp => {
            const date = new Date(exp.date);
            const month = date.getMonth();
            monthly[month] += exp.amount;
        });
        return monthly;
    },

    getDailyData(expenses) {
        const last30Days = [];
        const today = new Date();
        
        for (let i = 29; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            last30Days.push({ date: dateStr, amount: 0 });
        }

        expenses.forEach(exp => {
            const expDate = new Date(exp.date).toISOString().split('T')[0];
            const dayData = last30Days.find(d => d.date === expDate);
            if (dayData) {
                dayData.amount += exp.amount;
            }
        });

        return {
            labels: last30Days.map(d => {
                const date = new Date(d.date);
                return `${date.getDate()}/${date.getMonth() + 1}`;
            }),
            values: last30Days.map(d => d.amount)
        };
    },

    updateAllCharts(expenses = null) {
        const data = expenses || Storage.getExpenses();

        if (this.pieChart) {
            const pieData = this.getCategoryData(data);
            this.pieChart.data.labels = pieData.labels;
            this.pieChart.data.datasets[0].data = pieData.values;
            this.pieChart.update();
        }

        if (this.barChart) {
            const barData = this.getMonthlyData(data);
            this.barChart.data.datasets[0].data = barData;
            this.barChart.update();
        }

        if (this.lineChart) {
            const lineData = this.getDailyData(data);
            this.lineChart.data.labels = lineData.labels;
            this.lineChart.data.datasets[0].data = lineData.values;
            this.lineChart.update();
        }

        if (this.analyticsPieChart) {
            const pieData = this.getCategoryData(data);
            this.analyticsPieChart.data.labels = pieData.labels;
            this.analyticsPieChart.data.datasets[0].data = pieData.values;
            this.analyticsPieChart.update();
        }

        if (this.analyticsBarChart) {
            const barData = this.getMonthlyData(data);
            this.analyticsBarChart.data.datasets[0].data = barData;
            this.analyticsBarChart.update();
        }

        if (this.analyticsLineChart) {
            const lineData = this.getDailyData(data);
            this.analyticsLineChart.data.labels = lineData.labels;
            this.analyticsLineChart.data.datasets[0].data = lineData.values;
            this.analyticsLineChart.update();
        }
    }
};

