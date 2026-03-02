// 社交协作模块
let groups = [];
let currentGroupId = null;

// 初始化社交协作
function initSocial() {
    groups = getData('groups') || [];
    renderGroups();
}

// 渲染小组列表
function renderGroups() {
    const groupList = document.getElementById('group-list');
    
    if (!groupList) return;
    
    if (groups.length === 0) {
        groupList.innerHTML = `
            <div class="empty-state" style="grid-column: 1 / -1;">
                <div class="empty-state-icon">👥</div>
                <div class="empty-state-title">暂无小组</div>
                <div class="empty-state-description">创建小组，邀请成员，一起协作完成任务</div>
                <button id="add-group-btn-empty" class="btn btn-purple btn-lg">创建小组</button>
            </div>
        `;
        return;
    }
    
    groupList.innerHTML = '';
    groups.forEach(group => {
        const card = document.createElement('div');
        card.className = 'task-card-new';
        
        // 计算任务统计
        const totalTasks = group.tasks ? group.tasks.length : 0;
        const completedTasks = group.tasks ? group.tasks.filter(t => t.status === 'completed').length : 0;
        const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
        
        // 成员头像
        const memberAvatars = (group.members || []).slice(0, 4).map((member, index) => {
            const colors = ['#667eea', '#764ba2', '#f093fb', '#f5576c'];
            return `<div class="member-avatar" style="background: ${colors[index % colors]}; margin-left: ${index > 0 ? '-10px' : '0'};">${member.charAt(0)}</div>`;
        }).join('');
        
        card.innerHTML = `
            <div class="task-header">
                <h3 class="task-title">${group.name}</h3>
                <span class="status-badge ${progress === 100 ? 'completed' : 'in-progress'}">${progress}%</span>
            </div>
            <p class="task-description">${group.description || '暂无描述'}</p>
            
            <div class="task-meta">
                <span class="badge badge-info">👥 ${(group.members || []).length} 成员</span>
                <span class="badge badge-success">📋 ${totalTasks} 任务</span>
                <span class="badge ${completedTasks === totalTasks && totalTasks > 0 ? 'badge-success' : 'badge-warning'}">✅ ${completedTasks}/${totalTasks} 完成</span>
            </div>
            
            <div class="member-avatars" style="display: flex; margin: 12px 0;">
                ${memberAvatars}
                ${(group.members || []).length > 4 ? `<span style="margin-left: 8px; color: #666;">+${(group.members || []).length - 4}</span>` : ''}
            </div>
            
            <div class="progress-bar" style="background: #e5e7eb; border-radius: 10px; height: 8px; margin: 12px 0; overflow: hidden;">
                <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); height: 100%; width: ${progress}%; border-radius: 10px; transition: width 0.3s;"></div>
            </div>
            
            <div class="task-actions">
                <button class="btn-view" onclick="viewGroupDetail('${group.id}')">👁️ 查看详情</button>
                <button class="btn-edit" onclick="editGroup('${group.id}')">✏️ 编辑</button>
                <button class="btn-delete" onclick="deleteGroup('${group.id}')">🗑️ 删除</button>
            </div>
        `;
        groupList.appendChild(card);
    });
}

