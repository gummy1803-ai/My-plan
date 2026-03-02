// 主模块

// 初始化应用
function initApp() {
    initStorage();
    loadTheme();
    initNavbar();
    if (typeof initTaskEvents === 'function') initTaskEvents();
    if (typeof initTasks === 'function') initTasks();
    if (typeof initCalendar === 'function') initCalendar();
    if (typeof initStudyEvents === 'function') initStudyEvents();
    if (typeof initStudy === 'function') initStudy();
    if (typeof initLifeEvents === 'function') initLifeEvents();
    if (typeof initLife === 'function') initLife();
    if (typeof initSocialEvents === 'function') initSocialEvents();
    if (typeof initSocial === 'function') initSocial();
    if (typeof initStats === 'function') initStats();
    if (typeof initAI === 'function') initAI();
    if (typeof initGoals === 'function') initGoals();
    if (typeof initReflections === 'function') initReflections();
    initModal();
    initThemeToggle();
    initBackup();
    
    // 初始化首页数据
    if (window.location.pathname === '/' || window.location.pathname.endsWith('index.html')) {
        initHomePage();
    }
}

// 初始化标签页切换
function initTabs() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            // 移除所有标签页的活动状态
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.add('hidden'));
            
            // 添加当前标签页的活动状态
            btn.classList.add('active');
            const tabId = btn.dataset.tab;
            document.getElementById(tabId).classList.remove('hidden');
            document.getElementById(tabId).classList.add('active');
            
            // 刷新日历
            if (tabId === 'calendar') {
                refreshCalendar();
            }
            
            // 刷新统计图表
            if (tabId === 'stats') {
                refreshStats();
            }
        });
    });
}

// 初始化模态框
function initModal() {
    const modal = document.getElementById('modal');
    const closeModalBtn = document.getElementById('close-modal');
    const modalForm = document.getElementById('modal-form');
    
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', closeModal);
    }
    
    if (modalForm) {
        modalForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(modalForm);
        const data = Object.fromEntries(formData);
        
        // 根据模态框标题判断操作类型
        const title = document.getElementById('modal-title').textContent;
        
        if (title === '添加任务' || title === '编辑任务') {
            if (data.id) {
                // 编辑任务
                const tasks = getData('tasks');
                const task = tasks.find(t => t.id === data.id);
                if (task) {
                    Object.assign(task, data);
                    saveData('tasks', tasks);
                    renderTasks();
                    refreshCalendar();
                }
            } else {
                // 添加任务
                addTask(data);
            }
        } else if (title === '添加作业' || title === '编辑作业') {
            if (data.id) {
                // 编辑作业
                const homework = getData('homework');
                const item = homework.find(h => h.id === data.id);
                if (item) {
                    Object.assign(item, data);
                    saveData('homework', homework);
                    renderHomework();
                    refreshCalendar();
                }
            } else {
                // 添加作业
                addHomework(data);
            }
        } else if (title === '添加复习计划' || title === '编辑复习计划') {
            if (data.id) {
                // 编辑复习计划
                const review = getData('review');
                const item = review.find(r => r.id === data.id);
                if (item) {
                    Object.assign(item, data);
                    saveData('review', review);
                    renderReview();
                    refreshCalendar();
                }
            } else {
                // 添加复习计划
                addReview(data);
            }
        } else if (title === '今日打卡') {
            const activities = formData.getAll('activities');
            addCheckin(activities);
        } else if (title === '添加消费') {
            data.amount = parseFloat(data.amount);
            addExpense(data);
        } else if (title === '创建小组' || title === '编辑小组') {
            data.members = data.members.split(',').map(m => m.trim());
            if (data.id) {
                // 编辑小组
                const groups = getData('groups');
                const group = groups.find(g => g.id === data.id);
                if (group) {
                    Object.assign(group, data);
                    saveData('groups', groups);
                    renderGroups();
                }
            } else {
                // 创建小组
                addGroup(data);
            }
        }
        
        closeModal();
    });
    }
}

