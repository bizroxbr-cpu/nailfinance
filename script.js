// 1. Состояние приложения (загружаем данные из памяти браузера или создаем начальные)
function getDefaultState() {
    return {
        plan: 50000,
        clients: [],
        expenses: []
    };
}

function getDemoState() {
    const now = new Date();
    const curYear = now.getFullYear();
    const curMonth = String(now.getMonth() + 1).padStart(2, '0');

    const prevDateObj = new Date(curYear, now.getMonth() - 1, 1);
    const prevYear = prevDateObj.getFullYear();
    const prevMonth = String(prevDateObj.getMonth() + 1).padStart(2, '0');

    return {
        plan: 60000,
        clients: [
            {
                id: 101,
                name: 'Анна',
                service: 'Маникюр + гель',
                category: 'Базовые услуги',
                price: 2400,
                date: `${curYear}-${curMonth}-01`,
                status: 'paid'
            },
            {
                id: 102,
                name: 'Анна',
                service: 'Уход / масло в дом',
                category: 'Уход и доп. продажи',
                price: 650,
                date: `${curYear}-${curMonth}-01`,
                status: 'unpaid'
            },
            {
                id: 103,
                name: 'Мария',
                service: 'Дизайн / френч',
                category: 'Дизайн и укрепление',
                price: 3100,
                date: `${curYear}-${curMonth}-01`,
                status: 'paid'
            },
            {
                id: 104,
                name: 'Елена',
                service: 'Снятие + маникюр',
                category: 'Снятие и коррекция',
                price: 2700,
                date: `${curYear}-${curMonth}-01`,
                status: 'unpaid'
            },
            {
                id: 105,
                name: 'Дарья',
                service: 'Педикюр базовый',
                category: 'Базовые услуги',
                price: 2900,
                date: `${curYear}-${curMonth}-01`,
                status: 'paid'
            },
            {
                id: 106,
                name: 'Мария',
                service: 'Маникюр + гель',
                category: 'Базовые услуги',
                price: 2400,
                date: `${prevYear}-${prevMonth}-24`,
                status: 'paid'
            },
            {
                id: 107,
                name: 'София',
                service: 'Дизайн / френч',
                category: 'Дизайн и укрепление',
                price: 3200,
                date: `${prevYear}-${prevMonth}-18`,
                status: 'paid'
            },
            {
                id: 108,
                name: 'Алина',
                service: 'Снятие + маникюр',
                category: 'Снятие и коррекция',
                price: 2600,
                date: `${prevYear}-${prevMonth}-12`,
                status: 'paid'
            }
        ],
        expenses: [
            {
                id: 201,
                title: 'Базы, топы и одноразовые пилки',
                category: 'Материалы',
                amount: 4200,
                date: `${curYear}-${curMonth}-01`
            },
            {
                id: 202,
                title: 'Аренда рабочего места',
                category: 'Аренда',
                amount: 9500,
                date: `${curYear}-${curMonth}-01`
            },
            {
                id: 203,
                title: 'Продвижение и запись онлайн',
                category: 'Сервисы',
                amount: 1800,
                date: `${prevYear}-${prevMonth}-20`
            },
            {
                id: 204,
                title: 'Курс по укреплению и архитектуре',
                category: 'Обучение',
                amount: 5500,
                date: `${prevYear}-${prevMonth}-10`
            }
        ]
    };
}

let state = JSON.parse(localStorage.getItem('nailFinanceData')) || getDefaultState();

// Текущие настройки поиска и фильтрации
let currentSearchQuery = '';
let currentStatusFilter = 'all'; // 'all' | 'paid' | 'unpaid'
let currentExpenseCategoryFilter = 'all'; // 'all' | 'Материалы' | 'Аренда' | 'Сервисы' | 'Обучение'
let currentMonthFilter = 'all'; // 'all' | 'YYYY-MM'

// Сохранение данных в браузер
function saveState() {
    localStorage.setItem('nailFinanceData', JSON.stringify(state));
}

