const App = {
    init() {
        this.initEventListeners();
        UI.init();
        Filters.init();
        Charts.init();
        this.refreshAll();
    },

    initEventListeners() {
        const addExpenseBtn = document.getElementById('addExpenseBtn');
        const themeToggle = document.getElementById('themeToggle');
        const setBudgetBtn = document.getElementById('setBudgetBtn');
        const addCategoryBtn = document.getElementById('addCategoryBtn');
        const exportBtn = document.getElementById('exportBtn');
        const importInput = document.getElementById('importInput');
        const clearDataBtn = document.getElementById('clearDataBtn');

        if (addExpenseBtn) {
            addExpenseBtn.addEventListener('click', () => {
                UI.openAddExpenseModal();
            });
        }

        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                UI.toggleTheme();
            });
        }

        if (setBudgetBtn) {
            setBudgetBtn.addEventListener('click', () => {
                const budget = Storage.getBudget();
                const budgetInput = document.getElementById('budgetAmount');
                if (budgetInput) {
                    budgetInput.value = budget || '';
                }
                UI.openModal('budgetModal');
            });
        }

        if (addCategoryBtn) {
            addCategoryBtn.addEventListener('click', () => {
                UI.openModal('categoryModal');
            });
        }

        if (exportBtn) {
            exportBtn.addEventListener('click', () => {
                this.exportData();
            });
        }

        if (importInput) {
            importInput.addEventListener('change', (e) => {
                this.importData(e.target.files[0]);
            });
        }

        if (clearDataBtn) {
            clearDataBtn.addEventListener('click', () => {
                if (confirm('Are you sure you want to clear all data? This action cannot be undone!')) {
                    Storage.clearAllData();
                    this.refreshAll();
                    alert('All data has been cleared!');
                }
            });
        }

        const cancelExpenseBtn = document.getElementById('cancelExpenseBtn');
        const cancelBudgetBtn = document.getElementById('cancelBudgetBtn');
        const cancelCategoryBtn = document.getElementById('cancelCategoryBtn');
        const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');

        if (cancelExpenseBtn) {
            cancelExpenseBtn.addEventListener('click', () => {
                UI.closeModal('expenseModal');
            });
        }

        if (cancelBudgetBtn) {
            cancelBudgetBtn.addEventListener('click', () => {
                UI.closeModal('budgetModal');
            });
        }

        if (cancelCategoryBtn) {
            cancelCategoryBtn.addEventListener('click', () => {
                UI.closeModal('categoryModal');
            });
        }

        if (cancelDeleteBtn) {
            cancelDeleteBtn.addEventListener('click', () => {
                UI.closeModal('deleteModal');
            });
        }
    },

    refreshAll() {
        const expenses = Storage.getExpenses();
        UI.updateSummaryCards(expenses);
        UI.updateBudgetCard(expenses);
        UI.updateCategoryDropdowns();
        UI.renderCategories();
        
        const filteredExpenses = Filters.getFilteredExpenses();
        UI.renderExpenseTable(filteredExpenses);
        
        Charts.updateAllCharts(expenses);
    },

    exportData() {
        const csvContent = Storage.exportToCSV();
        if (!csvContent) {
            alert('No expenses to export!');
            return;
        }

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.setAttribute('href', url);
        link.setAttribute('download', `expenses_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    },

    importData(file) {
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const result = Storage.importFromCSV(e.target.result);
                if (result.success) {
                    alert(`Successfully imported ${result.count} expenses!`);
                    this.refreshAll();
                } else {
                    alert(result.message || 'Failed to import data. Please check the CSV format.');
                }
            } catch (error) {
                alert('Error importing data: ' + error.message);
            }
        };
        reader.readAsText(file);
        
        const importInput = document.getElementById('importInput');
        if (importInput) {
            importInput.value = '';
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    App.init();
    
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('./service-worker.js')
                .then(reg => console.log('Service Worker registered'))
                .catch(err => console.log('Service Worker registration failed'));
        });
    }
});

