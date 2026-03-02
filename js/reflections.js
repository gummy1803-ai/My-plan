// 事后反思模块
let reflections = [];

// 初始化事后反思
function initReflections() {
    reflections = getData('reflections') || [];
    renderCompletedTasks();
    renderReflections();
}

// 渲染已完成任务列表
function renderCompletedTasks() {
    const completedTasksList = document.getElementById('completed-tasks-list');
    if (!completedTasksList) return;
    
    // 获取所有已完成的任务
    const tasks = getData('tasks') || [];
    const completedTasks = tasks.filter(task => task.status === 'completed');
    
    // 获取小组中已完成的任务
    const groups = getData('groups') || [];
    const groupTasks = [];
    groups.forEach(group => {
        if (group.tasks) {
            group.tasks.forEach(task => {
                if (task.status === 'completed') {
                    groupTasks.push({
                        ...task,
                        groupName: group.name,
                        groupId: group.id,
                        isGroupTask: true
                    });
                }
            });
        }
    });
    
    const allCompletedTasks = [...completedTasks, ...groupTasks];
    
    if (allCompletedTasks.length === 0) {
        completedTasksList.innerHTML = `
            <div class="text-center py-8 text-gray-500 dark:text-gray-400">
                <div class="text-4xl mb-2">📝</div>
                <p>还没有已完成的任务</p>
                <p class="text-sm">完成任务后可以在这里添加反思</p>
            </div>
        `;
        return;
    }
    
    completedTasksList.innerHTML = '';
    allCompletedTasks.forEach(task => {
        const card = document.createElement('div');
        card.className = 'task-card-new';
        
        const hasReflection = reflections.some(r => r.taskId === task.id);
        
        card.innerHTML = `
            <div class="task-header">
                <h3 class="task-title">${task.title}</h3>
                <span class="status-badge completed">✅ 已完成</span>
            </div>
            <p class="task-description">${task.description || '无描述'}</p>
            <div class="task-meta">
                ${task.isGroupTask ? `<span class="badge badge-purple">👥 ${task.groupName}</span>` : ''}
                <span class="badge badge-info">👤 ${task.assignee || '个人任务'}</span>
                <span class="badge badge-success">📅 ${formatDate(task.completedAt || task.deadline)}</span>
            </div>
            <div class="task-actions">
                ${hasReflection ? 
                    `<button class="btn-view" onclick="viewReflection('${task.id}')">👁️ 查看反思</button>` :
                    `<button class="btn btn-primary" onclick="addReflection('${task.id}', ${task.isGroupTask ? `'${task.groupId}'` : 'null'})">📝 添加反思</button>`
                }
            </div>
        `;
        completedTasksList.appendChild(card);
    });
}

// 渲染反思记录
function renderReflections() {
    const reflectionsList = document.getElementById('reflections-list');
    if (!reflectionsList) return;
    
    if (reflections.length === 0) {
        reflectionsList.innerHTML = `
            <div class="text-center py-8 text-gray-500 dark:text-gray-400">
                <div class="text-4xl mb-2">📝</div>
                <p>还没有反思记录</p>
                <p class="text-sm">完成任务后添加反思，帮助你成长</p>
            </div>
        `;
        return;
    }
    
    reflectionsList.innerHTML = '';
    reflections.forEach(reflection => {
        const card = document.createElement('div');
        card.className = 'task-card-new';
        
        const ratingStars = '⭐'.repeat(reflection.rating) + '☆'.repeat(5 - reflection.rating);
        
        card.innerHTML = `
            <div class="task-header">
                <h3 class="task-title">${reflection.taskTitle}</h3>
                <span class="status-badge completed">${ratingStars}</span>
            </div>
            <div class="task-meta mb-4">
                <span class="badge badge-info">📅 ${formatDate(reflection.createdAt)}</span>
                ${reflection.isGroupTask ? `<span class="badge badge-purple">👥 小组任务</span>` : ''}
            </div>
            <div class="reflection-content" style="background: #f8fafc; padding: 16px; border-radius: 12px; margin-bottom: 12px;">
                <h4 style="font-weight: 700; margin-bottom: 8px;">📝 反思内容</h4>
                <p style="color: #666; line-height: 1.6;">${reflection.content}</p>
            </div>
            ${reflection.improvements ? `
                <div class="reflection-content" style="background: #fef3c7; padding: 16px; border-radius: 12px; margin-bottom: 12px;">
                    <h4 style="font-weight: 700; margin-bottom: 8px;">💡 改进建议</h4>
                    <p style="color: #666; line-height: 1.6;">${reflection.improvements}</p>
                </div>
            ` : ''}
            <div class="task-actions">
                <button class="btn-edit" onclick="editReflection('${reflection.id}')">✏️ 编辑</button>
                <button class="btn-delete" onclick="deleteReflection('${reflection.id}')">🗑️ 删除</button>
            </div>
        `;
        reflectionsList.appendChild(card);
    });
}

