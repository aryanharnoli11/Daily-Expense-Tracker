const Storage = {
    getExpenses() {
        const expenses = localStorage.getItem('expenses');
        return expenses ? JSON.parse(expenses) : [];
    },

    saveExpenses(expenses) {
        localStorage.setItem('expenses', JSON.stringify(expenses));
    },

    addExpense(expense) {
        const expenses = this.getExpenses();
        const newExpense = {
            id: Date.now().toString(),
            ...expense,
            date: expense.date || this.getTodayDate(),
            amount: parseFloat(expense.amount),
            createdAt: new Date().toISOString()
        };
        expenses.push(newExpense);
        this.saveExpenses(expenses);
        return newExpense;
    },

    updateExpense(id, updatedExpense) {
        const expenses = this.getExpenses();
        const index = expenses.findIndex(exp => exp.id === id);
        if (index !== -1) {
            expenses[index] = {
                ...expenses[index],
                ...updatedExpense,
                amount: parseFloat(updatedExpense.amount),
                updatedAt: new Date().toISOString()
            };
            this.saveExpenses(expenses);
            return expenses[index];
        }
        return null;
    },

    deleteExpense(id) {
        const expenses = this.getExpenses();
        const filtered = expenses.filter(exp => exp.id !== id);
        this.saveExpenses(filtered);
        return filtered.length < expenses.length;
    },

    getCategories() {
        const categories = localStorage.getItem('categories');
        if (categories) {
            return JSON.parse(categories);
        }
        const defaultCategories = ['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Health', 'Education', 'Other'];
        this.saveCategories(defaultCategories);
        return defaultCategories;
    },

    saveCategories(categories) {
        localStorage.setItem('categories', JSON.stringify(categories));
    },

    addCategory(category) {
        const categories = this.getCategories();
        const trimmedCategory = category.trim();
        if (trimmedCategory && !categories.includes(trimmedCategory)) {
            categories.push(trimmedCategory);
            this.saveCategories(categories);
            return true;
        }
        return false;
    },

    deleteCategory(category) {
        const categories = this.getCategories();
        const filtered = categories.filter(cat => cat !== category);
        this.saveCategories(filtered);
        return filtered.length < categories.length;
    },

    getBudget() {
        const budget = localStorage.getItem('budget');
        return budget ? parseFloat(budget) : 0;
    },

    setBudget(amount) {
        localStorage.setItem('budget', amount.toString());
    },

    getTheme() {
        return localStorage.getItem('theme') || 'light';
    },

    setTheme(theme) {
        localStorage.setItem('theme', theme);
        document.documentElement.setAttribute('data-theme', theme);
    },

    getTodayDate() {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    },

    formatDate(dateString) {
        if (!dateString) return '';
        let date;
        if (dateString.includes('-')) {
            const parts = dateString.split('-');
            if (parts.length === 3) {
                if (parts[0].length === 4) {
                    date = new Date(dateString);
                } else {
                    date = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
                }
            } else {
                date = new Date(dateString);
            }
        } else {
            date = new Date(dateString);
        }
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}-${month}-${year}`;
    },

    formatAmount(amount) {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(amount);
    },

    clearAllData() {
        localStorage.removeItem('expenses');
        localStorage.removeItem('categories');
        localStorage.removeItem('budget');
        const defaultCategories = ['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Health', 'Education', 'Other'];
        this.saveCategories(defaultCategories);
    },

    exportToCSV() {
        const expenses = this.getExpenses();
        if (expenses.length === 0) {
            return null;
        }

        const headers = ['Date', 'Category', 'Description', 'Amount'];
        const rows = expenses.map(exp => [
            this.formatDate(exp.date),
            exp.category,
            exp.description,
            exp.amount
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
        ].join('\n');

        return csvContent;
    },

    importFromCSV(csvText) {
        const lines = csvText.split('\n').filter(line => line.trim());
        if (lines.length < 2) return { success: false, message: 'Invalid CSV format' };

        const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
        const expenses = [];
        const existingExpenses = this.getExpenses();
        const existingIds = new Set(existingExpenses.map(e => e.id));

        for (let i = 1; i < lines.length; i++) {
            if (!lines[i].trim()) continue;

            const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
            if (values.length !== headers.length) continue;

            const expense = {};
            headers.forEach((header, index) => {
                expense[header.toLowerCase()] = values[index];
            });

            if (expense.date && expense.category && expense.description && expense.amount) {
                let formattedDate;
                const dateParts = expense.date.split('-');
                if (dateParts.length === 3) {
                    if (dateParts[0].length === 4) {
                        formattedDate = expense.date;
                    } else {
                        formattedDate = `${dateParts[2]}-${dateParts[1]}-${dateParts[0]}`;
                    }
                } else {
                    const date = new Date(expense.date);
                    if (!isNaN(date.getTime())) {
                        formattedDate = this.getTodayDate();
                    } else {
                        continue;
                    }
                }
                
                const id = Date.now().toString() + i + Math.random().toString(36).substr(2, 9);
                if (!existingIds.has(id)) {
                    expenses.push({
                        id: id,
                        date: formattedDate,
                        category: expense.category,
                        description: expense.description,
                        amount: parseFloat(expense.amount) || 0,
                        createdAt: new Date().toISOString()
                    });
                    existingIds.add(id);
                }
            }
        }

        if (expenses.length > 0) {
            this.saveExpenses([...existingExpenses, ...expenses]);
            return { success: true, count: expenses.length };
        }

        return { success: false, message: 'No valid expenses found in CSV' };
    }
};