// 打开模态框
function openModal(title, data = {}) {
    const modal = document.getElementById('modal');
    const modalTitle = document.getElementById('modal-title');
    const modalForm = document.getElementById('modal-form');
    
    modalTitle.textContent = title;
    
    // 生成表单内容
    let formHTML = '';
    
    if (title.includes('任务')) {
        formHTML = `
            <input type="hidden" name="id" value="${data.id || ''}">
            <div class="form-group-lg">
                <label for="title" class="form-label-lg">📋 任务名称</label>
                <input type="text" id="title" name="title" class="form-input-lg" value="${data.title || ''}" placeholder="请输入任务名称" required>
            </div>
            <div class="form-group-lg">
                <label for="description" class="form-label-lg">📝 描述</label>
                <textarea id="description" name="description" class="form-textarea-lg" rows="3" placeholder="请输入任务描述">${data.description || ''}</textarea>
            </div>
            <div class="form-row">
                <div class="form-group-lg form-col-6">
                    <label for="startTime" class="form-label-lg">⏰ 开始时间</label>
                    <input type="datetime-local" id="startTime" name="startTime" class="form-input-lg" value="${data.startTime || ''}">
                </div>
                <div class="form-group-lg form-col-6">
                    <label for="endTime" class="form-label-lg">⏱️ 结束时间</label>
                    <input type="datetime-local" id="endTime" name="endTime" class="form-input-lg" value="${data.endTime || ''}">
                </div>
            </div>
            <div class="form-group-lg">
                <label for="deadline" class="form-label-lg">📅 截止日期</label>
                <input type="datetime-local" id="deadline" name="deadline" class="form-input-lg" value="${data.deadline || ''}" required>
            </div>
            <div class="form-row">
                <div class="form-group-lg form-col-6">
                    <label for="priority" class="form-label-lg">⚡ 优先级</label>
                    <select id="priority" name="priority" class="form-select-lg">
                        <option value="high" ${data.priority === 'high' ? 'selected' : ''}>🔴 高</option>
                        <option value="medium" ${data.priority === 'medium' ? 'selected' : ''}>🟡 中</option>
                        <option value="low" ${data.priority === 'low' ? 'selected' : ''}>🟢 低</option>
                    </select>
                </div>
                <div class="form-group-lg form-col-6">
                    <label for="importance" class="form-label-lg">⭐ 重要性</label>
                    <select id="importance" name="importance" class="form-select-lg">
                        <option value="critical" ${data.importance === 'critical' ? 'selected' : ''}>🔥 非常重要</option>
                        <option value="important" ${data.importance === 'important' ? 'selected' : ''}>⭐ 重要</option>
                        <option value="normal" ${data.importance === 'normal' ? 'selected' : ''}>📌 一般</option>
                        <option value="minor" ${data.importance === 'minor' ? 'selected' : ''}>💤 次要</option>
                    </select>
                </div>
            </div>
            <div class="form-group-lg">
                <label for="category" class="form-label-lg">📂 分类</label>
                <select id="category" name="category" class="form-select-lg">
                    <option value="学习" ${data.category === '学习' ? 'selected' : ''}>📚 学习</option>
                    <option value="生活" ${data.category === '生活' ? 'selected' : ''}>🏠 生活</option>
                    <option value="社团" ${data.category === '社团' ? 'selected' : ''}>👥 社团</option>
                    <option value="个人" ${data.category === '个人' ? 'selected' : ''}>👤 个人</option>
                </select>
            </div>
            <div class="form-actions-lg">
                <button type="button" class="btn btn-lg btn-secondary" onclick="closeModal()">❌ 取消</button>
                <button type="submit" class="btn btn-lg btn-primary">💾 保存</button>
            </div>
        `;
    } else if (title.includes('作业')) {
        formHTML = `
            <input type="hidden" name="id" value="${data.id || ''}">
            <div class="form-group">
                <label for="title">作业名称</label>
                <input type="text" id="title" name="title" value="${data.title || ''}" required>
            </div>
            <div class="form-group">
                <label for="subject">科目</label>
                <input type="text" id="subject" name="subject" value="${data.subject || ''}" required>
            </div>
            <div class="form-group">
                <label for="deadline">截止日期</label>
                <input type="datetime-local" id="deadline" name="deadline" value="${data.deadline || ''}" required>
            </div>
            <div class="form-group">
                <label for="status">状态</label>
                <select id="status" name="status">
                    <option value="pending" ${data.status === 'pending' ? 'selected' : ''}>未完成</option>
                    <option value="completed" ${data.status === 'completed' ? 'selected' : ''}>已完成</option>
                </select>
            </div>
            <div class="form-actions">
                <button type="button" class="btn" onclick="closeModal()">取消</button>
                <button type="submit" class="btn btn-primary">保存</button>
            </div>
        `;
    } else if (title.includes('复习计划')) {
        formHTML = `
            <input type="hidden" name="id" value="${data.id || ''}">
            <div class="form-group">
                <label for="subject">科目</label>
                <input type="text" id="subject" name="subject" value="${data.subject || ''}" required>
            </div>
            <div class="form-group">
                <label for="date">日期</label>
                <input type="date" id="date" name="date" value="${data.date || ''}" required>
            </div>
            <div class="form-group">
                <label for="progress">复习进度 (%)</label>
                <input type="number" id="progress" name="progress" min="0" max="100" value="${data.progress || 0}">
            </div>
            <div class="form-actions">
                <button type="button" class="btn" onclick="closeModal()">取消</button>
                <button type="submit" class="btn btn-primary">保存</button>
            </div>
        `;
    } else if (title === '今日打卡') {
        formHTML = `
            <div class="form-group">
                <label>打卡活动</label>
                <div class="space-y-2">
                    ${['运动', '喝水', '学习', '早睡'].map(activity => `
                        <div class="flex items-center">
                            <input type="checkbox" id="activity-${activity}" name="activities" value="${activity}" checked>
                            <label for="activity-${activity}" class="ml-2">${activity}</label>
                        </div>
                    `).join('')}
                </div>
            </div>
            <div class="form-actions">
                <button type="button" class="btn" onclick="closeModal()">取消</button>
                <button type="submit" class="btn btn-primary">确认打卡</button>
            </div>
        `;
    } else if (title === '添加消费') {
        formHTML = `
            <div class="form-group">
                <label for="category">分类</label>
                <select id="category" name="category">
                    <option value="餐饮" ${data.category === '餐饮' ? 'selected' : ''}>餐饮</option>
                    <option value="交通" ${data.category === '交通' ? 'selected' : ''}>交通</option>
                    <option value="购物" ${data.category === '购物' ? 'selected' : ''}>购物</option>
                    <option value="娱乐" ${data.category === '娱乐' ? 'selected' : ''}>娱乐</option>
                    <option value="其他" ${data.category === '其他' ? 'selected' : ''}>其他</option>
                </select>
            </div>
            <div class="form-group">
                <label for="amount">金额</label>
                <input type="number" id="amount" name="amount" step="0.01" value="${data.amount || 0}" required>
            </div>
            <div class="form-group">
                <label for="description">描述</label>
                <input type="text" id="description" name="description" value="${data.description || ''}">
            </div>
            <div class="form-actions">
                <button type="button" class="btn" onclick="closeModal()">取消</button>
                <button type="submit" class="btn btn-primary">保存</button>
            </div>
        `;
    } else if (title.includes('小组')) {
        formHTML = `
            <input type="hidden" name="id" value="${data.id || ''}">
            <div class="form-group-lg">
                <label for="name" class="form-label-lg">🏷️ 小组名称</label>
                <input type="text" id="name" name="name" class="form-input-lg" value="${data.name || ''}" placeholder="请输入小组名称" required>
            </div>
            <div class="form-group-lg">
                <label for="description" class="form-label-lg">📝 小组描述</label>
                <textarea id="description" name="description" class="form-textarea-lg" rows="3" placeholder="请输入小组描述">${data.description || ''}</textarea>
            </div>
            <div class="form-group-lg">
                <label for="members" class="form-label-lg">👥 成员（用逗号分隔）</label>
                <input type="text" id="members" name="members" class="form-input-lg" value="${data.members || ''}" placeholder="例如：张三, 李四, 王五">
            </div>
            <div class="form-actions-lg">
                <button type="button" class="btn btn-lg btn-secondary" onclick="closeModal()">❌ 取消</button>
                <button type="submit" class="btn btn-lg btn-primary">💾 保存</button>
            </div>
        `;
    }
    
    modalForm.innerHTML = formHTML;
    modal.classList.remove('hidden');
}