// 添加反思
function addReflection(taskId, groupId) {
    const tasks = getData('tasks') || [];
    const groups = getData('groups') || [];
    
    let task = null;
    
    if (groupId) {
        const group = groups.find(g => g.id === groupId);
        if (group && group.tasks) {
            task = group.tasks.find(t => t.id === taskId);
            if (task) {
                task = { ...task, groupName: group.name, groupId, isGroupTask: true };
            }
        }
    } else {
        task = tasks.find(t => t.id === taskId);
    }
    
    if (!task) return;
    
    const modal = document.getElementById('modal');
    const title = document.getElementById('modal-title');
    const form = document.getElementById('modal-form');
    
    title.textContent = '📝 添加反思';
    
    form.innerHTML = `
        <input type="hidden" name="taskId" value="${taskId}">
        <input type="hidden" name="groupId" value="${groupId || ''}">
        <input type="hidden" name="taskTitle" value="${task.title}">
        <input type="hidden" name="isGroupTask" value="${task.isGroupTask || false}">
        
        <div class="form-group-lg">
            <label class="form-label-lg">📋 任务</label>
            <input type="text" class="form-input-lg" value="${task.title}" disabled style="background: #f3f4f6;">
        </div>
        
        <div class="form-group-lg">
            <label class="form-label-lg">⭐ 评分 (1-5)</label>
            <select id="reflection-rating" class="form-select-lg">
                <option value="5">⭐⭐⭐⭐⭐⭐ - 非常满意</option>
                <option value="4">⭐⭐⭐⭐☆ - 满意</option>
                <option value="3">⭐⭐⭐☆☆ - 一般</option>
                <option value="2">⭐⭐☆☆☆ - 不太满意</option>
                <option value="1">⭐☆☆☆☆☆ - 不满意</option>
            </select>
        </div>
        
        <div class="form-group-lg">
            <label class="form-label-lg">📝 反思内容</label>
            <textarea id="reflection-content" class="form-textarea-lg" rows="5" placeholder="写下你对这个任务的反思..." required></textarea>
        </div>
        
        <div class="form-group-lg">
            <label class="form-label-lg">💡 改进建议</label>
            <textarea id="reflection-improvements" class="form-textarea-lg" rows="3" placeholder="写下下次可以改进的地方..."></textarea>
        </div>
        
        <div class="form-actions-lg">
            <button type="button" class="btn btn-lg btn-secondary" onclick="closeModal()">取消</button>
            <button type="button" class="btn btn-lg btn-primary" onclick="saveReflection()">💾 保存反思</button>
        </div>
    `;
    
    modal.classList.remove('hidden');
}

// 保存反思
function saveReflection() {
    const taskId = document.querySelector('[name="taskId"]').value;
    const groupId = document.querySelector('[name="groupId"]').value;
    const taskTitle = document.querySelector('[name="taskTitle"]').value;
    const isGroupTask = document.querySelector('[name="isGroupTask"]').value === 'true';
    const rating = parseInt(document.getElementById('reflection-rating').value);
    const content = document.getElementById('reflection-content').value.trim();
    const improvements = document.getElementById('reflection-improvements').value.trim();
    
    if (!content) {
        alert('请填写反思内容');
        return;
    }
    
    const newReflection = {
        id: generateId(),
        taskId,
        groupId,
        taskTitle,
        isGroupTask,
        rating,
        content,
        improvements,
        createdAt: new Date().toISOString()
    };
    
    reflections.unshift(newReflection);
    saveData('reflections', reflections);
    closeModal();
    renderCompletedTasks();
    renderReflections();
}