// 查看小组详情
function viewGroupDetail(groupId) {
    const group = groups.find(g => g.id === groupId);
    if (!group) return;
    
    currentGroupId = groupId;
    
    const modal = document.getElementById('group-detail-modal');
    const title = document.getElementById('group-detail-title');
    const content = document.getElementById('group-detail-content');
    
    title.textContent = group.name;
    
    // 计算统计
    const totalTasks = group.tasks ? group.tasks.length : 0;
    const completedTasks = group.tasks ? group.tasks.filter(t => t.status === 'completed').length : 0;
    const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    
    content.innerHTML = `
        <!-- 小组信息 -->
        <div class="card mb-6">
            <h4 class="text-xl font-bold mb-4">📋 小组信息</h4>
            <p class="text-gray-600 dark:text-gray-400 mb-4">${group.description || '暂无描述'}</p>
            <div class="flex flex-wrap gap-4 mb-4">
                <span class="badge badge-info">👥 ${(group.members || []).length} 成员</span>
                <span class="badge badge-success">📋 ${totalTasks} 任务</span>
                <span class="badge ${completedTasks === totalTasks && totalTasks > 0 ? 'badge-success' : 'badge-warning'}">✅ ${completedTasks}/${totalTasks} 完成</span>
            </div>
            <div class="progress-bar" style="background: #e5e7eb; border-radius: 10px; height: 12px; overflow: hidden;">
                <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); height: 100%; width: ${progress}%; border-radius: 10px; transition: width 0.3s;"></div>
            </div>
            <p class="text-center mt-2 font-bold">${progress}% 完成</p>
        </div>
        
        <!-- 成员管理 -->
        <div class="card mb-6">
            <div class="flex justify-between items-center mb-4">
                <h4 class="text-xl font-bold">👥 成员管理</h4>
                <button class="btn btn-primary" onclick="addMember('${group.id}')">➕ 添加成员</button>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                ${(group.members || []).map(member => `
                    <div class="member-card" style="background: #f8fafc; padding: 16px; border-radius: 12px; display: flex; justify-content: space-between; align-items: center;">
                        <div style="display: flex; align-items: center; gap: 12px;">
                            <div class="member-avatar-large" style="width: 48px; height: 48px; border-radius: 50%; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); display: flex; align-items: center; justify-content: center; color: white; font-size: 20px; font-weight: bold;">${member.charAt(0)}</div>
                            <div>
                                <div style="font-weight: 700; font-size: 16px;">${member}</div>
                                <div style="font-size: 14px; color: #666;">${getMemberTaskCount(group, member)} 个任务</div>
                            </div>
                        </div>
                        <button class="btn btn-sm btn-secondary" onclick="viewMemberProfile('${group.id}', '${member}')">👤 档案</button>
                    </div>
                `).join('')}
            </div>
        </div>
        
        <!-- 任务管理 -->
        <div class="card">
            <div class="flex justify-between items-center mb-4">
                <h4 class="text-xl font-bold">📋 任务管理</h4>
                <button class="btn btn-primary" onclick="addGroupTask('${group.id}')">➕ 分配任务</button>
            </div>
            <div class="space-y-4">
                ${(group.tasks || []).length === 0 ? '<p class="text-center text-gray-500">暂无任务</p>' : ''}
                ${(group.tasks || []).map(task => `
                    <div class="task-item" style="background: ${task.status === 'completed' ? '#d1fae5' : '#fef3c7'}; padding: 16px; border-radius: 12px; border-left: 4px solid ${task.status === 'completed' ? '#10b981' : '#f59e0b'};">
                        <div class="flex justify-between items-start mb-2">
                            <h5 style="font-weight: 700; font-size: 18px;">${task.title}</h5>
                            <span class="status-badge ${task.status}">${task.status === 'completed' ? '✅ 已完成' : task.status === 'in-progress' ? '🔄 进行中' : '⏳ 待办'}</span>
                        </div>
                        <p style="color: #666; margin-bottom: 8px;">${task.description || '无描述'}</p>
                        <div class="flex flex-wrap gap-2 mb-2">
                            <span class="badge badge-info">👤 ${task.assignee || '未分配'}</span>
                            <span class="badge badge-warning">⏰ ${formatDate(task.deadline)}</span>
                            ${task.reminderTime ? `<span class="badge badge-purple">🔔 ${formatDate(task.reminderTime)}</span>` : ''}
                        </div>
                        ${task.completionRate !== undefined ? `
                            <div class="mb-2">
                                <div style="display: flex; justify-content: space-between; font-size: 14px; margin-bottom: 4px;">
                                    <span>完成度</span>
                                    <span>${task.completionRate}%</span>
                                </div>
                                <div style="background: #e5e7eb; border-radius: 6px; height: 6px;">
                                    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); height: 100%; width: ${task.completionRate}%; border-radius: 6px;"></div>
                                </div>
                            </div>
                        ` : ''}
                        <div class="flex gap-2 mt-3">
                            ${task.status !== 'completed' ? `<button class="btn btn-sm btn-success" onclick="completeGroupTask('${group.id}', '${task.id}')">✅ 完成</button>` : ''}
                            <button class="btn btn-sm btn-primary" onclick="evaluateTask('${group.id}', '${task.id}')">📊 评价</button>
                            <button class="btn btn-sm btn-secondary" onclick="editGroupTask('${group.id}', '${task.id}')">✏️ 编辑</button>
                            <button class="btn btn-sm btn-danger" onclick="deleteGroupTask('${group.id}', '${task.id}')">🗑️ 删除</button>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
    
    modal.classList.remove('hidden');
}

