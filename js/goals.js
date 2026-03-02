// 伟大目标模块
let podiumGoals = {};

// 初始化伟大目标
function initGoals() {
    podiumGoals = getData('podiumGoals') || {
        1: null,
        2: null,
        3: null
    };
    renderPodium();
}

// 渲染领奖台
function renderPodium() {
    for (let i = 1; i <= 3; i++) {
        const podiumContent = document.getElementById(`podium-${i}`);
        if (!podiumContent) continue;
        
        const goal = podiumGoals[i];
        if (goal) {
            podiumContent.innerHTML = `
                <div class="podium-goal">
                    ${goal.type === 'image' ? `
                        <div class="podium-image-container">
                            <img src="${goal.content}" alt="${goal.title}" class="podium-image" onclick="previewImage('${goal.content}')">
                        </div>
                    ` : `
                        <div class="podium-dialog">
                            <div class="dialog-bubble">${goal.content}</div>
                        </div>
                    `}
                    <div class="podium-title">${goal.title}</div>
                    <div class="podium-date">${formatDate(goal.createdAt)}</div>
                </div>
            `;
        } else {
            podiumContent.innerHTML = `
                <div class="podium-placeholder">
                    <div class="podium-icon">${i === 1 ? '🥇' : i === 2 ? '🥈' : '🥉'}</div>
                    <div class="podium-text">点击添加目标</div>
                </div>
            `;
        }
    }
}

// 编辑领奖台目标
function editPodium(position) {
    const modal = document.getElementById('modal');
    const title = document.getElementById('modal-title');
    const form = document.getElementById('modal-form');
    
    title.textContent = `编辑${position === 1 ? '第一名' : position === 2 ? '第二名' : '第三名'}目标`;
    
    const goal = podiumGoals[position];
    const existingImage = goal && goal.type === 'image' ? goal.content : '';
    const isBase64 = existingImage.startsWith('data:');
    
    form.innerHTML = `
        <input type="hidden" name="position" value="${position}">
        <div class="form-group-lg">
            <label class="form-label-lg">🏷️ 目标标题</label>
            <input type="text" id="goal-title" name="title" class="form-input-lg" value="${goal ? goal.title : ''}" placeholder="请输入目标标题" required>
        </div>
        <div class="form-group-lg">
            <label class="form-label-lg">📝 内容类型</label>
            <select id="goal-type" class="form-select-lg" onchange="toggleGoalType()">
                <option value="dialog" ${goal && goal.type === 'dialog' ? 'selected' : ''}>💬 对话</option>
                <option value="image" ${goal && goal.type === 'image' ? 'selected' : ''}>🖼️ 图片</option>
            </select>
        </div>
        <div class="form-group-lg" id="dialog-group">
            <label class="form-label-lg">💬 对话内容</label>
            <textarea id="goal-dialog" class="form-textarea-lg" rows="4" placeholder="请输入对话内容">${goal && goal.type === 'dialog' ? goal.content : ''}</textarea>
        </div>
        <div class="form-group-lg hidden" id="image-group">
            <label class="form-label-lg">🖼️ 图片</label>
            <div class="image-upload-container">
                <input type="file" id="goal-image-file" class="form-input-lg" accept="image/*" onchange="handleImageUpload(event)">
                <p class="text-sm text-gray-500 mt-2">或输入网络图片链接：</p>
                <input type="url" id="goal-image-url" class="form-input-lg" value="${isBase64 ? '' : existingImage}" placeholder="https://example.com/image.jpg">
            </div>
            <div id="image-preview" class="image-preview ${existingImage ? '' : 'hidden'}">
                <img src="${existingImage}" alt="预览" class="preview-image">
                <button type="button" class="btn btn-sm btn-danger" onclick="clearImage()">✕ 清除</button>
            </div>
        </div>
        <div class="form-actions-lg">
            <button type="button" class="btn btn-lg btn-secondary" onclick="closeModal()">取消</button>
            <button type="button" class="btn btn-lg btn-primary" onclick="savePodiumGoal()">💾 保存</button>
        </div>
    `;
    
    if (isBase64) {
        document.getElementById('goal-image-file').setAttribute('data-base64', existingImage);
    }
    
    toggleGoalType();
    modal.classList.remove('hidden');
}

// 切换目标类型
function toggleGoalType() {
    const type = document.getElementById('goal-type').value;
    const dialogGroup = document.getElementById('dialog-group');
    const imageGroup = document.getElementById('image-group');
    
    if (type === 'dialog') {
        dialogGroup.classList.remove('hidden');
        imageGroup.classList.add('hidden');
    } else {
        dialogGroup.classList.add('hidden');
        imageGroup.classList.remove('hidden');
    }
}

// 保存领奖台目标
function savePodiumGoal() {
    const position = parseInt(document.querySelector('[name="position"]').value);
    const title = document.getElementById('goal-title').value.trim();
    const type = document.getElementById('goal-type').value;
    
    if (!title) {
        alert('请输入目标标题');
        return;
    }
    
    let content = '';
    if (type === 'dialog') {
        content = document.getElementById('goal-dialog').value.trim();
        if (!content) {
            alert('请输入对话内容');
            return;
        }
    } else {
        const uploadedImage = document.getElementById('goal-image-file').getAttribute('data-base64');
        const imageUrl = document.getElementById('goal-image-url').value.trim();
        
        if (uploadedImage) {
            content = uploadedImage;
        } else if (imageUrl) {
            content = imageUrl;
        } else {
            alert('请上传图片或输入图片链接');
            return;
        }
    }
    
    podiumGoals[position] = {
        title,
        type,
        content,
        createdAt: podiumGoals[position] ? podiumGoals[position].createdAt : new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    saveData('podiumGoals', podiumGoals);
    closeModal();
    renderPodium();
}

// 处理图片上传
function handleImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const base64 = e.target.result;
        const imagePreview = document.getElementById('image-preview');
        const previewImage = imagePreview.querySelector('.preview-image');
        
        previewImage.src = base64;
        imagePreview.classList.remove('hidden');
        
        document.getElementById('goal-image-file').setAttribute('data-base64', base64);
        document.getElementById('goal-image-url').value = '';
    };
    reader.readAsDataURL(file);
}

// 清除图片
function clearImage() {
    const imagePreview = document.getElementById('image-preview');
    const imageFile = document.getElementById('goal-image-file');
    const imageUrl = document.getElementById('goal-image-url');
    
    imagePreview.classList.add('hidden');
    imagePreview.querySelector('.preview-image').src = '';
    imageFile.value = '';
    imageFile.removeAttribute('data-base64');
    imageUrl.value = '';
}

// 预览图片
function previewImage(url) {
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50';
    modal.onclick = () => modal.remove();
    
    modal.innerHTML = `
        <div class="max-w-4xl max-h-[90vh] p-4">
            <img src="${url}" alt="预览" class="max-w-full max-h-full object-contain rounded-lg">
        </div>
    `;
    
    document.body.appendChild(modal);
}

// 初始化事件
function initGoalsEvents() {
    // 事件在HTML中直接绑定
}
