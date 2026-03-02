// 智能助手模块

// 初始化智能助手
function initAI() {
    initTaskAnalysis();
    initVoiceInput();
    initGenerateSuggestionsButton();
    generateAISuggestions();
}

// 初始化任务分析功能
function initTaskAnalysis() {
    const analyzeBtn = document.getElementById('analyze-btn');
    const clearBtn = document.getElementById('clear-btn');
    const taskInput = document.getElementById('task-input');
    const analysisResult = document.getElementById('analysis-result');
    
    if (analyzeBtn) {
        analyzeBtn.addEventListener('click', () => {
            const input = taskInput.value.trim();
            if (!input) {
                showAnalysisMessage('请输入任务描述', 'warning');
                return;
            }
            
            analyzeTask(input);
        });
    }
    
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            taskInput.value = '';
            analysisResult.classList.add('hidden');
        });
    }
}

// 分析任务
function analyzeTask(input) {
    const analysisResult = document.getElementById('analysis-result');
    
    // 显示加载状态
    analysisResult.innerHTML = `
        <div class="p-6 bg-blue-50 dark:bg-blue-900/20 rounded-xl border-2 border-blue-200 dark:border-blue-800">
            <div class="flex items-center justify-center">
                <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mr-3"></div>
                <span class="text-lg font-semibold text-blue-600 dark:text-blue-400">AI正在分析中...</span>
            </div>
        </div>
    `;
    analysisResult.classList.remove('hidden');
    
    // 模拟AI分析延迟
    setTimeout(() => {
        const analysis = performTaskAnalysis(input);
        displayAnalysisResult(analysis);
    }, 1500);
}

