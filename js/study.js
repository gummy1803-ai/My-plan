// 学习管理模块
let homework = [];
let review = [];

// 初始化学习管理
function initStudy() {
    homework = getData('homework');
    review = getData('review');
    renderHomework();
    renderReview();
}

// 渲染作业列表
function renderHomework() {
    const homeworkList = document.getElementById('homework-list');
    
    if (homework.length === 0) {
        homeworkList.innerHTML = '<div class="text-center py-8">暂无作业</div>';
        return;
    }
    
    homeworkList.innerHTML = '';
    homework.forEach(item => {
        const card = document.createElement('div');
        card.className = 'bg-white dark:bg-gray-800 p-4 rounded-lg shadow';
        card.innerHTML = `
            <div class="flex justify-between items-start">
                <h3 class="text-lg font-bold">${item.title}</h3>
                <span class="px-2 py-1 rounded-full text-xs ${item.status === 'completed' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'}">
                    ${item.status === 'completed' ? '已完成' : '未完成'}
                </span>
            </div>
            <p class="text-gray-600 dark:text-gray-400 mt-2">科目: ${item.subject}</p>
            <p class="text-gray-600 dark:text-gray-400">截止: ${formatDate(item.deadline)}</p>
            <div class="mt-4 flex gap-2">
                <button class="btn btn-primary" onclick="editHomework('${item.id}')">编辑</button>
                <button class="btn ${item.status === 'completed' ? 'btn-primary' : 'btn-success'}" onclick="toggleHomeworkStatus('${item.id}')">
                    ${item.status === 'completed' ? '标记未完成' : '标记完成'}
                </button>
                <button class="btn btn-danger" onclick="deleteHomework('${item.id}')">删除</button>
            </div>
        `;
        homeworkList.appendChild(card);
    });
}

// 渲染复习计划
function renderReview() {
    const reviewList = document.getElementById('review-list');
    
    if (review.length === 0) {
        reviewList.innerHTML = '<div class="text-center py-8">暂无复习计划</div>';
        return;
    }
    
    reviewList.innerHTML = '';
    review.forEach(item => {
        const card = document.createElement('div');
        card.className = 'bg-white dark:bg-gray-800 p-4 rounded-lg shadow';
        card.innerHTML = `
            <h3 class="text-lg font-bold">${item.subject}</h3>
            <p class="text-gray-600 dark:text-gray-400 mt-2">日期: ${formatDate(item.date)}</p>
            <div class="mt-2">
                <label>复习进度: ${item.progress}%</label>
                <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-1">
                    <div class="bg-blue-500 h-2 rounded-full" style="width: ${item.progress}%"></div>
                </div>
            </div>
            <div class="mt-4 flex gap-2">
                <button class="btn btn-primary" onclick="editReview('${item.id}')">编辑</button>
                <button class="btn btn-danger" onclick="deleteReview('${item.id}')">删除</button>
            </div>
        `;
        reviewList.appendChild(card);
    });
}

// 添加作业
function addHomework(homeworkData) {
    const newHomework = {
        id: generateId(),
        ...homeworkData,
        status: 'pending',
        createdAt: new Date().toISOString()
    };
    homework.push(newHomework);
    saveData('homework', homework);
    renderHomework();
    refreshCalendar();
    closeModal();
}

// 编辑作业
function editHomework(id) {
    const item = homework.find(h => h.id === id);
    if (!item) return;
    
    openModal('编辑作业', {
        id: item.id,
        title: item.title,
        subject: item.subject,
        deadline: item.deadline,
        status: item.status
    });
}

// 删除作业
function deleteHomework(id) {
    if (confirm('确定要删除这个作业吗？')) {
        homework = homework.filter(h => h.id !== id);
        saveData('homework', homework);
        renderHomework();
        refreshCalendar();
    }
}

// 切换作业状态
function toggleHomeworkStatus(id) {
    const item = homework.find(h => h.id === id);
    if (item) {
        item.status = item.status === 'completed' ? 'pending' : 'completed';
        saveData('homework', homework);
        renderHomework();
    }
}

// 添加复习计划
function addReview(reviewData) {
    const newReview = {
        id: generateId(),
        ...reviewData,
        progress: 0,
        createdAt: new Date().toISOString()
    };
    review.push(newReview);
    saveData('review', review);
    renderReview();
    refreshCalendar();
    closeModal();
}

// 编辑复习计划
function editReview(id) {
    const item = review.find(r => r.id === id);
    if (!item) return;
    
    openModal('编辑复习计划', {
        id: item.id,
        subject: item.subject,
        date: item.date,
        progress: item.progress
    });
}

// 删除复习计划
function deleteReview(id) {
    if (confirm('确定要删除这个复习计划吗？')) {
        review = review.filter(r => r.id !== id);
        saveData('review', review);
        renderReview();
        refreshCalendar();
    }
}

// 打开作业模态框
function openHomeworkModal() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const deadline = `${year}-${month}-${day}T${hours}:${minutes}`;
    
    openModal('添加作业', {
        title: '',
        subject: '',
        deadline: deadline,
        status: 'pending'
    });
}

// 打开复习计划模态框
function openReviewModal() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const date = `${year}-${month}-${day}`;
    
    openModal('添加复习计划', {
        subject: '',
        date: date,
        progress: 0
    });
}

// 初始化学习管理事件
function initStudyEvents() {
    const addHomeworkBtn = document.getElementById('add-homework-btn');
    const addReviewBtn = document.getElementById('add-review-btn');
    
    if (addHomeworkBtn) {
        addHomeworkBtn.addEventListener('click', openHomeworkModal);
    }
    if (addReviewBtn) {
        addReviewBtn.addEventListener('click', openReviewModal);
    }
}