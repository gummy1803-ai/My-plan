// 任务管理模块
let tasks = [];

// 初始化任务
function initTasks() {
    tasks = getData('tasks');
    renderTasks();
}

// 渲染任务列表
function renderTasks(filter = 'all') {
    const taskList = document.getElementById('task-list');
    let filteredTasks = tasks;
    
    if (filter !== 'all') {
        filteredTasks = tasks.filter(task => {
            if (filter === 'overdue') {
                return task.status !== 'completed' && isOverdue(task.deadline);
            }
            return task.status === filter;
        });
    }
    
    taskList.innerHTML = '';
    
    if (filteredTasks.length === 0) {
        taskList.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📋</div>
                <div class="empty-state-title">暂无任务</div>
                <div class="empty-state-description">开始添加任务，规划你的学习和生活</div>
                <button id="add-task-btn" class="btn btn-primary">添加任务</button>
            </div>
        `;
        return;
    }
    
    filteredTasks.forEach(task => {
        const taskCard = document.createElement('div');
        taskCard.className = 'task-card-new';
        
        // 构建时间显示
        let timeDisplay = '';
        if (task.startTime && task.endTime) {
            timeDisplay = `<span class="text-sm text-gray-500 dark:text-gray-400">🕐 ${formatDateTime(task.startTime)} - ${formatDateTime(task.endTime)}</span>`;
        } else if (task.startTime) {
            timeDisplay = `<span class="text-sm text-gray-500 dark:text-gray-400">🕐 开始: ${formatDateTime(task.startTime)}</span>`;
        } else if (task.endTime) {
            timeDisplay = `<span class="text-sm text-gray-500 dark:text-gray-400">🕐 结束: ${formatDateTime(task.endTime)}</span>`;
        }
        
        // 重要性显示
        const importanceText = {
            'critical': '非常重要',
            'important': '重要',
            'normal': '一般',
            'minor': '次要'
        };
        const importanceClass = {
            'critical': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
            'important': 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
            'normal': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
            'minor': 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
        };
        
        taskCard.innerHTML = `
            <div class="task-header">
                <h3 class="task-title">${task.title}</h3>
                <span class="status-badge ${task.status}">${getStatusText(task.status)}</span>
            </div>
            <p class="task-description">${task.description || '无描述'}</p>
            <div class="task-meta">
                <span class="priority-badge ${task.priority}">${task.priority === 'high' ? '高优先级' : task.priority === 'medium' ? '中优先级' : '低优先级'}</span>
                ${task.importance ? `<span class="badge ${importanceClass[task.importance] || ''}">${importanceText[task.importance] || '一般'}</span>` : ''}
                <span class="badge badge-info">${task.category}</span>
            </div>
            <div class="task-meta mt-2">
                <span class="text-sm text-gray-500 dark:text-gray-400">📅 截止: ${formatDate(task.deadline)}</span>
                ${timeDisplay}
            </div>
            <div class="task-actions">
                <button class="btn-edit" onclick="editTask('${task.id}')">编辑</button>
                <button class="btn-complete" onclick="toggleTaskStatus('${task.id}')">
                    ${task.status === 'completed' ? '标记未完成' : '标记完成'}
                </button>
                <button class="btn-delete" onclick="deleteTask('${task.id}')">删除</button>
            </div>
        `;
        taskList.appendChild(taskCard);
    });
}

// 获取状态样式类
function getStatusClass(status) {
    const classes = {
        pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
        'in-progress': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
        completed: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
        overdue: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
    };
    return classes[status] || '';
}

// 获取状态文本
function getStatusText(status) {
    const texts = {
        pending: '待办',
        'in-progress': '进行中',
        completed: '已完成',
        overdue: '已逾期'
    };
    return texts[status] || status;
}

// 添加任务
function addTask(taskData) {
    const newTask = {
        id: generateId(),
        ...taskData,
        status: 'pending',
        createdAt: new Date().toISOString()
    };
    tasks.push(newTask);
    saveData('tasks', tasks);
    renderTasks();
    closeModal();
}

// 编辑任务
function editTask(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    
    openModal('编辑任务', {
        id: task.id,
        title: task.title,
        description: task.description,
        startTime: task.startTime || '',
        endTime: task.endTime || '',
        deadline: task.deadline,
        priority: task.priority,
        importance: task.importance || 'normal',
        category: task.category
    });
}

// 删除任务
function deleteTask(taskId) {
    if (confirm('确定要删除这个任务吗？')) {
        tasks = tasks.filter(task => task.id !== taskId);
        saveData('tasks', tasks);
        renderTasks();
    }
}

// 切换任务状态
function toggleTaskStatus(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.status = task.status === 'completed' ? 'pending' : 'completed';
        saveData('tasks', tasks);
        renderTasks();
    }
}

// 批量操作
function batchAction(action) {
    const selectedTasks = tasks.filter(task => task.selected);
    if (selectedTasks.length === 0) {
        alert('请先选择任务');
        return;
    }
    
    switch (action) {
        case 'complete':
            selectedTasks.forEach(task => task.status = 'completed');
            break;
        case 'delete':
            if (confirm(`确定要删除${selectedTasks.length}个任务吗？`)) {
                tasks = tasks.filter(task => !task.selected);
            }
            break;
    }
    
    saveData('tasks', tasks);
    renderTasks();
}

// 过滤任务
function filterTasks(filter) {
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
    renderTasks(filter);
}

// 打开任务模态框
function openTaskModal() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const deadline = `${year}-${month}-${day}T${hours}:${minutes}`;
    
    // 默认开始时间为当前时间，结束时间为2小时后
    const endTime = new Date(now.getTime() + 2 * 60 * 60 * 1000);
    const endHours = String(endTime.getHours()).padStart(2, '0');
    const endMinutes = String(endTime.getMinutes()).padStart(2, '0');
    const startTimeStr = `${year}-${month}-${day}T${hours}:${minutes}`;
    const endTimeStr = `${year}-${month}-${day}T${endHours}:${endMinutes}`;
    
    openModal('添加任务', {
        title: '',
        description: '',
        startTime: startTimeStr,
        endTime: endTimeStr,
        deadline: deadline,
        priority: 'medium',
        importance: 'normal',
        category: '学习'
    });
}

// 初始化任务管理事件
function initTaskEvents() {
    // 绑定页面顶部的添加任务按钮
    const addTaskBtn = document.getElementById('add-task-btn');
    if (addTaskBtn) {
        addTaskBtn.addEventListener('click', openTaskModal);
    }
    
    // 使用事件委托处理动态生成的添加任务按钮
    const taskList = document.getElementById('task-list');
    if (taskList) {
        taskList.addEventListener('click', (e) => {
            if (e.target && e.target.id === 'add-task-btn') {
                openTaskModal();
            }
        });
    }
    
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            filterTasks(btn.dataset.filter);
        });
    });
}