// 执行任务分析
function performTaskAnalysis(input) {
    const analysis = {
        originalText: input,
        tasks: [],
        suggestions: []
    };
    
    // 提取日期信息
    const datePatterns = [
        { pattern: /(今天|今日)/, days: 0 },
        { pattern: /(明天|明日)/, days: 1 },
        { pattern: /(后天)/, days: 2 },
        { pattern: /(\d+)天后/, days: null },
        { pattern: /(下周[一二三四五六日])/, days: null },
        { pattern: /(\d{1,2})月(\d{1,2})日?/, days: null }
    ];
    
    // 提取时间信息
    const timePatterns = [
        { pattern: /(上午|早上)(\d{1,2})点?/, hour: null },
        { pattern: /(下午|晚上)(\d{1,2})点?/, hour: null },
        { pattern: /(\d{1,2}):(\d{2})/, hour: null },
        { pattern: /(\d{1,2})点/, hour: null }
    ];
    
    // 提取任务类型关键词
    const taskTypes = {
        '考试': { category: '学习', priority: 'high' },
        '测验': { category: '学习', priority: 'high' },
        '作业': { category: '学习', priority: 'medium' },
        '复习': { category: '学习', priority: 'medium' },
        '预习': { category: '学习', priority: 'low' },
        '论文': { category: '学习', priority: 'high' },
        '报告': { category: '学习', priority: 'high' },
        '项目': { category: '学习', priority: 'high' },
        '会议': { category: '社团', priority: 'medium' },
        '活动': { category: '社团', priority: 'medium' },
        '运动': { category: '生活', priority: 'low' },
        '购物': { category: '生活', priority: 'low' },
        '打扫': { category: '生活', priority: 'low' },
        '约会': { category: '社交', priority: 'medium' }
    };
    
    // 分析任务
    let taskDate = new Date();
    let taskTime = '09:00';
    let taskPriority = 'medium';
    let taskCategory = '学习';
    
    // 检测日期
    for (const dp of datePatterns) {
        const match = input.match(dp.pattern);
        if (match) {
            if (dp.days !== null) {
                taskDate.setDate(taskDate.getDate() + dp.days);
            } else if (match[1] && match[1].includes('周')) {
                // 处理"下周X"
                const weekDays = {'一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '日': 0};
                const targetDay = weekDays[match[1].slice(-1)];
                const currentDay = taskDate.getDay();
                const daysUntilTarget = (targetDay - currentDay + 7) % 7 || 7;
                taskDate.setDate(taskDate.getDate() + daysUntilTarget + 7);
            } else if (match[1] && match[2]) {
                // 处理"X月X日"
                taskDate.setMonth(parseInt(match[1]) - 1);
                taskDate.setDate(parseInt(match[2]));
            } else if (match[1]) {
                // 处理"X天后"
                taskDate.setDate(taskDate.getDate() + parseInt(match[1]));
            }
            break;
        }
    }
    
    // 检测时间
    for (const tp of timePatterns) {
        const match = input.match(tp.pattern);
        if (match) {
            if (match[0].includes('下午') || match[0].includes('晚上')) {
                let hour = parseInt(match[2]) || 14;
                if (hour < 12) hour += 12;
                taskTime = `${hour.toString().padStart(2, '0')}:00`;
            } else if (match[0].includes('上午') || match[0].includes('早上')) {
                let hour = parseInt(match[2]) || 9;
                taskTime = `${hour.toString().padStart(2, '0')}:00`;
            } else if (match[1] && match[2] && match[0].includes(':')) {
                taskTime = `${match[1].padStart(2, '0')}:${match[2]}`;
            } else if (match[1]) {
                taskTime = `${match[1].padStart(2, '0')}:00`;
            }
            break;
        }
    }
    
    // 检测任务类型
    for (const [keyword, config] of Object.entries(taskTypes)) {
        if (input.includes(keyword)) {
            taskCategory = config.category;
            taskPriority = config.priority;
            break;
        }
    }
    
    // 检测紧急程度关键词
    if (input.includes('紧急') || input.includes('重要') || input.includes('必须')) {
        taskPriority = 'high';
    } else if (input.includes('顺便') || input.includes('有空')) {
        taskPriority = 'low';
    }
    
    // 生成截止日期
    const deadline = `${taskDate.toISOString().split('T')[0]}T${taskTime}`;
    
    // 创建主任务
    const mainTask = {
        title: extractTaskTitle(input),
        description: input,
        deadline: deadline,
        priority: taskPriority,
        category: taskCategory
    };
    
    analysis.tasks.push(mainTask);
    
    // 检测是否需要生成子任务
    if (input.includes('复习') && (input.includes('天') || input.includes('小时'))) {
        // 生成复习计划子任务
        const reviewDays = extractNumber(input, /(\d+)天/) || 3;
        for (let i = 1; i <= reviewDays; i++) {
            const reviewDate = new Date(taskDate);
            reviewDate.setDate(reviewDate.getDate() - reviewDays + i - 1);
            analysis.tasks.push({
                title: `复习准备 - 第${i}天`,
                description: `为"${mainTask.title}"做准备`,
                deadline: `${reviewDate.toISOString().split('T')[0]}T19:00`,
                priority: 'medium',
                category: '学习'
            });
        }
        analysis.suggestions.push(`已为你生成${reviewDays}天的复习计划`);
    }
    
    if (input.includes('准备') || input.includes('需要')) {
        analysis.suggestions.push('建议提前1-2天开始准备');
    }
    
    if (taskPriority === 'high') {
        analysis.suggestions.push('这是一个高优先级任务，建议优先完成');
    }
    
    return analysis;
}

// 提取任务标题
function extractTaskTitle(input) {
    // 尝试提取核心任务描述
    const patterns = [
        /(.+?)(?:需要|要|得|必须)/,
        /(.+?)(?:在|于)/,
        /(.+?)(?:\d+月\d+日?)/,
        /(.+?)(?:明天|后天|今天)/,
        /^(.+?)(?:，|,)/
    ];
    
    for (const pattern of patterns) {
        const match = input.match(pattern);
        if (match && match[1].length > 2 && match[1].length < 30) {
            return match[1].trim();
        }
    }
    
    // 如果没有匹配到，返回前30个字符
    return input.length > 30 ? input.substring(0, 30) + '...' : input;
}

// 提取数字
function extractNumber(input, pattern) {
    const match = input.match(pattern);
    return match ? parseInt(match[1]) : null;
}

// 显示分析结果
function displayAnalysisResult(analysis) {
    const analysisResult = document.getElementById('analysis-result');
    
    let tasksHTML = analysis.tasks.map((task, index) => `
        <div class="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg mb-2">
            <div class="flex-1">
                <div class="font-semibold text-gray-800 dark:text-gray-200">${task.title}</div>
                <div class="text-sm text-gray-500 dark:text-gray-400">
                    📅 ${formatDate(task.deadline)} | 
                    <span class="priority-badge ${task.priority}">${getPriorityText(task.priority)}</span> | 
                    <span class="text-blue-600 dark:text-blue-400">${task.category}</span>
                </div>
            </div>
            <button class="btn btn-success btn-sm ml-3" onclick="addAnalyzedTask(${index})">
                添加
            </button>
        </div>
    `).join('');
    
    let suggestionsHTML = analysis.suggestions.length > 0 ? `
        <div class="mt-4 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
            <h4 class="font-semibold text-yellow-800 dark:text-yellow-400 mb-2">💡 AI建议</h4>
            <ul class="space-y-1">
                ${analysis.suggestions.map(s => `<li class="text-yellow-700 dark:text-yellow-300">• ${s}</li>`).join('')}
            </ul>
        </div>
    ` : '';
    
    analysisResult.innerHTML = `
        <div class="p-6 bg-green-50 dark:bg-green-900/20 rounded-xl border-2 border-green-200 dark:border-green-800">
            <h3 class="text-xl font-bold text-green-800 dark:text-green-400 mb-4">✅ 分析完成</h3>
            <p class="text-gray-600 dark:text-gray-400 mb-4">AI识别到 ${analysis.tasks.length} 个任务，点击"添加"按钮添加到任务表：</p>
            
            <div class="space-y-2 mb-4">
                ${tasksHTML}
            </div>
            
            <div class="flex gap-3">
                <button class="btn btn-primary" onclick="addAllAnalyzedTasks()">
                    添加所有任务
                </button>
                <button class="btn btn-outline" onclick="document.getElementById('analysis-result').classList.add('hidden')">
                    取消
                </button>
            </div>
            
            ${suggestionsHTML}
        </div>
    `;
    
    // 保存分析结果供后续使用
    window.currentAnalysis = analysis;
}

// 显示分析消息
function showAnalysisMessage(message, type = 'info') {
    const analysisResult = document.getElementById('analysis-result');
    const colors = {
        info: 'blue',
        success: 'green',
        warning: 'yellow',
        error: 'red'
    };
    const color = colors[type] || 'blue';
    
    analysisResult.innerHTML = `
        <div class="p-4 bg-${color}-50 dark:bg-${color}-900/20 rounded-xl border-2 border-${color}-200 dark:border-${color}-800">
            <p class="text-${color}-700 dark:text-${color}-300 font-semibold">${message}</p>
        </div>
    `;
    analysisResult.classList.remove('hidden');
}

// 获取优先级文本
function getPriorityText(priority) {
    const texts = {
        high: '高优先级',
        medium: '中优先级',
        low: '低优先级'
    };
    return texts[priority] || '中优先级';
}

// 添加单个分析后的任务
function addAnalyzedTask(index) {
    if (!window.currentAnalysis || !window.currentAnalysis.tasks[index]) return;
    
    const task = window.currentAnalysis.tasks[index];
    addTask(task);
    
    // 更新UI显示已添加
    showAnalysisMessage(`任务"${task.title}"已添加到任务表！`, 'success');
}

// 添加所有分析后的任务
function addAllAnalyzedTasks() {
    if (!window.currentAnalysis || !window.currentAnalysis.tasks.length) return;
    
    window.currentAnalysis.tasks.forEach(task => {
        addTask(task);
    });
    
    showAnalysisMessage(`成功添加 ${window.currentAnalysis.tasks.length} 个任务到任务表！`, 'success');
}

// 生成AI建议
function generateAISuggestions() {
    const suggestionsEl = document.getElementById('ai-suggestions');
    if (!suggestionsEl) return;
    
    // 获取真实数据
    const tasks = getData('tasks');
    const homework = getData('homework');
    const review = getData('review');
    
    const suggestions = [];
    
    // 基于真实数据生成建议
    if (tasks.length === 0 && homework.length === 0 && review.length === 0) {
        suggestions.push('你还没有添加任何任务，建议先添加一些学习任务');
        suggestions.push('使用上方的"智能任务分析"功能可以快速创建任务');
    } else {
        // 检查即将到期的任务
        const upcomingTasks = tasks.filter(task => {
            if (task.status === 'completed') return false;
            const deadline = new Date(task.deadline);
            const now = new Date();
            const diffHours = (deadline - now) / (1000 * 60 * 60);
            return diffHours > 0 && diffHours < 48;
        });
        
        if (upcomingTasks.length > 0) {
            suggestions.push(`你有 ${upcomingTasks.length} 个任务将在48小时内到期，建议优先处理`);
        }
        
        // 检查逾期任务
        const overdueTasks = tasks.filter(task => {
            if (task.status === 'completed') return false;
            return isOverdue(task.deadline);
        });
        
        if (overdueTasks.length > 0) {
            suggestions.push(`你有 ${overdueTasks.length} 个逾期任务，请尽快完成`);
        }
        
        // 计算完成率
        const completedTasks = tasks.filter(task => task.status === 'completed').length;
        const completionRate = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;
        
        if (completionRate >= 80) {
            suggestions.push(`太棒了！你的任务完成率达到 ${completionRate}%，继续保持！`);
        } else if (completionRate >= 50) {
            suggestions.push(`你的任务完成率为 ${completionRate}%，还有提升空间`);
        } else if (tasks.length > 0) {
            suggestions.push(`你的任务完成率为 ${completionRate}%，建议制定更合理的计划`);
        }
        
        // 检查高优先级任务
        const highPriorityTasks = tasks.filter(task => task.priority === 'high' && task.status !== 'completed');
        if (highPriorityTasks.length > 0) {
            suggestions.push(`你有 ${highPriorityTasks.length} 个高优先级任务待完成`);
        }
        
        // 通用建议
        if (suggestions.length < 3) {
            suggestions.push('建议每天花10分钟规划明天的任务');
            suggestions.push('将大任务拆分成小任务，更容易完成');
        }
    }
    
    suggestionsEl.innerHTML = `
        <ul class="space-y-3">
            ${suggestions.map(suggestion => `
                <li class="flex items-start p-3 bg-white dark:bg-gray-600 rounded-lg shadow-sm">
                    <span class="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-purple-600 text-white flex items-center justify-center mr-3 flex-shrink-0 text-sm font-bold">AI</span>
                    <span class="text-gray-700 dark:text-gray-200">${suggestion}</span>
                </li>
            `).join('')}
        </ul>
    `;
}

// 初始化语音输入
function initVoiceInput() {
    const voiceBtn = document.getElementById('voice-input-btn');
    const voiceResult = document.getElementById('voice-result');
    
    if (!voiceBtn) return;
    
    voiceBtn.addEventListener('click', () => {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            voiceResult.innerHTML = `
                <div class="p-4 bg-red-100 dark:bg-red-900 rounded-lg">
                    <h4 class="font-semibold mb-2 text-red-800 dark:text-red-200">浏览器不支持语音识别</h4>
                    <p class="text-red-600 dark:text-red-300">请使用Chrome、Edge或Safari浏览器</p>
                </div>
            `;
            return;
        }
        
        voiceBtn.innerHTML = `
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="animate-pulse">
                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
                <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
                <line x1="12" y1="19" x2="12" y2="23"></line>
                <line x1="8" y1="23" x2="16" y2="23"></line>
            </svg>
            正在听...
        `;
        voiceBtn.disabled = true;
        
        const recognition = startVoiceRecognition((transcript) => {
            voiceBtn.innerHTML = `
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
                    <line x1="12" y1="19" x2="12" y2="23"></line>
                    <line x1="8" y1="23" x2="16" y2="23"></line>
                </svg>
                开始语音输入
            `;
            voiceBtn.disabled = false;
            
            if (transcript) {
                voiceResult.innerHTML = `
                    <div class="p-4 bg-white dark:bg-gray-600 rounded-lg">
                        <h4 class="font-semibold mb-2 text-gray-800 dark:text-gray-200">🎤 语音识别结果</h4>
                        <p class="text-gray-600 dark:text-gray-300 mb-3">"${transcript}"</p>
                        <div class="flex gap-2">
                            <button class="btn btn-primary btn-sm" onclick="addTaskFromVoice('${transcript.replace(/'/g, "\\'")}')">直接添加</button>
                            <button class="btn btn-outline btn-sm" onclick="analyzeVoiceInput('${transcript.replace(/'/g, "\\'")}')">智能分析</button>
                        </div>
                    </div>
                `;
            } else {
                voiceResult.innerHTML = `
                    <div class="p-4 bg-red-100 dark:bg-red-900 rounded-lg">
                        <h4 class="font-semibold mb-2 text-red-800 dark:text-red-200">语音识别失败</h4>
                        <p class="text-red-600 dark:text-red-300">未能识别到语音，请重试</p>
                    </div>
                `;
            }
        });
        
        setTimeout(() => {
            if (recognition) {
                recognition.stop();
                voiceBtn.innerHTML = `
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
                        <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
                        <line x1="12" y1="19" x2="12" y2="23"></line>
                        <line x1="8" y1="23" x2="16" y2="23"></line>
                    </svg>
                    开始语音输入
                `;
                voiceBtn.disabled = false;
            }
        }, 10000);
    });
}

