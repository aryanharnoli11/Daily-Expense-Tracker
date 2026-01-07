const UI = {
    init() {
        this.initTheme();
        this.initModals();
        this.initNavigation();
        this.initForms();
        this.initMobileMenu();
    },

    initTheme() {
        const theme = Storage.getTheme();
        Storage.setTheme(theme);
        this.updateThemeIcon(theme);
    },

    toggleTheme() {
        const currentTheme = Storage.getTheme();
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        Storage.setTheme(newTheme);
        this.updateThemeIcon(newTheme);
    },

    updateThemeIcon(theme) {
        const icon = document.getElementById('themeIcon');
        if (icon) {
            icon.textContent = theme === 'light' ? '🌙' : '☀️';
        }
    },

    initModals() {
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            const closeBtn = modal.querySelector('.modal-close');
            if (closeBtn) {
                closeBtn.addEventListener('click', () => this.closeModal(modal));
            }
        });

        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.closeModal(e.target);
            }
        });
    },

    openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    },

    closeModal(modalId) {
        const modal = typeof modalId === 'string' ? document.getElementById(modalId) : modalId;
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
            const form = modal.querySelector('form');
            if (form) {
                form.reset();
            }
        }
    },

    initNavigation() {
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const section = item.getAttribute('data-section');
                this.showSection(section);
                navItems.forEach(nav => nav.classList.remove('active'));
                item.classList.add('active');
            });
        });
    },

    showSection(sectionName) {
        const sections = document.querySelectorAll('.section');
        sections.forEach(section => section.classList.remove('active'));

        const targetSection = document.getElementById(`${sectionName}-section`);
        if (targetSection) {
            targetSection.classList.add('active');
            const pageTitle = document.querySelector('.page-title');
            if (pageTitle) {
                const titles = {
                    dashboard: 'Dashboard',
                    expenses: 'All Expenses',
                    categories: 'Manage Categories',
                    analytics: 'Analytics',
                    settings: 'Settings'
                };
                pageTitle.textContent = titles[sectionName] || 'Dashboard';
            }
        }

        if (window.innerWidth <= 768) {
            const sidebar = document.querySelector('.sidebar');
            if (sidebar) {
                sidebar.classList.remove('active');
            }
        }
    },

    initForms() {
        const expenseForm = document.getElementById('expenseForm');
        if (expenseForm) {
            expenseForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const formData = {
                    category: document.getElementById('expenseCategory').value,
                    amount: document.getElementById('expenseAmount').value,
                    date: document.getElementById('expenseDate').value,
                    description: document.getElementById('expenseDescription').value
                };

                const expenseId = expenseForm.dataset.editId;
                if (expenseId) {
                    Storage.updateExpense(expenseId, formData);
                    delete expenseForm.dataset.editId;
                    document.getElementById('modalTitle').textContent = 'Add Expense';
                } else {
                    Storage.addExpense(formData);
                }

                this.closeModal('expenseModal');
                if (typeof App !== 'undefined') {
                    App.refreshAll();
                }
            });
        }

        const budgetForm = document.getElementById('budgetForm');
        if (budgetForm) {
            budgetForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const amount = parseFloat(document.getElementById('budgetAmount').value);
                Storage.setBudget(amount);
                this.closeModal('budgetModal');
                if (typeof App !== 'undefined') {
                    App.refreshAll();
                }
            });
        }

        const categoryForm = document.getElementById('categoryForm');
        if (categoryForm) {
            categoryForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const categoryName = document.getElementById('categoryName').value;
                if (Storage.addCategory(categoryName)) {
                    this.closeModal('categoryModal');
                    if (typeof App !== 'undefined') {
                        App.refreshAll();
                    }
                } else {
                    alert('Category already exists or is invalid!');
                }
            });
        }
    },

    openAddExpenseModal() {
        const form = document.getElementById('expenseForm');
        const dateInput = document.getElementById('expenseDate');
        if (dateInput) {
            dateInput.value = Storage.getTodayDate();
        }
        if (form) {
            delete form.dataset.editId;
            document.getElementById('modalTitle').textContent = 'Add Expense';
        }
        this.openModal('expenseModal');
    },

    openEditExpenseModal(expense) {
        const form = document.getElementById('expenseForm');
        if (form) {
            form.dataset.editId = expense.id;
            document.getElementById('expenseCategory').value = expense.category;
            document.getElementById('expenseAmount').value = expense.amount;
            document.getElementById('expenseDate').value = expense.date;
            document.getElementById('expenseDescription').value = expense.description;
            document.getElementById('modalTitle').textContent = 'Edit Expense';
        }
        this.openModal('expenseModal');
    },

    openDeleteModal(expenseId, callback) {
        const modal = document.getElementById('deleteModal');
        const confirmBtn = document.getElementById('confirmDeleteBtn');
        
        const oldHandler = confirmBtn.onclick;
        confirmBtn.onclick = () => {
            if (callback) callback(expenseId);
            this.closeModal('deleteModal');
            confirmBtn.onclick = oldHandler;
        };
        
        this.openModal('deleteModal');
    },

    updateSummaryCards(expenses) {
        const totalExpense = expenses.reduce((sum, exp) => sum + exp.amount, 0);
        const today = Storage.getTodayDate();
        const todayExpenses = expenses.filter(exp => exp.date === today);
        const todayTotal = todayExpenses.reduce((sum, exp) => sum + exp.amount, 0);

        const categoryTotals = {};
        expenses.forEach(exp => {
            categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount;
        });

        const highestCategory = Object.keys(categoryTotals).length > 0
            ? Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0][0]
            : '-';

        const totalCategories = Storage.getCategories().length;

        document.getElementById('totalExpense').textContent = Storage.formatAmount(totalExpense);
        document.getElementById('todayExpense').textContent = Storage.formatAmount(todayTotal);
        document.getElementById('highestCategory').textContent = highestCategory;
        document.getElementById('totalCategories').textContent = totalCategories;
    },

    updateBudgetCard(expenses) {
        const budget = Storage.getBudget();
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();

        const monthlyExpenses = expenses.filter(exp => {
            const expDate = new Date(exp.date);
            return expDate.getMonth() === currentMonth && expDate.getFullYear() === currentYear;
        });

        const spent = monthlyExpenses.reduce((sum, exp) => sum + exp.amount, 0);

        const progressBar = document.getElementById('budgetProgress');
        const budgetStatus = document.getElementById('budgetStatus');
        const budgetSpent = document.getElementById('budgetSpent');
        const budgetTotal = document.getElementById('budgetTotal');

        if (budgetSpent) budgetSpent.textContent = Storage.formatAmount(spent);
        if (budgetTotal) budgetTotal.textContent = Storage.formatAmount(budget);

        if (budget > 0) {
            const percentage = Math.min((spent / budget) * 100, 100);
            if (progressBar) {
                progressBar.style.width = `${percentage}%`;
                progressBar.classList.remove('warning', 'danger');
                if (percentage >= 100) {
                    progressBar.classList.add('danger');
                    if (budgetStatus) budgetStatus.textContent = 'Budget exceeded!';
                } else if (percentage >= 80) {
                    progressBar.classList.add('warning');
                    if (budgetStatus) budgetStatus.textContent = 'Approaching budget limit';
                } else {
                    if (budgetStatus) budgetStatus.textContent = 'Within budget';
                }
            }
        } else {
            if (progressBar) progressBar.style.width = '0%';
            if (budgetStatus) budgetStatus.textContent = 'No budget set';
        }
    },

    renderExpenseTable(expenses) {
        const tbody = document.getElementById('expenseTableBody');
        if (!tbody) return;

        if (expenses.length === 0) {
            tbody.innerHTML = '<tr class="empty-row"><td colspan="5">No expenses found. Add your first expense!</td></tr>';
            return;
        }

        tbody.innerHTML = expenses.map(expense => `
            <tr data-id="${expense.id}">
                <td>${Storage.formatDate(expense.date)}</td>
                <td><span class="category-badge">${expense.category}</span></td>
                <td>${expense.description}</td>
                <td><strong>${Storage.formatAmount(expense.amount)}</strong></td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-action edit" data-action="edit" data-expense-id="${expense.id}" aria-label="Edit">
                            ✏️
                        </button>
                        <button class="btn-action delete" data-action="delete" data-expense-id="${expense.id}" aria-label="Delete">
                            🗑️
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');

        tbody.querySelectorAll('[data-action="edit"]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const expenseId = e.target.closest('button').getAttribute('data-expense-id');
                const expense = expenses.find(exp => exp.id === expenseId);
                if (expense) {
                    this.openEditExpenseModal(expense);
                }
            });
        });

        tbody.querySelectorAll('[data-action="delete"]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const expenseId = e.target.closest('button').getAttribute('data-expense-id');
                this.openDeleteModal(expenseId, (id) => {
                    Storage.deleteExpense(id);
                    if (typeof App !== 'undefined') {
                        App.refreshAll();
                    }
                });
            });
        });
    },

    renderCategories() {
        const categories = Storage.getCategories();
        const grid = document.getElementById('categoriesGrid');
        if (!grid) return;

        if (categories.length === 0) {
            grid.innerHTML = '<p class="empty-message">No categories yet. Add your first category!</p>';
            return;
        }

        grid.innerHTML = categories.map(category => `
            <div class="category-item">
                <span class="category-name">${category}</span>
                <button class="category-delete" onclick="if(confirm('Delete category ${category}? Expenses with this category will remain but you cannot filter by it.')) { Storage.deleteCategory('${category}'); App.refreshAll(); }" aria-label="Delete category">
                    🗑️
                </button>
            </div>
        `).join('');
    },

    updateCategoryDropdowns() {
        const categories = Storage.getCategories();
        const dropdowns = document.querySelectorAll('#expenseCategory, #categoryFilter');
        
        dropdowns.forEach(dropdown => {
            const currentValue = dropdown.value;
            const isFilter = dropdown.id === 'categoryFilter';
            
            dropdown.innerHTML = isFilter 
                ? '<option value="">All Categories</option>'
                : '<option value="">Select Category</option>';
            
            categories.forEach(category => {
                const option = document.createElement('option');
                option.value = category;
                option.textContent = category;
                dropdown.appendChild(option);
            });

            if (categories.includes(currentValue)) {
                dropdown.value = currentValue;
            }
        });
    },

    animateRowOut(row) {
        row.classList.add('fade-out');
        setTimeout(() => {
            row.remove();
        }, 300);
    },

    initMobileMenu() {
        const mobileMenuToggle = document.getElementById('mobileMenuToggle');
        const sidebar = document.querySelector('.sidebar');
        
        if (mobileMenuToggle && sidebar) {
            mobileMenuToggle.addEventListener('click', () => {
                sidebar.classList.toggle('active');
            });

            document.addEventListener('click', (e) => {
                if (window.innerWidth <= 768 && 
                    sidebar.classList.contains('active') && 
                    !sidebar.contains(e.target) && 
                    !mobileMenuToggle.contains(e.target)) {
                    sidebar.classList.remove('active');
                }
            });
        }
    }
};