// 关闭小组详情模态框
function closeGroupDetailModal() {
    const modal = document.getElementById('group-detail-modal');
    modal.classList.add('hidden');
    currentGroupId = null;
}

// 获取成员任务数
function getMemberTaskCount(group, member) {
    if (!group.tasks) return 0;
    return group.tasks.filter(t => t.assignee === member).length;
}

// 添加成员
function addMember(groupId) {
    const memberName = prompt('请输入成员名称：');
    if (!memberName || !memberName.trim()) return;
    
    const group = groups.find(g => g.id === groupId);
    if (!group) return;
    
    if (!group.members) group.members = [];
    group.members.push(memberName.trim());
    
    saveData('groups', groups);
    renderGroups();
    viewGroupDetail(groupId);
}

// 查看成员档案
function viewMemberProfile(groupId, memberName) {
    const group = groups.find(g => g.id === groupId);
    if (!group) return;
    
    // 获取成员相关数据
    const memberTasks = (group.tasks || []).filter(t => t.assignee === memberName);
    const completedTasks = memberTasks.filter(t => t.status === 'completed');
    const totalCompletionRate = memberTasks.length > 0 
        ? Math.round(memberTasks.reduce((sum, t) => sum + (t.completionRate || 0), 0) / memberTasks.length)
        : 0;
    
    // 创建或更新成员档案
    if (!group.memberProfiles) group.memberProfiles = {};
    if (!group.memberProfiles[memberName]) {
        group.memberProfiles[memberName] = {
            joinDate: new Date().toISOString(),
            totalTasks: 0,
            completedTasks: 0,
            averageCompletionRate: 0,
            notes: ''
        };
    }
    
    const profile = group.memberProfiles[memberName];
    profile.totalTasks = memberTasks.length;
    profile.completedTasks = completedTasks.length;
    profile.averageCompletionRate = totalCompletionRate;
    
    saveData('groups', groups);
    
    // 显示档案模态框
    const modal = document.getElementById('modal');
    const title = document.getElementById('modal-title');
    const form = document.getElementById('modal-form');
    
    title.textContent = `👤 ${memberName} 的档案`;
    form.innerHTML = `
        <div class="member-profile" style="padding: 20px;">
            <div style="text-align: center; margin-bottom: 24px;">
                <div style="width: 80px; height: 80px; border-radius: 50%; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); display: flex; align-items: center; justify-content: center; color: white; font-size: 36px; font-weight: bold; margin: 0 auto 16px;">${memberName.charAt(0)}</div>
                <h3 style="font-size: 24px; font-weight: 700;">${memberName}</h3>
                <p style="color: #666;">加入时间：${formatDate(profile.joinDate)}</p>
            </div>
            
            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 24px;">
                <div style="background: #f8fafc; padding: 16px; border-radius: 12px; text-align: center;">
                    <div style="font-size: 28px; font-weight: 800; color: #667eea;">${profile.totalTasks}</div>
                    <div style="color: #666; font-size: 14px;">总任务</div>
                </div>
                <div style="background: #f8fafc; padding: 16px; border-radius: 12px; text-align: center;">
                    <div style="font-size: 28px; font-weight: 800; color: #10b981;">${profile.completedTasks}</div>
                    <div style="color: #666; font-size: 14px;">已完成</div>
                </div>
                <div style="background: #f8fafc; padding: 16px; border-radius: 12px; text-align: center;">
                    <div style="font-size: 28px; font-weight: 800; color: #f59e0b;">${profile.averageCompletionRate}%</div>
                    <div style="color: #666; font-size: 14px;">平均完成度</div>
                </div>
            </div>
            
            <div style="margin-bottom: 24px;">
                <h4 style="font-weight: 700; margin-bottom: 12px;">📋 任务列表</h4>
                <div style="max-height: 200px; overflow-y: auto;">
                    ${memberTasks.length === 0 ? '<p style="color: #999;">暂无任务</p>' : ''}
                    ${memberTasks.map(task => `
                        <div style="background: ${task.status === 'completed' ? '#d1fae5' : '#fef3c7'}; padding: 12px; border-radius: 8px; margin-bottom: 8px;">
                            <div style="font-weight: 600;">${task.title}</div>
                            <div style="font-size: 14px; color: #666;">完成度: ${task.completionRate || 0}% | 截止: ${formatDate(task.deadline)}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <div class="form-group-lg">
                <label class="form-label-lg">📝 备注</label>
                <textarea id="member-notes" class="form-textarea-lg" rows="3" placeholder="添加成员备注...">${profile.notes || ''}</textarea>
            </div>
            
            <div class="form-actions-lg">
                <button type="button" class="btn btn-lg btn-secondary" onclick="closeModal()">关闭</button>
                <button type="button" class="btn btn-lg btn-primary" onclick="saveMemberNotes('${groupId}', '${memberName}')">💾 保存备注</button>
            </div>
        </div>
    `;
    
    modal.classList.remove('hidden');
}

// 保存成员备注
function saveMemberNotes(groupId, memberName) {
    const group = groups.find(g => g.id === groupId);
    if (!group || !group.memberProfiles || !group.memberProfiles[memberName]) return;
    
    const notes = document.getElementById('member-notes').value;
    group.memberProfiles[memberName].notes = notes;
    
    saveData('groups', groups);
    closeModal();
    viewGroupDetail(groupId);
}

// 添加小组任务
function addGroupTask(groupId) {
    const group = groups.find(g => g.id === groupId);
    if (!group) return;
    
    const modal = document.getElementById('modal');
    const title = document.getElementById('modal-title');
    const form = document.getElementById('modal-form');
    
    title.textContent = '📋 分配任务';
    
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const deadline = `${year}-${month}-${day}T${hours}:${minutes}`;
    
    form.innerHTML = `
        <input type="hidden" name="groupId" value="${groupId}">
        <div class="form-group-lg">
            <label class="form-label-lg">📋 任务名称</label>
            <input type="text" id="task-title" class="form-input-lg" placeholder="请输入任务名称" required>
        </div>
        <div class="form-group-lg">
            <label class="form-label-lg">📝 任务描述</label>
            <textarea id="task-description" class="form-textarea-lg" rows="3" placeholder="请输入任务描述"></textarea>
        </div>
        <div class="form-row">
            <div class="form-group-lg form-col-6">
                <label class="form-label-lg">👤 分配给</label>
                <select id="task-assignee" class="form-select-lg">
                    <option value="">选择成员</option>
                    ${(group.members || []).map(m => `<option value="${m}">${m}</option>`).join('')}
                </select>
            </div>
            <div class="form-group-lg form-col-6">
                <label class="form-label-lg">⏰ 截止时间</label>
                <input type="datetime-local" id="task-deadline" class="form-input-lg" value="${deadline}" required>
            </div>
        </div>
        <div class="form-group-lg">
            <label class="form-label-lg">🔔 提醒时间</label>
            <select id="task-reminder" class="form-select-lg">
                <option value="">不提醒</option>
                <option value="15">15分钟前</option>
                <option value="30">30分钟前</option>
                <option value="60">1小时前</option>
                <option value="120">2小时前</option>
                <option value="1440">1天前</option>
                <option value="custom">自定义</option>
            </select>
        </div>
        <div class="form-group-lg hidden" id="custom-reminder-group">
            <label class="form-label-lg">📅 自定义提醒时间</label>
            <input type="datetime-local" id="task-custom-reminder" class="form-input-lg">
        </div>
        <div class="form-actions-lg">
            <button type="button" class="btn btn-lg btn-secondary" onclick="closeModal()">取消</button>
            <button type="button" class="btn btn-lg btn-primary" onclick="saveGroupTask('${groupId}')">💾 分配任务</button>
        </div>
    `;
    
    // 提醒时间切换
    setTimeout(() => {
        const reminderSelect = document.getElementById('task-reminder');
        const customGroup = document.getElementById('custom-reminder-group');
        if (reminderSelect) {
            reminderSelect.addEventListener('change', (e) => {
                if (e.target.value === 'custom') {
                    customGroup.classList.remove('hidden');
                } else {
                    customGroup.classList.add('hidden');
                }
            });
        }
    }, 100);
    
    modal.classList.remove('hidden');
}

// 保存小组任务
function saveGroupTask(groupId) {
    const group = groups.find(g => g.id === groupId);
    if (!group) return;
    
    const title = document.getElementById('task-title').value.trim();
    const description = document.getElementById('task-description').value.trim();
    const assignee = document.getElementById('task-assignee').value;
    const deadline = document.getElementById('task-deadline').value;
    const reminderType = document.getElementById('task-reminder').value;
    
    if (!title || !deadline) {
        alert('请填写任务名称和截止时间');
        return;
    }
    
    // 计算提醒时间
    let reminderTime = null;
    if (reminderType === 'custom') {
        reminderTime = document.getElementById('task-custom-reminder').value;
    } else if (reminderType) {
        const deadlineDate = new Date(deadline);
        const reminderMinutes = parseInt(reminderType);
        deadlineDate.setMinutes(deadlineDate.getMinutes() - reminderMinutes);
        reminderTime = deadlineDate.toISOString();
    }
    
    const newTask = {
        id: generateId(),
        title,
        description,
        assignee,
        deadline,
        reminderTime,
        status: 'pending',
        completionRate: 0,
        createdAt: new Date().toISOString()
    };
    
    if (!group.tasks) group.tasks = [];
    group.tasks.push(newTask);
    
    saveData('groups', groups);
    closeModal();
    viewGroupDetail(groupId);
}

// 完成任务
function completeGroupTask(groupId, taskId) {
    const group = groups.find(g => g.id === groupId);
    if (!group || !group.tasks) return;
    
    const task = group.tasks.find(t => t.id === taskId);
    if (!task) return;
    
    task.status = 'completed';
    task.completionRate = 100;
    task.completedAt = new Date().toISOString();
    
    saveData('groups', groups);
    renderGroups();
    viewGroupDetail(groupId);
}

// 评价任务
function evaluateTask(groupId, taskId) {
    const group = groups.find(g => g.id === groupId);
    if (!group || !group.tasks) return;
    
    const task = group.tasks.find(t => t.id === taskId);
    if (!task) return;
    
    const modal = document.getElementById('modal');
    const title = document.getElementById('modal-title');
    const form = document.getElementById('modal-form');
    
    title.textContent = '📊 评价任务';
    form.innerHTML = `
        <div class="task-evaluate" style="padding: 20px;">
            <h4 style="font-size: 20px; font-weight: 700; margin-bottom: 16px;">${task.title}</h4>
            <p style="color: #666; margin-bottom: 24px;">执行人：${task.assignee || '未分配'}</p>
            
            <div class="form-group-lg">
                <label class="form-label-lg">📊 完成度 (%)</label>
                <input type="range" id="completion-rate" class="form-input-lg" min="0" max="100" value="${task.completionRate || 0}" oninput="document.getElementById('rate-display').textContent = this.value + '%'">
                <div style="text-align: center; font-size: 24px; font-weight: 800; color: #667eea; margin-top: 8px;" id="rate-display">${task.completionRate || 0}%</div>
            </div>
            
            <div class="form-group-lg">
                <label class="form-label-lg">⭐ 评价</label>
                <select id="task-evaluation" class="form-select-lg">
                    <option value="excellent">🌟 优秀 - 超额完成</option>
                    <option value="good">👍 良好 - 按时完成</option>
                    <option value="average">📋 一般 - 基本完成</option>
                    <option value="poor">⚠️ 较差 - 需要改进</option>
                </select>
            </div>
            
            <div class="form-group-lg">
                <label class="form-label-lg">📝 评语</label>
                <textarea id="evaluation-comment" class="form-textarea-lg" rows="3" placeholder="输入评语..."></textarea>
            </div>
            
            <div class="form-actions-lg">
                <button type="button" class="btn btn-lg btn-secondary" onclick="closeModal()">取消</button>
                <button type="button" class="btn btn-lg btn-primary" onclick="saveTaskEvaluation('${groupId}', '${taskId}')">💾 保存评价</button>
            </div>
        </div>
    `;
    
    modal.classList.remove('hidden');
}

// 保存任务评价
function saveTaskEvaluation(groupId, taskId) {
    const group = groups.find(g => g.id === groupId);
    if (!group || !group.tasks) return;
    
    const task = group.tasks.find(t => t.id === taskId);
    if (!task) return;
    
    task.completionRate = parseInt(document.getElementById('completion-rate').value);
    task.evaluation = document.getElementById('task-evaluation').value;
    task.evaluationComment = document.getElementById('evaluation-comment').value;
    
    // 如果完成度100%，自动标记为完成
    if (task.completionRate === 100) {
        task.status = 'completed';
        task.completedAt = new Date().toISOString();
    }
    
    saveData('groups', groups);
    closeModal();
    renderGroups();
    viewGroupDetail(groupId);
}

// 编辑小组任务
function editGroupTask(groupId, taskId) {
    const group = groups.find(g => g.id === groupId);
    if (!group || !group.tasks) return;
    
    const task = group.tasks.find(t => t.id === taskId);
    if (!task) return;
    
    const modal = document.getElementById('modal');
    const title = document.getElementById('modal-title');
    const form = document.getElementById('modal-form');
    
    title.textContent = '✏️ 编辑任务';
    form.innerHTML = `
        <input type="hidden" name="taskId" value="${taskId}">
        <div class="form-group-lg">
            <label class="form-label-lg">📋 任务名称</label>
            <input type="text" id="edit-task-title" class="form-input-lg" value="${task.title}" required>
        </div>
        <div class="form-group-lg">
            <label class="form-label-lg">📝 任务描述</label>
            <textarea id="edit-task-description" class="form-textarea-lg" rows="3">${task.description || ''}</textarea>
        </div>
        <div class="form-row">
            <div class="form-group-lg form-col-6">
                <label class="form-label-lg">👤 分配给</label>
                <select id="edit-task-assignee" class="form-select-lg">
                    <option value="">选择成员</option>
                    ${(group.members || []).map(m => `<option value="${m}" ${task.assignee === m ? 'selected' : ''}>${m}</option>`).join('')}
                </select>
            </div>
            <div class="form-group-lg form-col-6">
                <label class="form-label-lg">⏰ 截止时间</label>
                <input type="datetime-local" id="edit-task-deadline" class="form-input-lg" value="${task.deadline}" required>
            </div>
        </div>
        <div class="form-group-lg">
            <label class="form-label-lg">📊 状态</label>
            <select id="edit-task-status" class="form-select-lg">
                <option value="pending" ${task.status === 'pending' ? 'selected' : ''}>⏳ 待办</option>
                <option value="in-progress" ${task.status === 'in-progress' ? 'selected' : ''}>🔄 进行中</option>
                <option value="completed" ${task.status === 'completed' ? 'selected' : ''}>✅ 已完成</option>
            </select>
        </div>
        <div class="form-actions-lg">
            <button type="button" class="btn btn-lg btn-secondary" onclick="closeModal()">取消</button>
            <button type="button" class="btn btn-lg btn-primary" onclick="updateGroupTask('${groupId}', '${taskId}')">💾 保存修改</button>
        </div>
    `;
    
    modal.classList.remove('hidden');
}

// 更新小组任务
function updateGroupTask(groupId, taskId) {
    const group = groups.find(g => g.id === groupId);
    if (!group || !group.tasks) return;
    
    const task = group.tasks.find(t => t.id === taskId);
    if (!task) return;
    
    task.title = document.getElementById('edit-task-title').value.trim();
    task.description = document.getElementById('edit-task-description').value.trim();
    task.assignee = document.getElementById('edit-task-assignee').value;
    task.deadline = document.getElementById('edit-task-deadline').value;
    task.status = document.getElementById('edit-task-status').value;
    
    if (task.status === 'completed' && !task.completedAt) {
        task.completedAt = new Date().toISOString();
        task.completionRate = 100;
    }
    
    saveData('groups', groups);
    closeModal();
    renderGroups();
    viewGroupDetail(groupId);
}

// 删除小组任务
function deleteGroupTask(groupId, taskId) {
    if (!confirm('确定要删除这个任务吗？')) return;
    
    const group = groups.find(g => g.id === groupId);
    if (!group || !group.tasks) return;
    
    group.tasks = group.tasks.filter(t => t.id !== taskId);
    
    saveData('groups', groups);
    renderGroups();
    viewGroupDetail(groupId);
}

// 添加小组
function addGroup(groupData) {
    const newGroup = {
        id: generateId(),
        ...groupData,
        members: groupData.members ? groupData.members.split(',').map(m => m.trim()).filter(m => m) : [],
        tasks: [],
        memberProfiles: {},
        createdAt: new Date().toISOString()
    };
    groups.push(newGroup);
    saveData('groups', groups);
    renderGroups();
    closeModal();
}

// 编辑小组
function editGroup(id) {
    const group = groups.find(g => g.id === id);
    if (!group) return;
    
    openModal('编辑小组', {
        id: group.id,
        name: group.name,
        description: group.description || '',
        members: (group.members || []).join(', ')
    });
}

// 删除小组
function deleteGroup(id) {
    if (!confirm('确定要删除这个小组吗？小组内的所有任务和数据都将被删除。')) return;
    
    groups = groups.filter(g => g.id !== id);
    saveData('groups', groups);
    renderGroups();
}

// 打开小组模态框
function openGroupModal() {
    const modal = document.getElementById('modal');
    const title = document.getElementById('modal-title');
    const form = document.getElementById('modal-form');
    
    title.textContent = '👥 创建小组';
    form.innerHTML = `
        <div class="form-group-lg">
            <label class="form-label-lg">🏷️ 小组名称</label>
            <input type="text" id="group-name" class="form-input-lg" placeholder="请输入小组名称" required>
        </div>
        <div class="form-group-lg">
            <label class="form-label-lg">📝 小组描述</label>
            <textarea id="group-description" class="form-textarea-lg" rows="3" placeholder="请输入小组描述"></textarea>
        </div>
        <div class="form-group-lg">
            <label class="form-label-lg">👥 成员（用逗号分隔）</label>
            <input type="text" id="group-members" class="form-input-lg" placeholder="例如：张三, 李四, 王五">
        </div>
        <div class="form-actions-lg">
            <button type="button" class="btn btn-lg btn-secondary" onclick="closeModal()">取消</button>
            <button type="button" class="btn btn-lg btn-primary" onclick="saveNewGroup()">💾 创建小组</button>
        </div>
    `;
    
    modal.classList.remove('hidden');
}

// 保存新小组
function saveNewGroup() {
    const name = document.getElementById('group-name').value.trim();
    const description = document.getElementById('group-description').value.trim();
    const members = document.getElementById('group-members').value.trim();
    
    if (!name) {
        alert('请输入小组名称');
        return;
    }
    
    addGroup({
        name,
        description,
        members
    });
}

// 初始化社交协作事件
function initSocialEvents() {
    const addGroupBtn = document.getElementById('add-group-btn');
    if (addGroupBtn) {
        addGroupBtn.addEventListener('click', openGroupModal);
    }
    
    // 空状态按钮
    document.addEventListener('click', (e) => {
        if (e.target && e.target.id === 'add-group-btn-empty') {
            openGroupModal();
        }
    });
}