// 关闭模态框
function closeModal() {
    document.getElementById('modal').classList.add('hidden');
}

// 初始化主题切换
function initThemeToggle() {
    document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
}

// 初始化备份功能
function initBackup() {
    const backupBtn = document.getElementById('backup-btn');
    if (backupBtn) {
        backupBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            // 创建导入/导出选项
            const options = [
                { text: '导出数据', action: exportData },
                { text: '导入数据', action: importDataFromFile }
            ];
            
            // 移除已存在的菜单
            const existingMenu = backupBtn.parentElement.querySelector('.backup-menu');
            if (existingMenu) {
                existingMenu.remove();
            }
            
            // 创建选项菜单
            const menu = document.createElement('div');
            menu.className = 'backup-menu absolute right-4 top-full mt-2 bg-white dark:bg-gray-800 shadow-lg rounded-lg p-2 z-50';
            options.forEach(option => {
                const button = document.createElement('button');
                button.className = 'block w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded';
                button.textContent = option.text;
                button.addEventListener('click', (e) => {
                    e.stopPropagation();
                    option.action();
                    menu.remove();
                });
                menu.appendChild(button);
            });
            
            // 添加到页面
            backupBtn.parentElement.style.position = 'relative';
            backupBtn.parentElement.appendChild(menu);
            
            // 点击其他地方关闭菜单
            setTimeout(() => {
                document.addEventListener('click', function closeMenu(e) {
                    if (!backupBtn.contains(e.target) && !menu.contains(e.target)) {
                        menu.remove();
                        document.removeEventListener('click', closeMenu);
                    }
                });
            }, 100);
        });
    }
}

