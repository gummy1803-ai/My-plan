// 生活管理模块
let checkins = [];
let expenses = [];

// 初始化生活管理
function initLife() {
    checkins = getData('checkins');
    expenses = getData('expenses');
    renderCheckins();
    renderExpenses();
}

// 渲染打卡记录
function renderCheckins() {
    const checkinStats = document.getElementById('checkin-stats');
    
    if (!checkinStats) return;
    
    if (checkins.length === 0) {
        checkinStats.innerHTML = '<div class="text-center py-8">暂无打卡记录</div>';
        return;
    }
    
    // 计算连续打卡天数
    const today = new Date();
    const todayStr = formatDate(today).split(' ')[0];
    let streak = 0;
    let currentDate = new Date(today);
    
    while (true) {
        const dateStr = formatDate(currentDate).split(' ')[0];
        const checkin = checkins.find(c => c.date === dateStr);
        if (checkin) {
            streak++;
            currentDate.setDate(currentDate.getDate() - 1);
        } else {
            break;
        }
    }
    
    // 最近7天的打卡记录
    const recentCheckins = checkins.slice(-7).reverse();
    
    checkinStats.innerHTML = `
        <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow mb-4">
            <h3 class="text-lg font-bold">连续打卡: ${streak} 天</h3>
        </div>
        <div class="space-y-4">
            ${recentCheckins.map(checkin => `
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <div class="flex justify-between items-center">
                        <h4 class="font-bold">${checkin.date}</h4>
                        <span class="px-2 py-1 rounded-full text-xs bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                            已打卡
                        </span>
                    </div>
                    <div class="mt-2">
                        ${checkin.activities.map(activity => `
                            <div class="flex items-center mt-1">
                                <span class="w-2 h-2 rounded-full bg-green-500 mr-2"></span>
                                <span>${activity}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

// 渲染消费记录
function renderExpenses() {
    const expenseList = document.getElementById('expense-list');
    
    if (!expenseList) return;
    
    if (expenses.length === 0) {
        expenseList.innerHTML = '<div class="text-center py-8">暂无消费记录</div>';
        return;
    }
    
    // 计算本月总消费
    const today = new Date();
    const thisMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
    const monthlyExpenses = expenses.filter(e => e.date && e.date.startsWith(thisMonth));
    const totalAmount = monthlyExpenses.reduce((sum, e) => sum + (parseFloat(e.amount) || 0), 0);
    
    expenseList.innerHTML = `
        <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow mb-4">
            <h3 class="text-lg font-bold">本月总消费: ¥${totalAmount.toFixed(2)}</h3>
        </div>
        <div class="space-y-4">
            ${expenses.slice(-10).reverse().map(expense => `
                <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <div class="flex justify-between items-center">
                        <h4 class="font-bold">${expense.category}</h4>
                        <span class="text-red-500">¥${(parseFloat(expense.amount) || 0).toFixed(2)}</span>
                    </div>
                    <p class="text-gray-600 dark:text-gray-400 mt-1">${expense.description || '无描述'}</p>
                    <p class="text-gray-600 dark:text-gray-400 text-sm mt-1">${expense.date}</p>
                    <button class="btn btn-danger mt-3" onclick="deleteExpense('${expense.id}')">删除</button>
                </div>
            `).join('')}
        </div>
    `;
}

// 添加打卡
function addCheckin(activities) {
    const today = new Date();
    const dateStr = formatDate(today).split(' ')[0];
    
    const newCheckin = {
        id: generateId(),
        date: dateStr,
        activities: activities,
        createdAt: new Date().toISOString()
    };
    
    checkins.push(newCheckin);
    saveData('checkins', checkins);
    renderCheckins();
    closeModal();
}

// 添加消费
function addExpense(expenseData) {
    const today = new Date();
    const dateStr = formatDate(today).split(' ')[0];
    
    const newExpense = {
        id: generateId(),
        ...expenseData,
        date: dateStr,
        createdAt: new Date().toISOString()
    };
    
    expenses.push(newExpense);
    saveData('expenses', expenses);
    renderExpenses();
    closeModal();
}

// 删除消费
function deleteExpense(id) {
    if (confirm('确定要删除这条消费记录吗？')) {
        expenses = expenses.filter(e => e.id !== id);
        saveData('expenses', expenses);
        renderExpenses();
    }
}

// 初始化生活管理事件
function initLifeEvents() {
    const addCheckinBtn = document.getElementById('add-checkin-btn');
    const addExpenseBtn = document.getElementById('add-expense-btn');
    
    if (addCheckinBtn) {
        addCheckinBtn.addEventListener('click', () => {
            openModal('今日打卡', {});
        });
    }
    
    if (addExpenseBtn) {
        addExpenseBtn.addEventListener('click', () => {
            openModal('添加消费', {});
        });
    }
}