// 查看反思
function viewReflection(taskId) {
    const reflection = reflections.find(r => r.taskId === taskId);
    if (!reflection) return;
    
    const modal = document.getElementById('modal');
    const title = document.getElementById('modal-title');
    const form = document.getElementById('modal-form');
    
    title.textContent = '📝 反思详情';
    
    const ratingStars = '⭐'.repeat(reflection.rating) + '☆'.repeat(5 - reflection.rating);
    
    form.innerHTML = `
        <div class="reflection-detail" style="padding: 20px;">
            <h4 style="font-size: 20px; font-weight: 700; margin-bottom: 16px;">${reflection.taskTitle}</h4>
            <div style="margin-bottom: 16px;">
                <span style="font-size: 24px;">${ratingStars}</span>
            </div>
            <div style="background: #f8fafc; padding: 16px; border-radius: 12px; margin-bottom: 16px;">
                <h5 style="font-weight: 700; margin-bottom: 8px;">📝 反思内容</h5>
                <p style="color: #666; line-height: 1.6;">${reflection.content}</p>
            </div>
            ${reflection.improvements ? `
                <div style="background: #fef3c7; padding: 16px; border-radius: 12px; margin-bottom: 16px;">
                    <h5 style="font-weight: 700; margin-bottom: 8px;">💡 改进建议</h5>
                    <p style="color: #666; line-height: 1.6;">${reflection.improvements}</p>
                </div>
            ` : ''}
            <div style="color: #9ca3af; font-size: 14px; text-align: center;">
                📅 ${formatDate(reflection.createdAt)}
            </div>
        </div>
        <div class="form-actions-lg">
            <button type="button" class="btn btn-lg btn-secondary" onclick="closeModal()">关闭</button>
        </div>
    `;
    
    modal.classList.remove('hidden');
}

// 编辑反思
function editReflection(reflectionId) {
    const reflection = reflections.find(r => r.id === reflectionId);
    if (!reflection) return;
    
    const modal = document.getElementById('modal');
    const title = document.getElementById('modal-title');
    const form = document.getElementById('modal-form');
    
    title.textContent = '✏️ 编辑反思';
    
    form.innerHTML = `
        <input type="hidden" name="reflectionId" value="${reflection.id}">
        
        <div class="form-group-lg">
            <label class="form-label-lg">📋 任务</label>
            <input type="text" class="form-input-lg" value="${reflection.taskTitle}" disabled style="background: #f3f4f6;">
        </div>
        
        <div class="form-group-lg">
            <label class="form-label-lg">⭐ 评分 (1-5)</label>
            <select id="edit-reflection-rating" class="form-select-lg">
                <option value="5" ${reflection.rating === 5 ? 'selected' : ''}>⭐⭐⭐⭐⭐ - 非常满意</option>
                <option value="4" ${reflection.rating === 4 ? 'selected' : ''}>⭐⭐⭐⭐☆ - 满意</option>
                <option value="3" ${reflection.rating === 3 ? 'selected' : ''}>⭐⭐⭐☆☆ - 一般</option>
                <option value="2" ${reflection.rating === 2 ? 'selected' : ''}>⭐⭐☆☆☆ - 不太满意</option>
                <option value="1" ${reflection.rating === 1 ? 'selected' : ''}>⭐☆☆☆☆☆ - 不满意</option>
            </select>
        </div>
        
        <div class="form-group-lg">
            <label class="form-label-lg">📝 反思内容</label>
            <textarea id="edit-reflection-content" class="form-textarea-lg" rows="5" required>${reflection.content}</textarea>
        </div>
        
        <div class="form-group-lg">
            <label class="form-label-lg">💡 改进建议</label>
            <textarea id="edit-reflection-improvements" class="form-textarea-lg" rows="3">${reflection.improvements || ''}</textarea>
        </div>
        
        <div class="form-actions-lg">
            <button type="button" class="btn btn-lg btn-secondary" onclick="closeModal()">取消</button>
            <button type="button" class="btn btn-lg btn-primary" onclick="updateReflection()">💾 保存修改</button>
        </div>
    `;
    
    modal.classList.remove('hidden');
}

// 更新反思
function updateReflection() {
    const reflectionId = document.querySelector('[name="reflectionId"]').value;
    const reflection = reflections.find(r => r.id === reflectionId);
    if (!reflection) return;
    
    reflection.rating = parseInt(document.getElementById('edit-reflection-rating').value);
    reflection.content = document.getElementById('edit-reflection-content').value.trim();
    reflection.improvements = document.getElementById('edit-reflection-improvements').value.trim();
    reflection.updatedAt = new Date().toISOString();
    
    saveData('reflections', reflections);
    closeModal();
    renderCompletedTasks();
    renderReflections();
}

// 删除反思
function deleteReflection(reflectionId) {
    if (!confirm('确定要删除这条反思吗？')) return;
    
    reflections = reflections.filter(r => r.id !== reflectionId);
    saveData('reflections', reflections);
    renderCompletedTasks();
    renderReflections();
}

// 初始化事件
function initReflectionsEvents() {
    // 事件在HTML中直接绑定
}