// Форматирование чисел в рубли (например, 15000 -> "15 000 ₽")
function formatMoney(num) {
    return Number(num || 0).toLocaleString('ru-RU') + ' ₽';
}

// Склонение слова "визит"
function formatVisitsWord(count) {
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (mod10 === 1 && mod100 !== 11) return `${count} визит`;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return `${count} визита`;
    return `${count} визитов`;
}

// Преобразуем дату вида "2026-11-30" в ключ месяца "2026-11" и читаемое название "Ноябрь 2026"
function extractMonthKey(dateStr) {
    if (typeof dateStr === 'string' && /^\d{4}-\d{2}/.test(dateStr)) {
        return dateStr.slice(0, 7);
    }
    return 'unknown';
}

function formatMonthLabel(monthKey) {
    if (monthKey === 'unknown' || !/^\d{4}-\d{2}$/.test(monthKey)) {
        return 'Без даты';
    }
    const [year, month] = monthKey.split('-').map(Number);
    const dateObj = new Date(year, month - 1, 1);
    const formatted = dateObj.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' });
    return formatted.charAt(0).toUpperCase() + formatted.slice(1).replace(' г.', '');
}

// Экранирование ячеек для CSV (разделитель ";")
function escapeCsvCell(value) {
    const str = String(value ?? '');
    if (/[;"\r\n]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
}

// 2. Навигация по нижнему меню
const navButtons = document.querySelectorAll('.nav-btn');
const screens = document.querySelectorAll('.screen');

navButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-target');

        // Убираем активность со всех кнопок и экранов
        navButtons.forEach(b => b.classList.remove('active'));
        screens.forEach(s => s.classList.remove('active'));

        // Включаем выбранную вкладку и экран
        btn.classList.add('active');
        document.getElementById(targetId).classList.add('active');

        // При переходе на любую вкладку обновляем расчёты
        renderAll();
    });
});

// Выбор месяца на главной панели
const monthFilterSelect = document.getElementById('month-filter');

monthFilterSelect.addEventListener('change', (e) => {
    currentMonthFilter = e.target.value;
    renderAll();
});

// 3. Поиск и фильтр по статусу оплаты в истории записей
const clientSearchInput = document.getElementById('client-search');
const filterButtons = document.querySelectorAll('.filter-btn');

clientSearchInput.addEventListener('input', (e) => {
    currentSearchQuery = e.target.value.trim().toLowerCase();
    renderAll();
});

filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        currentStatusFilter = btn.getAttribute('data-filter');
        filterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderAll();
    });
});

// 4. Работа с записями клиентов, быстрый выбор услуг и редактирование
const clientForm = document.getElementById('client-form');
const clientServiceInput = document.getElementById('client-service');
const clientCategorySelect = document.getElementById('client-category');
const clientDateInput = document.getElementById('client-date');
const presetButtons = document.querySelectorAll('.preset-btn');
// Ставим сегодняшнюю дату по умолчанию
clientDateInput.valueAsDate = new Date();

function clearPresetSelection() {
    presetButtons.forEach(btn => btn.classList.remove('active'));
}

presetButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        const presetService = btn.getAttribute('data-service') || '';
        const presetCategory = btn.getAttribute('data-category') || 'Базовые услуги';

        clientServiceInput.value = presetService;
        clientCategorySelect.value = presetCategory;

        clearPresetSelection();
        btn.classList.add('active');
    });
});

clientServiceInput.addEventListener('input', () => {
    const activeBtn = document.querySelector('.preset-btn.active');
    if (activeBtn && clientServiceInput.value.trim() !== activeBtn.getAttribute('data-service')) {
        clearPresetSelection();
    }
});

const editClientForm = document.getElementById('edit-client-form');
const editClientIdInput = document.getElementById('edit-client-id');
const editClientNameInput = document.getElementById('edit-client-name');
const editClientServiceInput = document.getElementById('edit-client-service');
const editClientCategorySelect = document.getElementById('edit-client-category');
const editClientPriceInput = document.getElementById('edit-client-price');
const editClientDateInput = document.getElementById('edit-client-date');
const editClientStatusSelect = document.getElementById('edit-client-status');
const cancelEditBtn = document.getElementById('cancel-edit-btn');