// 从文件导入数据
function importDataFromFile() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                try {
                    const json = e.target.result;
                    if (importData(json)) {
                        alert('数据导入成功！');
                        window.location.reload();
                    } else {
                        alert('数据导入失败，请检查文件格式。');
                    }
                } catch (error) {
                    console.error('导入数据错误:', error);
                    alert('数据导入失败，请检查文件格式。');
                }
            };
            reader.onerror = function() {
                alert('文件读取失败，请重试。');
            };
            reader.readAsText(file);
        }
    };
    input.click();
}

// 初始化导航栏
function initNavbar() {
    const navItems = document.querySelectorAll('.nav-item');
    const currentPath = window.location.pathname;
    
    navItems.forEach(item => {
        const href = item.getAttribute('href');
        if (currentPath === '/' && href === 'index.html') {
            item.classList.add('active');
        } else if (currentPath.endsWith(href)) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });
}

// 初始化首页数据
function initHomePage() {
    // 加载目标和备注
    initGoalsAndNotes();
    // 加载任务统计
    loadTaskStats();
    // 加载学习统计
    loadStudyStats();
    // 加载生活统计
    loadLifeStats();
    // 加载社交统计
    loadSocialStats();
    // 加载最近任务
    loadRecentTasks();
    // 加载即将到期任务
    loadUpcomingDeadlines();
}

// 初始化目标和备注功能
function initGoalsAndNotes() {
    // 加载保存的数据
    loadGoals();
    loadNotes();
    
    // 目标编辑功能
    const editGoalsBtn = document.getElementById('edit-goals-btn');
    const saveGoalsBtn = document.getElementById('save-goals-btn');
    const cancelGoalsBtn = document.getElementById('cancel-goals-btn');
    
    if (editGoalsBtn) {
        editGoalsBtn.addEventListener('click', () => {
            document.getElementById('goals-display').classList.add('hidden');
            document.getElementById('goals-edit').classList.remove('hidden');
            const goals = getData('goals') || [];
            document.getElementById('goals-input').value = goals.join('\n');
        });
    }
    
    if (saveGoalsBtn) {
        saveGoalsBtn.addEventListener('click', () => {
            const input = document.getElementById('goals-input').value.trim();
            const goals = input ? input.split('\n').filter(g => g.trim()) : [];
            saveData('goals', goals);
            loadGoals();
            document.getElementById('goals-display').classList.remove('hidden');
            document.getElementById('goals-edit').classList.add('hidden');
        });
    }
    
    if (cancelGoalsBtn) {
        cancelGoalsBtn.addEventListener('click', () => {
            document.getElementById('goals-display').classList.remove('hidden');
            document.getElementById('goals-edit').classList.add('hidden');
        });
    }
    
    // 备注编辑功能
    const editNotesBtn = document.getElementById('edit-notes-btn');
    const saveNotesBtn = document.getElementById('save-notes-btn');
    const cancelNotesBtn = document.getElementById('cancel-notes-btn');
    
    if (editNotesBtn) {
        editNotesBtn.addEventListener('click', () => {
            document.getElementById('notes-display').classList.add('hidden');
            document.getElementById('notes-edit').classList.remove('hidden');
            const notes = getData('notes') || '';
            document.getElementById('notes-input').value = notes;
        });
    }
    
    if (saveNotesBtn) {
        saveNotesBtn.addEventListener('click', () => {
            const notes = document.getElementById('notes-input').value.trim();
            saveData('notes', notes);
            loadNotes();
            document.getElementById('notes-display').classList.remove('hidden');
            document.getElementById('notes-edit').classList.add('hidden');
        });
    }
    
    if (cancelNotesBtn) {
        cancelNotesBtn.addEventListener('click', () => {
            document.getElementById('notes-display').classList.remove('hidden');
            document.getElementById('notes-edit').classList.add('hidden');
        });
    }
}

