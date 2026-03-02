// 存储数据到localStorage
function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

// 从localStorage读取数据
function getData(key) {
    return JSON.parse(localStorage.getItem(key) || '[]');
}

// 生成唯一ID
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// 格式化日期
function formatDate(date) {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}`;
}

// 格式化日期时间（简短格式）
function formatDateTime(date) {
    const d = new Date(date);
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${month}-${day} ${hours}:${minutes}`;
}

// 检查是否逾期
function isOverdue(deadline) {
    const now = new Date();
    const deadlineDate = new Date(deadline);
    now.setHours(0, 0, 0, 0);
    deadlineDate.setHours(0, 0, 0, 0);
    return deadlineDate < now;
}

// 计算任务完成率
function calculateCompletionRate(tasks) {
    if (tasks.length === 0) return 0;
    const completed = tasks.filter(task => task.status === 'completed').length;
    return Math.round((completed / tasks.length) * 100);
}

// 导出数据为JSON
function exportData() {
    const data = {
        tasks: getData('tasks'),
        homework: getData('homework'),
        review: getData('review'),
        checkins: getData('checkins'),
        expenses: getData('expenses'),
        groups: getData('groups'),
        theme: document.body.classList.contains('dark') ? 'dark' : 'light'
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    a.download = `plan-data-${dateStr}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

// 导入数据
function importData(json) {
    try {
        const data = JSON.parse(json);
        if (data.tasks) saveData('tasks', data.tasks);
        if (data.homework) saveData('homework', data.homework);
        if (data.review) saveData('review', data.review);
        if (data.checkins) saveData('checkins', data.checkins);
        if (data.expenses) saveData('expenses', data.expenses);
        if (data.groups) saveData('groups', data.groups);
        if (data.theme) {
            document.body.className = data.theme;
        }
        return true;
    } catch (error) {
        console.error('导入数据失败:', error);
        return false;
    }
}

// 初始化本地存储
function initStorage() {
    const defaultData = {
        tasks: [],
        homework: [],
        review: [],
        checkins: [],
        expenses: [],
        groups: []
    };
    
    Object.keys(defaultData).forEach(key => {
        if (!localStorage.getItem(key)) {
            saveData(key, defaultData[key]);
        }
    });
}

// 切换主题
function toggleTheme() {
    const body = document.body;
    body.classList.toggle('dark');
    body.classList.toggle('light');
    saveData('theme', body.classList.contains('dark') ? 'dark' : 'light');
}

// 加载主题
function loadTheme() {
    let theme = 'light';
    try {
        const storedTheme = localStorage.getItem('theme');
        if (storedTheme) {
            // 尝试解析JSON，如果是直接存储的字符串则使用原值
            try {
                const parsed = JSON.parse(storedTheme);
                theme = Array.isArray(parsed) ? parsed[0] : parsed;
            } catch (e) {
                theme = storedTheme;
            }
        }
    } catch (error) {
        console.error('加载主题失败:', error);
    }
    // 确保body有light或dark类，同时保留其他可能的类
    const body = document.body;
    body.classList.remove('light', 'dark');
    body.classList.add(theme);
}

// 发送通知
function sendNotification(title, options) {
    if ('Notification' in window) {
        if (Notification.permission === 'granted') {
            new Notification(title, options);
        } else if (Notification.permission !== 'denied') {
            Notification.requestPermission().then(permission => {
                if (permission === 'granted') {
                    new Notification(title, options);
                }
            });
        }
    }
}

// 语音识别
function startVoiceRecognition(callback) {
    if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        recognition.lang = 'zh-CN';
        recognition.interimResults = false;
        
        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            callback(transcript);
        };
        
        recognition.onerror = (event) => {
            console.error('语音识别错误:', event.error);
            callback('');
        };
        
        recognition.start();
        return recognition;
    } else {
        console.error('浏览器不支持语音识别');
        return null;
    }
}