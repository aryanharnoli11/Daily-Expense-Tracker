const Filters = {
    currentFilters: {
        search: '',
        category: '',
        dateFrom: '',
        dateTo: '',
        minAmount: '',
        maxAmount: ''
    },

    init() {
        this.attachEventListeners();
    },

    attachEventListeners() {
        const searchInput = document.getElementById('searchInput');
        const categoryFilter = document.getElementById('categoryFilter');
        const dateFromFilter = document.getElementById('dateFromFilter');
        const dateToFilter = document.getElementById('dateToFilter');
        const minAmountFilter = document.getElementById('minAmountFilter');
        const maxAmountFilter = document.getElementById('maxAmountFilter');
        const resetBtn = document.getElementById('resetFiltersBtn');

        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.currentFilters.search = e.target.value.toLowerCase();
                this.applyFilters();
            });
        }

        if (categoryFilter) {
            categoryFilter.addEventListener('change', (e) => {
                this.currentFilters.category = e.target.value;
                this.applyFilters();
            });
        }

        if (dateFromFilter) {
            dateFromFilter.addEventListener('change', (e) => {
                this.currentFilters.dateFrom = e.target.value;
                this.applyFilters();
            });
        }

        if (dateToFilter) {
            dateToFilter.addEventListener('change', (e) => {
                this.currentFilters.dateTo = e.target.value;
                this.applyFilters();
            });
        }

        if (minAmountFilter) {
            minAmountFilter.addEventListener('input', (e) => {
                this.currentFilters.minAmount = e.target.value ? parseFloat(e.target.value) : '';
                this.applyFilters();
            });
        }

        if (maxAmountFilter) {
            maxAmountFilter.addEventListener('input', (e) => {
                this.currentFilters.maxAmount = e.target.value ? parseFloat(e.target.value) : '';
                this.applyFilters();
            });
        }

        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                this.resetFilters();
            });
        }
    },

    applyFilters() {
        const expenses = Storage.getExpenses();
        let filtered = [...expenses];

        if (this.currentFilters.search) {
            filtered = filtered.filter(exp => 
                exp.description.toLowerCase().includes(this.currentFilters.search) ||
                exp.category.toLowerCase().includes(this.currentFilters.search)
            );
        }

        if (this.currentFilters.category) {
            filtered = filtered.filter(exp => exp.category === this.currentFilters.category);
        }

        if (this.currentFilters.dateFrom) {
            filtered = filtered.filter(exp => {
                const expDate = new Date(exp.date);
                const fromDate = new Date(this.currentFilters.dateFrom);
                return expDate >= fromDate;
            });
        }

        if (this.currentFilters.dateTo) {
            filtered = filtered.filter(exp => {
                const expDate = new Date(exp.date);
                const toDate = new Date(this.currentFilters.dateTo);
                toDate.setHours(23, 59, 59, 999);
                return expDate <= toDate;
            });
        }

        if (this.currentFilters.minAmount !== '') {
            filtered = filtered.filter(exp => exp.amount >= this.currentFilters.minAmount);
        }

        if (this.currentFilters.maxAmount !== '') {
            filtered = filtered.filter(exp => exp.amount <= this.currentFilters.maxAmount);
        }

        if (typeof UI !== 'undefined') {
            UI.renderExpenseTable(filtered);
        }

        if (typeof Charts !== 'undefined') {
            Charts.updateAllCharts(filtered);
        }
    },

    resetFilters() {
        this.currentFilters = {
            search: '',
            category: '',
            dateFrom: '',
            dateTo: '',
            minAmount: '',
            maxAmount: ''
        };

        document.getElementById('searchInput').value = '';
        document.getElementById('categoryFilter').value = '';
        document.getElementById('dateFromFilter').value = '';
        document.getElementById('dateToFilter').value = '';
        document.getElementById('minAmountFilter').value = '';
        document.getElementById('maxAmountFilter').value = '';

        this.applyFilters();
    },

    getFilteredExpenses() {
        const expenses = Storage.getExpenses();
        let filtered = [...expenses];

        if (this.currentFilters.search) {
            filtered = filtered.filter(exp => 
                exp.description.toLowerCase().includes(this.currentFilters.search) ||
                exp.category.toLowerCase().includes(this.currentFilters.search)
            );
        }

        if (this.currentFilters.category) {
            filtered = filtered.filter(exp => exp.category === this.currentFilters.category);
        }

        if (this.currentFilters.dateFrom) {
            filtered = filtered.filter(exp => {
                const expDate = new Date(exp.date);
                const fromDate = new Date(this.currentFilters.dateFrom);
                return expDate >= fromDate;
            });
        }

        if (this.currentFilters.dateTo) {
            filtered = filtered.filter(exp => {
                const expDate = new Date(exp.date);
                const toDate = new Date(this.currentFilters.dateTo);
                toDate.setHours(23, 59, 59, 999);
                return expDate <= toDate;
            });
        }

        if (this.currentFilters.minAmount !== '') {
            filtered = filtered.filter(exp => exp.amount >= this.currentFilters.minAmount);
        }

        if (this.currentFilters.maxAmount !== '') {
            filtered = filtered.filter(exp => exp.amount <= this.currentFilters.maxAmount);
        }

        return filtered;
    }
};