// 加载目标
function loadGoals() {
    const goalsDisplay = document.getElementById('goals-display');
    if (!goalsDisplay) return;
    
    const goals = getData('goals') || [];
    
    if (goals.length === 0) {
        goalsDisplay.innerHTML = `
            <div class="text-center py-6 text-gray-500 dark:text-gray-400">
                <div class="text-4xl mb-2">🎯</div>
                <p>还没有设置目标</p>
                <p class="text-sm">点击"编辑"添加你的目标</p>
            </div>
        `;
    } else {
        goalsDisplay.innerHTML = `
            <ul class="space-y-2">
                ${goals.map((goal, index) => `
                    <li class="flex items-start p-3 bg-gradient-to-r from-orange-50 to-yellow-50 dark:from-orange-900/20 dark:to-yellow-900/20 rounded-lg border-l-4 border-orange-500">
                        <span class="flex-shrink-0 w-6 h-6 rounded-full bg-orange-500 text-white flex items-center justify-center text-sm font-bold mr-3">${index + 1}</span>
                        <span class="text-gray-800 dark:text-gray-200">${goal}</span>
                    </li>
                `).join('')}
            </ul>
        `;
    }
}

// 加载备注
function loadNotes() {
    const notesDisplay = document.getElementById('notes-display');
    if (!notesDisplay) return;
    
    const notes = getData('notes') || '';
    const notesStr = typeof notes === 'string' ? notes : '';
    
    if (!notesStr) {
        notesDisplay.innerHTML = `
            <div class="text-center py-6 text-gray-500 dark:text-gray-400">
                <div class="text-4xl mb-2">📝</div>
                <p>还没有添加备注</p>
                <p class="text-sm">点击"编辑"添加备注信息</p>
            </div>
        `;
    } else {
        // 将备注按行分割显示
        const lines = notesStr.split('\n').filter(line => line.trim());
        notesDisplay.innerHTML = `
            <div class="p-4 bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-lg">
                ${lines.length > 1 ? `
                    <ul class="space-y-2">
                        ${lines.map(line => `
                            <li class="flex items-start">
                                <span class="text-blue-500 mr-2">•</span>
                                <span class="text-gray-800 dark:text-gray-200">${line}</span>
                            </li>
                        `).join('')}
                    </ul>
                ` : `<p class="text-gray-800 dark:text-gray-200 whitespace-pre-wrap">${notesStr}</p>`}
            </div>
        `;
    }
}

// 加载任务统计
function loadTaskStats() {
    const tasks = getData('tasks');
    const pendingTasks = tasks.filter(task => task.status === 'pending').length;
    const inProgressTasks = tasks.filter(task => task.status === 'in-progress').length;
    const completedTasks = tasks.filter(task => task.status === 'completed').length;
    const totalTasks = tasks.length;
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    
    if (document.getElementById('pending-tasks')) {
        document.getElementById('pending-tasks').textContent = pendingTasks;
        document.getElementById('in-progress-tasks').textContent = inProgressTasks;
        document.getElementById('completed-tasks').textContent = completedTasks;
        document.getElementById('completion-rate').textContent = `${completionRate}%`;
    }
}

// 加载学习统计
function loadStudyStats() {
    const homework = getData('homework');
    const reviewPlans = getData('review');
    
    const pendingHomework = homework.filter(item => !item.completed && !item.status === 'completed').length;
    const upcomingExams = homework.filter(item => item.type === 'exam' && new Date(item.deadline) > new Date()).length;
    
    if (document.getElementById('pending-homework')) {
        document.getElementById('pending-homework').textContent = pendingHomework;
        document.getElementById('review-plans').textContent = reviewPlans.length;
        document.getElementById('upcoming-exams').textContent = upcomingExams;
    }
}

// 加载生活统计
function loadLifeStats() {
    const checkins = getData('checkins');
    const expenses = getData('expenses');
    
    // 计算连续打卡天数
    let checkinStreak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    for (let i = 0; i < 365; i++) {
        const checkDate = new Date(today);
        checkDate.setDate(today.getDate() - i);
        const dateStr = checkDate.toISOString().split('T')[0];
        
        if (checkins.includes(dateStr)) {
            checkinStreak++;
        } else {
            break;
        }
    }
    
    // 计算本月消费
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    const monthlyExpense = expenses
        .filter(expense => {
            const expenseDate = new Date(expense.date);
            return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear;
        })
        .reduce((total, expense) => total + expense.amount, 0);
    
    if (document.getElementById('checkin-streak')) {
        document.getElementById('checkin-streak').textContent = checkinStreak;
        document.getElementById('monthly-expense').textContent = `¥${monthlyExpense}`;
    }
}