clientForm.addEventListener('submit', (e) => {
    e.preventDefault(); // Запрещаем странице перезагружаться при отправке формы

    const newRecord = {
        id: Date.now(),
        name: document.getElementById('client-name').value.trim(),
        service: clientServiceInput.value.trim(),
        category: clientCategorySelect.value || 'Базовые услуги',
        price: Number(document.getElementById('client-price').value),
        date: document.getElementById('client-date').value,
        status: document.getElementById('client-status').value // 'paid' или 'unpaid'
    };

    state.clients.unshift(newRecord); // Добавляем в начало списка
    saveState();
    renderAll();

    clientForm.reset();
    clearPresetSelection();
    clientCategorySelect.value = 'Базовые услуги';
    clientDateInput.valueAsDate = new Date();
});

// Открыть форму редактирования записи клиента
function startEditClient(id) {
    const client = state.clients.find(item => item.id === id);
    if (!client) return;

    editClientIdInput.value = client.id;
    editClientNameInput.value = client.name;
    editClientServiceInput.value = client.service;
    editClientCategorySelect.value = client.category || 'Базовые услуги';
    editClientPriceInput.value = client.price;
    editClientDateInput.value = client.date;
    editClientStatusSelect.value = client.status;

    editClientForm.style.display = 'block';
    editClientForm.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Закрыть форму редактирования записи клиента без сохранения
function cancelEditClient() {
    editClientForm.reset();
    editClientIdInput.value = '';
    editClientForm.style.display = 'none';
}

cancelEditBtn.addEventListener('click', cancelEditClient);

// Сохранить отредактированную запись клиента
editClientForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const id = Number(editClientIdInput.value);
    const client = state.clients.find(item => item.id === id);
    if (!client) return;

    client.name = editClientNameInput.value.trim();
    client.service = editClientServiceInput.value.trim();
    client.category = editClientCategorySelect.value || 'Базовые услуги';
    client.price = Number(editClientPriceInput.value);
    client.date = editClientDateInput.value;
    client.status = editClientStatusSelect.value;

    saveState();
    cancelEditClient();
    renderAll();
});

// Отметить долг как оплаченный по конкретной записи
function markAsPaid(id) {
    const client = state.clients.find(item => item.id === id);
    if (client) {
        client.status = 'paid';
        saveState();
        renderAll();
    }
}

// Быстро погасить все неоплаченные записи клиента (в выбранном месяце или за всё время)
function payClientDebts(encodedName) {
    const targetName = decodeURIComponent(encodedName).trim().toLowerCase();
    let updated = false;

    state.clients.forEach(item => {
        const matchesName = (item.name || '').trim().toLowerCase() === targetName;
        const matchesMonth = currentMonthFilter === 'all' || extractMonthKey(item.date) === currentMonthFilter;
        if (matchesName && matchesMonth && item.status === 'unpaid') {
            item.status = 'paid';
            updated = true;
        }
    });

    if (updated) {
        saveState();
        renderAll();
    }
}

// Удалить запись клиента
function deleteClient(id) {
    if (Number(editClientIdInput.value) === id) {
        cancelEditClient();
    }
    state.clients = state.clients.filter(item => item.id !== id);
    saveState();
    renderAll();
}

// 5. Работа с расходами, редактирование и фильтр по категориям
const expenseForm = document.getElementById('expense-form');
const categoryFilterButtons = document.querySelectorAll('.category-filter-btn');

const editExpenseForm = document.getElementById('edit-expense-form');
const editExpenseIdInput = document.getElementById('edit-expense-id');
const editExpenseTitleInput = document.getElementById('edit-expense-title');
const editExpenseCategorySelect = document.getElementById('edit-expense-category');
const editExpenseAmountInput = document.getElementById('edit-expense-amount');
const editExpenseDateInput = document.getElementById('edit-expense-date');
const cancelEditExpenseBtn = document.getElementById('cancel-edit-expense-btn');

categoryFilterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        currentExpenseCategoryFilter = btn.getAttribute('data-category');
        categoryFilterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderAll();
    });
});

expenseForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const newExpense = {
        id: Date.now(),
        title: document.getElementById('expense-title').value.trim(),
        category: document.getElementById('expense-category').value,
        amount: Number(document.getElementById('expense-amount').value),
        date: new Date().toISOString().split('T')[0]
    };

    state.expenses.unshift(newExpense);
    saveState();
    renderAll();

    expenseForm.reset();
});

// Открыть форму редактирования расхода
function startEditExpense(id) {
    const expenseItem = state.expenses.find(item => item.id === id);
    if (!expenseItem) return;

    editExpenseIdInput.value = expenseItem.id;
    editExpenseTitleInput.value = expenseItem.title;
    editExpenseCategorySelect.value = expenseItem.category;
    editExpenseAmountInput.value = expenseItem.amount;
    editExpenseDateInput.value = expenseItem.date || new Date().toISOString().split('T')[0];

    editExpenseForm.style.display = 'block';
    editExpenseForm.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Закрыть форму редактирования расхода без сохранения
function cancelEditExpense() {
    editExpenseForm.reset();
    editExpenseIdInput.value = '';
    editExpenseForm.style.display = 'none';
}

cancelEditExpenseBtn.addEventListener('click', cancelEditExpense);

// Сохранить отредактированный расход
editExpenseForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const id = Number(editExpenseIdInput.value);
    const expenseItem = state.expenses.find(item => item.id === id);
    if (!expenseItem) return;

    expenseItem.title = editExpenseTitleInput.value.trim();
    expenseItem.category = editExpenseCategorySelect.value;
    expenseItem.amount = Number(editExpenseAmountInput.value);
    expenseItem.date = editExpenseDateInput.value;

    saveState();
    cancelEditExpense();
    renderAll();
});

// Удалить расход
function deleteExpense(id) {
    if (Number(editExpenseIdInput.value) === id) {
        cancelEditExpense();
    }
    state.expenses = state.expenses.filter(item => item.id !== id);
    saveState();
    renderAll();
}

// 6. Обновление плана дохода
const planInput = document.getElementById('plan-input');
const savePlanBtn = document.getElementById('save-plan-btn');

savePlanBtn.addEventListener('click', () => {
    const newPlan = Number(planInput.value);
    if (newPlan >= 1000) {
        state.plan = newPlan;
        saveState();
        renderAll();
        alert('Цель на месяц обновлена! 🎯');
    } else {
        alert('Введите сумму от 1 000 ₽');
    }
});

// 7. Демо-данные, выгрузка в CSV, резервная копия (скачать / загрузить) и сброс данных
const loadDemoBtn = document.getElementById('load-demo-btn');
const exportCsvBtn = document.getElementById('export-csv-btn');
const exportDataBtn = document.getElementById('export-data-btn');
const importDataBtn = document.getElementById('import-data-btn');
const importFileInput = document.getElementById('import-file-input');
const resetDataBtn = document.getElementById('reset-data-btn');

loadDemoBtn.addEventListener('click', () => {
    const hasExistingData = state.clients.length > 0 || state.expenses.length > 0;
    if (hasExistingData) {
        const confirmed = confirm('Загрузить демо-данные? Текущие записи и расходы в браузере будут заменены примерами.');
        if (!confirmed) return;
    }

    cancelEditClient();
    cancelEditExpense();
    currentMonthFilter = 'all';
    state = getDemoState();
    saveState();
    renderAll();
    alert('Демо-данные загружены! Можно посмотреть отчёты, долги, категории и выгрузку в CSV ✨');
});

