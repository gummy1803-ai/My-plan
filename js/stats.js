// 数据统计模块

// 初始化数据统计
function initStats() {
    renderCompletionChart();
    renderTimeChart();
    renderDetailedStats();
}

// 渲染完成率图表
function renderCompletionChart() {
    const chartEl = document.getElementById('completion-chart');
    if (!chartEl) return;
    
    // 获取真实任务数据
    const tasks = getData('tasks');
    
    // 如果没有数据，显示空状态
    if (tasks.length === 0) {
        chartEl.innerHTML = `
            <div class="h-full flex flex-col items-center justify-center text-center p-8">
                <div class="text-6xl mb-4">📊</div>
                <h3 class="text-xl font-bold text-gray-600 dark:text-gray-300 mb-2">暂无数据</h3>
                <p class="text-gray-500 dark:text-gray-400">添加任务后，这里会显示你的任务完成率统计</p>
            </div>
        `;
        return;
    }
    
    // 计算最近7天的完成率
    const labels = [];
    const data = [];
    
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        labels.push(`${month}-${day}`);
        
        // 计算当天的完成率
        const dayTasks = tasks.filter(task => task.deadline && task.deadline.startsWith(dateStr));
        const dayCompleted = dayTasks.filter(task => task.status === 'completed').length;
        const completionRate = dayTasks.length > 0 ? Math.round((dayCompleted / dayTasks.length) * 100) : 0;
        data.push(completionRate);
    }
    
    // 计算最大值用于缩放
    const maxValue = Math.max(...data, 100);
    
    // 生成图表HTML
    let chartHTML = `
        <div class="h-full flex flex-col">
            <div class="flex-1 flex items-end gap-3" style="min-height: 200px;">
                ${data.map((value, index) => {
                    const heightPercent = maxValue > 0 ? (value / maxValue) * 100 : 0;
                    return `
                        <div class="flex-1 flex flex-col items-center">
                            <div class="text-sm font-bold mb-1" style="color: ${value >= 80 ? '#10b981' : value >= 50 ? '#f59e0b' : '#ef4444'};">${value}%</div>
                            <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-t-lg overflow-hidden" style="height: 200px;">
                                <div class="w-full rounded-t-lg transition-all duration-500 ease-in-out" 
                                     style="height: ${heightPercent}%; 
                                            background: linear-gradient(180deg, ${value >= 80 ? '#10b981' : value >= 50 ? '#f59e0b' : '#ef4444'} 0%, ${value >= 80 ? '#059669' : value >= 50 ? '#d97706' : '#dc2626'} 100%);">
                                </div>
                            </div>
                            <div class="mt-2 text-sm font-medium text-gray-600 dark:text-gray-400">${labels[index]}</div>
                        </div>
                    `;
                }).join('')}
            </div>
        </div>
    `;
    
    chartEl.innerHTML = chartHTML;
}