// 加载社交统计
function loadSocialStats() {
    const groups = getData('groups');
    const totalGroupTasks = groups.reduce((total, group) => total + (group.tasks ? group.tasks.length : 0), 0);
    
    if (document.getElementById('group-count')) {
        document.getElementById('group-count').textContent = groups.length;
        document.getElementById('group-tasks').textContent = totalGroupTasks;
    }
}

// 加载最近任务
function loadRecentTasks() {
    const tasks = getData('tasks');
    const recentTasks = tasks
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);
    
    const recentTasksContainer = document.getElementById('recent-tasks');
    if (recentTasksContainer) {
        if (recentTasks.length === 0) {
            recentTasksContainer.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📋</div>
                    <div class="empty-state-title">暂无任务</div>
                    <div class="empty-state-description">开始添加任务，规划你的学习和生活</div>
                    <a href="tasks.html" class="btn btn-primary">添加任务</a>
                </div>
            `;
        } else {
            recentTasksContainer.innerHTML = recentTasks.map(task => `
                <div class="card">
                    <div class="flex justify-between items-start">
                        <div>
                            <h3 class="font-semibold">${task.title}</h3>
                            <p class="text-sm text-gray-500 dark:text-gray-400">${task.description || '无描述'}</p>
                            <div class="flex items-center mt-2 gap-2">
                                <span class="badge badge-${task.status === 'completed' ? 'success' : task.status === 'in-progress' ? 'warning' : 'primary'}">
                                    ${task.status === 'pending' ? '待办' : task.status === 'in-progress' ? '进行中' : '已完成'}
                                </span>
                                <span class="text-sm text-gray-500 dark:text-gray-400">
                                    ${new Date(task.deadline).toLocaleString('zh-CN')}
                                </span>
                            </div>
                        </div>
                        <a href="tasks.html" class="btn btn-outline">查看</a>
                    </div>
                </div>
            `).join('');
        }
    }
}

// 加载即将到期任务
function loadUpcomingDeadlines() {
    const tasks = getData('tasks');
    const homework = getData('homework');
    
    // 合并任务和作业
    const allItems = [
        ...tasks.map(task => ({ ...task, type: 'task' })),
        ...homework.map(item => ({ ...item, type: item.type || 'homework' }))
    ];
    
    // 筛选未完成且即将到期的项目（7天内）
    const today = new Date();
    const sevenDaysLater = new Date();
    sevenDaysLater.setDate(today.getDate() + 7);
    
    const upcomingItems = allItems
        .filter(item => {
            const deadline = new Date(item.deadline);
            const isCompleted = item.status === 'completed' || item.completed;
            return !isCompleted && deadline >= today && deadline <= sevenDaysLater;
        })
        .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
        .slice(0, 5);
    
    const upcomingDeadlinesContainer = document.getElementById('upcoming-deadlines');
    if (upcomingDeadlinesContainer) {
        if (upcomingItems.length === 0) {
            upcomingDeadlinesContainer.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">⏰</div>
                    <div class="empty-state-title">暂无即将到期的任务</div>
                    <div class="empty-state-description">你可以提前规划未来的任务和作业</div>
                    <a href="tasks.html" class="btn btn-primary">添加任务</a>
                </div>
            `;
        } else {
            upcomingDeadlinesContainer.innerHTML = upcomingItems.map(item => `
                <div class="card">
                    <div class="flex justify-between items-start">
                        <div>
                            <h3 class="font-semibold">${item.title}</h3>
                            <div class="flex items-center mt-2 gap-2">
                                <span class="badge badge-warning">即将到期</span>
                                <span class="text-sm text-gray-500 dark:text-gray-400">
                                    ${new Date(item.deadline).toLocaleString('zh-CN')}
                                </span>
                            </div>
                        </div>
                        <a href="${item.type === 'task' ? 'tasks.html' : 'study.html'}" class="btn btn-outline">查看</a>
                    </div>
                </div>
            `).join('');
        }
    }
}

// 页面加载完成后初始化
window.addEventListener('DOMContentLoaded', initApp);
window.addEventListener('DOMContentLoaded', initTabs);