// 分析语音输入
function analyzeVoiceInput(transcript) {
    const taskInput = document.getElementById('task-input');
    taskInput.value = transcript;
    analyzeTask(transcript);
}

// 从语音输入添加任务
function addTaskFromVoice(transcript) {
    const task = {
        title: transcript,
        description: '',
        deadline: new Date().toISOString().split('T')[0] + 'T23:59',
        priority: 'medium',
        category: '学习'
    };
    
    addTask(task);
    
    const voiceResult = document.getElementById('voice-result');
    voiceResult.innerHTML = `
        <div class="p-4 bg-green-100 dark:bg-green-900 rounded-lg">
            <h4 class="font-semibold mb-2 text-green-800 dark:text-green-200">✅ 添加成功</h4>
            <p class="text-green-600 dark:text-green-300">任务"${task.title}"已添加到任务表</p>
        </div>
    `;
}

// 添加任务
function addTask(taskData) {
    const tasks = getData('tasks');
    const newTask = {
        id: generateId(),
        ...taskData,
        status: 'pending',
        createdAt: new Date().toISOString()
    };
    tasks.push(newTask);
    saveData('tasks', tasks);
}

// 初始化生成建议按钮
function initGenerateSuggestionsButton() {
    const generateBtn = document.getElementById('generate-suggestions-btn');
    if (generateBtn) {
        generateBtn.addEventListener('click', () => {
            generateBtn.innerHTML = `
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="animate-spin">
                    <polyline points="23 4 23 10 17 10"></polyline>
                    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path>
                </svg>
                生成中...
            `;
            generateBtn.disabled = true;
            
            setTimeout(() => {
                generateAISuggestions();
                generateBtn.innerHTML = `
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="23 4 23 10 17 10"></polyline>
                        <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path>
                    </svg>
                    生成新建议
                `;
                generateBtn.disabled = false;
            }, 1000);
        });
    }
}