exportCsvBtn.addEventListener('click', () => {
    const periodClients = state.clients.filter(item => {
        return currentMonthFilter === 'all' || extractMonthKey(item.date) === currentMonthFilter;
    });
    const periodExpenses = state.expenses.filter(item => {
        return currentMonthFilter === 'all' || extractMonthKey(item.date) === currentMonthFilter;
    });

    const rows = [
        ['Тип', 'Дата', 'Клиент / Название', 'Услуга / Категория', 'Категория услуги', 'Статус', 'Сумма (₽)'].map(escapeCsvCell).join(';')
    ];

    periodClients.forEach(c => {
        rows.push([
            'Доход / Запись',
            c.date || '',
            c.name || '',
            c.service || '',
            c.category || 'Базовые услуги',
            c.status === 'paid' ? 'Оплачено' : 'В долг',
            Number(c.price || 0)
        ].map(escapeCsvCell).join(';'));
    });

    periodExpenses.forEach(ex => {
        rows.push([
            'Расход',
            ex.date || '',
            ex.title || '',
            ex.category || '',
            '—',
            'Списано',
            -Math.abs(Number(ex.amount || 0))
        ].map(escapeCsvCell).join(';'));
    });

    const csvContent = '\uFEFF' + rows.join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const periodSuffix = currentMonthFilter === 'all' ? 'all-months' : currentMonthFilter;
    const link = document.createElement('a');
    link.href = url;
    link.download = `nailfinance-report-${periodSuffix}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
});

exportDataBtn.addEventListener('click', () => {
    const dataStr = JSON.stringify(state, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const today = new Date().toISOString().split('T')[0];
    const link = document.createElement('a');
    link.href = url;
    link.download = `nailfinance-backup-${today}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
});

importDataBtn.addEventListener('click', () => {
    importFileInput.value = '';
    importFileInput.click();
});

importFileInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const parsed = JSON.parse(event.target.result);
            if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.clients) || !Array.isArray(parsed.expenses)) {
                alert('Этот файл не похож на резервную копию NailFinance.');
                return;
            }

            const shouldReplace = confirm('Загрузить данные из файла? Текущие записи в браузере будут заменены.');
            if (!shouldReplace) return;

            state = {
                plan: Number(parsed.plan) >= 1000 ? Number(parsed.plan) : 50000,
                clients: parsed.clients,
                expenses: parsed.expenses
            };

            saveState();
            renderAll();
            alert('Резервная копия успешно загружена! ✨');
        } catch (err) {
            alert('Не удалось прочитать файл. Проверьте, что выбран корректный .json файл резервной копии.');
        }
    };
    reader.readAsText(file);
});

resetDataBtn.addEventListener('click', () => {
    const firstConfirm = confirm('Вы уверены, что хотите удалить все записи клиентов, долги и расходы?');
    if (!firstConfirm) return;

    const secondConfirm = confirm('Это действие нельзя отменить. Очистить все данные и начать с нуля?');
    if (!secondConfirm) return;

    state = getDefaultState();
    currentMonthFilter = 'all';
    saveState();
    renderAll();
    alert('Все данные очищены. Приложение готово к работе с чистого листа ✨');
});