// 渲染时间分配图表
function renderTimeChart() {
    const chartEl = document.getElementById('time-chart');
    if (!chartEl) return;
    
    // 获取真实任务数据
    const tasks = getData('tasks');
    const homework = getData('homework');
    const review = getData('review');
    
    // 如果没有数据，显示空状态
    if (tasks.length === 0 && homework.length === 0 && review.length === 0) {
        chartEl.innerHTML = `
            <div class="h-full flex flex-col items-center justify-center text-center p-8">
                <div class="text-6xl mb-4">⏰</div>
                <h3 class="text-xl font-bold text-gray-600 dark:text-gray-300 mb-2">暂无数据</h3>
                <p class="text-gray-500 dark:text-gray-400">添加任务、作业或复习计划后，这里会显示你的时间分配统计</p>
            </div>
        `;
        return;
    }
    
    // 按类别统计任务数量
    const categories = {};
    tasks.forEach(task => {
        const category = task.category || '其他';
        categories[category] = (categories[category] || 0) + 1;
    });
    homework.forEach(() => {
        categories['作业'] = (categories['作业'] || 0) + 1;
    });
    review.forEach(() => {
        categories['复习'] = (categories['复习'] || 0) + 1;
    });
    
    // 转换为数组并计算百分比
    const total = Object.values(categories).reduce((sum, count) => sum + count, 0);
    const colors = ['#f97316', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#eab308', '#ef4444', '#06b6d4'];
    
    const data = Object.entries(categories).map(([label, count], index) => ({
        label,
        count,
        percentage: Math.round((count / total) * 100),
        color: colors[index % colors.length]
    })).sort((a, b) => b.count - a.count);
    
    // 生成水平条形图
    let chartHTML = `
        <div class="h-full flex flex-col">
            <div class="flex-1 space-y-4 overflow-y-auto">
                ${data.map(item => `
                    <div class="w-full">
                        <div class="flex justify-between items-center mb-1">
                            <span class="font-semibold text-gray-700 dark:text-gray-300">${item.label}</span>
                            <span class="font-bold" style="color: ${item.color};">${item.count} 个 (${item.percentage}%)</span>
                        </div>
                        <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-6 overflow-hidden">
                            <div class="h-full rounded-full transition-all duration-700 ease-out" 
                                 style="width: ${item.percentage}%; background: linear-gradient(90deg, ${item.color} 0%, ${adjustColor(item.color, -20)} 100%);">
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
            <div class="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <div class="flex justify-between items-center">
                    <span class="text-gray-600 dark:text-gray-400">总计</span>
                    <span class="text-2xl font-bold text-gray-800 dark:text-gray-200">${total} 项</span>
                </div>
            </div>
        </div>
    `;
    
    chartEl.innerHTML = chartHTML;
}

// 辅助函数：调整颜色亮度
function adjustColor(color, amount) {
    const num = parseInt(color.replace('#', ''), 16);
    const r = Math.max(0, Math.min(255, (num >> 16) + amount));
    const g = Math.max(0, Math.min(255, ((num >> 8) & 0x00FF) + amount));
    const b = Math.max(0, Math.min(255, (num & 0x0000FF) + amount));
    return `#${(0x1000000 + r * 0x10000 + g * 0x100 + b).toString(16).slice(1)}`;
}

// 渲染详细统计
function renderDetailedStats() {
    const tasks = getData('tasks');
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(task => task.status === 'completed').length;
    const overdueTasks = tasks.filter(task => task.status !== 'completed' && isOverdue(task.deadline)).length;
    
    // 计算平均完成时间（基于已完成的任务）
    let avgCompletionTime = 0;
    const completedTasksWithTime = tasks.filter(task => task.status === 'completed' && task.createdAt && task.completedAt);
    if (completedTasksWithTime.length > 0) {
        const totalTime = completedTasksWithTime.reduce((sum, task) => {
            const created = new Date(task.createdAt);
            const completed = new Date(task.completedAt);
            const hours = (completed - created) / (1000 * 60 * 60);
            return sum + hours;
        }, 0);
        avgCompletionTime = Math.round(totalTime / completedTasksWithTime.length);
    }
    
    if (document.getElementById('total-tasks')) {
        document.getElementById('total-tasks').textContent = totalTasks;
    }
    if (document.getElementById('completed-tasks-stats')) {
        document.getElementById('completed-tasks-stats').textContent = completedTasks;
    }
    if (document.getElementById('avg-completion-time')) {
        document.getElementById('avg-completion-time').textContent = avgCompletionTime > 0 ? `${avgCompletionTime} 小时` : '暂无数据';
    }
    if (document.getElementById('overdue-tasks')) {
        document.getElementById('overdue-tasks').textContent = overdueTasks;
    }
}

// 刷新统计图表
function refreshStats() {
    renderCompletionChart();
    renderTimeChart();
    renderDetailedStats();
}