// 8. Главная функция расчётов и отрисовки экрана
function renderAll() {
    // Собираем помесячную сводку по всем данным
    const monthsMap = {};

    function ensureMonth(monthKey) {
        if (!monthsMap[monthKey]) {
            monthsMap[monthKey] = {
                key: monthKey,
                income: 0,
                expense: 0
            };
        }
        return monthsMap[monthKey];
    }

    state.clients.forEach(item => {
        const monthEntry = ensureMonth(extractMonthKey(item.date));
        if (item.status === 'paid') {
            monthEntry.income += item.price;
        }
    });

    state.expenses.forEach(item => {
        const monthEntry = ensureMonth(extractMonthKey(item.date));
        monthEntry.expense += item.amount;
    });

    const sortedMonths = Object.values(monthsMap).sort((a, b) => b.key.localeCompare(a.key));

    // Обновляем выпадающий список выбора месяца
    if (currentMonthFilter !== 'all' && !monthsMap[currentMonthFilter]) {
        currentMonthFilter = 'all';
    }

    monthFilterSelect.innerHTML = [
        '<option value="all">Все месяцы</option>',
        ...sortedMonths.map(m => `<option value="${m.key}">${formatMonthLabel(m.key)}</option>`)
    ].join('');
    monthFilterSelect.value = currentMonthFilter;

    // Фильтруем записи клиентов и расходы по выбранному месяцу
    const monthClients = state.clients.filter(item => {
        return currentMonthFilter === 'all' || extractMonthKey(item.date) === currentMonthFilter;
    });

    const monthExpenses = state.expenses.filter(item => {
        return currentMonthFilter === 'all' || extractMonthKey(item.date) === currentMonthFilter;
    });

    // Считаем оплаченный доход, долги, выручку по услугам и категориям, сводку по клиентам
    let income = 0;
    let debt = 0;
    let totalServicesVolume = 0;
    const serviceRevenue = {};
    const serviceCategoryTotals = {};
    const clientsMap = {};

    monthClients.forEach(item => {
        if (item.status === 'paid') {
            income += item.price;
        } else {
            debt += item.price;
        }

        totalServicesVolume += item.price;

        // Выручка по конкретным услугам
        const serviceName = item.service || 'Услуга';
        serviceRevenue[serviceName] = (serviceRevenue[serviceName] || 0) + item.price;

        // Выручка по категориям услуг и доп. продажам
        const serviceCat = item.category || 'Базовые услуги';
        serviceCategoryTotals[serviceCat] = (serviceCategoryTotals[serviceCat] || 0) + item.price;

        // Группировка по имени клиента (без учёта регистра)
        const rawName = (item.name || 'Клиент').trim();
        const key = rawName.toLowerCase();

        if (!clientsMap[key]) {
            clientsMap[key] = {
                name: rawName,
                visits: 0,
                totalAmount: 0,
                debtAmount: 0,
                lastDate: item.date || ''
            };
        }

        clientsMap[key].visits += 1;
        clientsMap[key].totalAmount += item.price;
        if (item.status === 'unpaid') {
            clientsMap[key].debtAmount += item.price;
        }
        if (item.date && item.date > clientsMap[key].lastDate) {
            clientsMap[key].lastDate = item.date;
        }
    });

    // Считаем расходы и суммы по категориям за выбранный период
    let expense = 0;
    const categoryTotals = {};

    monthExpenses.forEach(item => {
        expense += item.amount;
        const cat = item.category || 'Прочее';
        categoryTotals[cat] = (categoryTotals[cat] || 0) + item.amount;
    });

    // Чистая прибыль = доход минус расходы
    const profit = income - expense;

    // Безопасно отложить (20% от положительной прибыли)
    const safeSave = profit > 0 ? Math.round(profit * 0.2) : 0;

    // Ожидаемый доход = уже полученный доход + долги клиентов
    const forecast = income + debt;

    // Выполнение плана
    const plan = state.plan || 50000;
    const percent = Math.min(100, Math.round((income / plan) * 100));
    const remaining = Math.max(0, plan - income);

    // Определяем топ-услугу
    let topServiceText = 'Пока нет данных';
    const servicesEntries = Object.entries(serviceRevenue);
    if (servicesEntries.length > 0) {
        servicesEntries.sort((a, b) => b[1] - a[1]);
        topServiceText = `${servicesEntries[0][0]} (${formatMoney(servicesEntries[0][1])})`;
    }

    // Обновляем цифры на Главной панели
    document.getElementById('dash-income').textContent = formatMoney(income);
    document.getElementById('dash-expense').textContent = formatMoney(expense);
    document.getElementById('dash-profit').textContent = formatMoney(profit);
    document.getElementById('dash-debt').textContent = formatMoney(debt);

    document.getElementById('dash-plan-goal').textContent = Number(plan).toLocaleString('ru-RU');
    document.getElementById('dash-plan-percent').textContent = percent + '%';
    document.getElementById('dash-progress-fill').style.width = percent + '%';

    document.getElementById('dash-safe-save').textContent = formatMoney(safeSave);
    document.getElementById('dash-forecast').textContent = formatMoney(forecast);
    document.getElementById('dash-top-service').textContent = topServiceText;

    // Отрисовываем динамику доходов и расходов по месяцам (сначала новые месяцы)
    const monthlyContainer = document.getElementById('monthly-summary-list');

    if (sortedMonths.length === 0) {
        monthlyContainer.innerHTML = '<p class="empty-msg">Данных по месяцам пока нет</p>';
    } else {
        monthlyContainer.innerHTML = sortedMonths.map(m => {
            const monthProfit = m.income - m.expense;
            const profitClass = monthProfit >= 0 ? 'month-profit-pos' : 'month-profit-neg';
            const profitPrefix = monthProfit > 0 ? '+' : '';
            return `
                <div class="list-item">
                    <div class="item-info">
                        <h4>${formatMonthLabel(m.key)}</h4>
                        <div class="month-meta">
                            <span>Доход: ${formatMoney(m.income)}</span>
                            <span>•</span>
                            <span>Траты: ${formatMoney(m.expense)}</span>
                        </div>
                    </div>
                    <div class="item-actions">
                        <span class="item-price ${profitClass}">${profitPrefix}${formatMoney(monthProfit)}</span>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Обновляем экран Планирования
    planInput.value = plan;
    document.getElementById('plan-remaining').textContent = formatMoney(remaining);

    // Отрисовываем сводку доходов по категориям услуг и доп. продажам
    const servicesCategoryContainer = document.getElementById('services-category-list');
    const serviceCategoryEntries = Object.entries(serviceCategoryTotals).sort((a, b) => b[1] - a[1]);

    if (serviceCategoryEntries.length === 0 || totalServicesVolume === 0) {
        servicesCategoryContainer.innerHTML = '<p class="empty-msg">Записей за выбранный период пока нет</p>';
    } else {
        servicesCategoryContainer.innerHTML = serviceCategoryEntries.map(([catName, catSum]) => {
            const share = Math.round((catSum / totalServicesVolume) * 100);
            return `
                <div class="list-item">
                    <div class="item-info">
                        <h4>${catName}</h4>
                        <p>Доля в записях: ${share}%</p>
                    </div>
                    <div class="item-actions">
                        <span class="item-price" style="color: var(--green);">${formatMoney(catSum)}</span>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Отрисовываем клиентскую базу (сортируем по общей сумме клиента от большей к меньшей)
    const summaryContainer = document.getElementById('clients-summary-list');
    const summaryList = Object.values(clientsMap).sort((a, b) => b.totalAmount - a.totalAmount);

    if (summaryList.length === 0) {
        summaryContainer.innerHTML = '<p class="empty-msg">Клиентов пока нет</p>';
    } else {
        summaryContainer.innerHTML = summaryList.map(cl => {
            const safeEncodedName = encodeURIComponent(cl.name);
            return `
                <div class="list-item">
                    <div class="item-info">
                        <h4>${cl.name}</h4>
                        <p>${formatVisitsWord(cl.visits)}${cl.lastDate ? ` • посл. визит: ${cl.lastDate}` : ''}</p>
                        ${cl.debtAmount > 0
                            ? `<span class="status-badge status-unpaid">Долг: ${formatMoney(cl.debtAmount)}</span>`
                            : `<span class="status-badge status-paid">Долгов нет</span>`
                        }
                    </div>
                    <div class="item-actions">
                        <span class="item-price">${formatMoney(cl.totalAmount)}</span>
                        ${cl.debtAmount > 0
                            ? `<button class="btn-small btn-pay" onclick="payClientDebts('${safeEncodedName}')">Погасить</button>`
                            : ''
                        }
                    </div>
                </div>
            `;
        }).join('');
    }

    // Отрисовываем список должников на Главной
    const debtorsContainer = document.getElementById('debtors-list');
    const debtors = monthClients.filter(item => item.status === 'unpaid');

    if (debtors.length === 0) {
        debtorsContainer.innerHTML = '<p class="empty-msg">Долгов нет, все клиенты умнички! ✨</p>';
    } else {
        debtorsContainer.innerHTML = debtors.map(d => `
            <div class="list-item">
                <div class="item-info">
                    <h4>${d.name}</h4>
                    <p>${d.service} • ${d.date}</p>
                </div>
                <div class="item-actions">
                    <span class="item-price">${formatMoney(d.price)}</span>
                    <button class="btn-small btn-pay" onclick="markAsPaid(${d.id})">Оплачено</button>
                </div>
            </div>
        `).join('');
    }

    // Фильтруем и отрисовываем список записей клиентов
    const clientsContainer = document.getElementById('clients-list');
    const filteredClients = monthClients.filter(item => {
        const matchesStatus = currentStatusFilter === 'all' || item.status === currentStatusFilter;
        const catText = item.category || 'Базовые услуги';
        const haystack = `${item.name} ${item.service} ${catText}`.toLowerCase();
        const matchesQuery = !currentSearchQuery || haystack.includes(currentSearchQuery);
        return matchesStatus && matchesQuery;
    });

    if (monthClients.length === 0) {
        clientsContainer.innerHTML = '<p class="empty-msg">Записей за выбранный период пока нет 💅</p>';
    } else if (filteredClients.length === 0) {
        clientsContainer.innerHTML = '<p class="empty-msg">Ничего не найдено по вашему запросу</p>';
    } else {
        clientsContainer.innerHTML = filteredClients.map(c => {
            const catLabel = c.category || 'Базовые услуги';
            return `
                <div class="list-item">
                    <div class="item-info">
                        <h4>${c.name} — ${c.service}</h4>
                        <p>${catLabel} • ${c.date}</p>
                        <span class="status-badge ${c.status === 'paid' ? 'status-paid' : 'status-unpaid'}">
                            ${c.status === 'paid' ? 'Оплачено' : 'В долг'}
                        </span>
                    </div>
                    <div class="item-actions">
                        <span class="item-price">${formatMoney(c.price)}</span>
                        <button class="btn-small btn-edit" onclick="startEditClient(${c.id})" title="Редактировать">✎</button>
                        <button class="btn-small btn-delete" onclick="deleteClient(${c.id})" title="Удалить">✕</button>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Отрисовываем сводку расходов по категориям
    const categoryContainer = document.getElementById('expenses-category-list');
    const categoryEntries = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);

    if (categoryEntries.length === 0 || expense === 0) {
        categoryContainer.innerHTML = '<p class="empty-msg">Расходов за выбранный период пока нет</p>';
    } else {
        categoryContainer.innerHTML = categoryEntries.map(([catName, catSum]) => {
            const share = Math.round((catSum / expense) * 100);
            return `
                <div class="list-item">
                    <div class="item-info">
                        <h4>${catName}</h4>
                        <p>Доля от всех трат: ${share}%</p>
                    </div>
                    <div class="item-actions">
                        <span class="item-price" style="color: var(--red);">${formatMoney(catSum)}</span>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Фильтруем и отрисовываем список расходов
    const expensesContainer = document.getElementById('expenses-list');
    const filteredExpenses = monthExpenses.filter(item => {
        return currentExpenseCategoryFilter === 'all' || item.category === currentExpenseCategoryFilter;
    });

    if (monthExpenses.length === 0) {
        expensesContainer.innerHTML = '<p class="empty-msg">Расходов за выбранный период пока нет — отлично!</p>';
    } else if (filteredExpenses.length === 0) {
        expensesContainer.innerHTML = '<p class="empty-msg">В этой категории трат пока нет</p>';
    } else {
        expensesContainer.innerHTML = filteredExpenses.map(ex => `
            <div class="list-item">
                <div class="item-info">
                    <h4>${ex.title}</h4>
                    <p>${ex.category} • ${ex.date}</p>
                </div>
                <div class="item-actions">
                    <span class="item-price" style="color: var(--red);">-${formatMoney(ex.amount)}</span>
                    <button class="btn-small btn-edit" onclick="startEditExpense(${ex.id})" title="Редактировать">✎</button>
                    <button class="btn-small btn-delete" onclick="deleteExpense(${ex.id})" title="Удалить">✕</button>
                </div>
            </div>
        `).join('');
    }
}

// Запускаем отрисовку при открытии страницы
renderAll();