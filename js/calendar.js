// 日历视图模块

let currentCalendarDate = new Date();

// 初始化日历
function initCalendar() {
    console.log('初始化日历');
    renderCalendar();
}

// 渲染日历
function renderCalendar() {
    const calendarEl = document.getElementById('calendar-container');
    if (!calendarEl) {
        console.error('未找到日历容器');
        return;
    }
    
    const year = currentCalendarDate.getFullYear();
    const month = currentCalendarDate.getMonth();
    
    const monthNames = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];
    const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    
    // 计算当月第一天是星期几
    const firstDay = new Date(year, month, 1).getDay();
    // 计算当月有多少天
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    // 计算上月有多少天
    const daysInPrevMonth = new Date(year, month, 0).getDate();
    
    const today = new Date();
    const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;
    
    let calendarHTML = `
        <div class="calendar-wrapper">
            <div class="calendar-header-modern">
                <button class="calendar-nav-btn-modern" onclick="changeMonth(-1)">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                        <polyline points="15 18 9 12 15 6"></polyline>
                    </svg>
                </button>
                <div class="calendar-title-modern">
                    <div class="calendar-year-modern">${year}</div>
                    <div class="calendar-month-modern">${monthNames[month]}</div>
                </div>
                <button class="calendar-nav-btn-modern" onclick="changeMonth(1)">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                        <polyline points="9 18 15 12 9 6"></polyline>
                    </svg>
                </button>
            </div>
            
            <div class="calendar-weekdays-modern">
                ${weekDays.map(day => `<div class="calendar-weekday-modern">${day}</div>`).join('')}
            </div>
            
            <div class="calendar-days-modern">
    `;
    
    // 添加上月的日期
    for (let i = firstDay - 1; i >= 0; i--) {
        const day = daysInPrevMonth - i;
        calendarHTML += `
            <div class="calendar-day-modern other-month">
                <span class="day-number-modern">${day}</span>
            </div>
        `;
    }
    
    // 添加当月的日期
    for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const isToday = isCurrentMonth && day === today.getDate();
        
        // 获取当天的事件
        const events = getEventsForDate(dateStr);
        const hasEvents = events.length > 0;
        
        calendarHTML += `
            <div class="calendar-day-modern ${isToday ? 'today' : ''} ${hasEvents ? 'has-events' : ''}" onclick="openTaskModalForDate('${dateStr}')">
                <span class="day-number-modern">${day}</span>
                ${hasEvents ? `
                    <div class="day-events-modern">
                        ${events.slice(0, 4).map((event, index) => `
                            <div class="day-event-dot ${event.type}" style="animation-delay: ${index * 0.1}s"></div>
                        `).join('')}
                        ${events.length > 4 ? `<span class="day-event-count">+${events.length - 4}</span>` : ''}
                    </div>
                ` : ''}
                ${isToday ? '<div class="today-indicator">今天</div>' : ''}
            </div>
        `;
    }
    
    // 添加下月的日期（补齐网格）
    const totalCells = firstDay + daysInMonth;
    const remainingCells = 42 - totalCells; // 6行 x 7列 = 42
    
    for (let day = 1; day <= remainingCells; day++) {
        calendarHTML += `
            <div class="calendar-day-modern other-month">
                <span class="day-number-modern">${day}</span>
            </div>
        `;
    }
    
    calendarHTML += `
            </div>
            
            <div class="calendar-legend-modern">
                <div class="legend-item-modern">
                    <div class="legend-dot-modern task"></div>
                    <span>任务</span>
                </div>
                <div class="legend-item-modern">
                    <div class="legend-dot-modern homework"></div>
                    <span>作业</span>
                </div>
                <div class="legend-item-modern">
                    <div class="legend-dot-modern exam"></div>
                    <span>考试</span>
                </div>
            </div>
        </div>
    `;
    
    calendarEl.innerHTML = calendarHTML;
    console.log('日历渲染完成');
}

// 切换月份
function changeMonth(direction) {
    currentCalendarDate.setMonth(currentCalendarDate.getMonth() + direction);
    renderCalendar();
}

// 获取事件颜色类型
function getEventColor(type) {
    const colors = {
        task: 'task',
        homework: 'homework',
        exam: 'exam'
    };
    return colors[type] || 'task';
}

// 获取指定日期的事件
function getEventsForDate(dateStr) {
    const events = [];
    
    // 添加任务
    const tasks = getData('tasks');
    tasks.forEach(task => {
        if (task.deadline && task.deadline.startsWith(dateStr)) {
            events.push({ title: task.title, type: 'task' });
        }
    });
    
    // 添加作业
    const homework = getData('homework');
    homework.forEach(item => {
        if (item.deadline && item.deadline.startsWith(dateStr)) {
            events.push({ title: item.title, type: 'homework' });
        }
    });
    
    // 添加复习计划（考试）
    const review = getData('review');
    review.forEach(item => {
        if (item.date === dateStr) {
            events.push({ title: item.subject, type: 'exam' });
        }
    });
    
    return events;
}

// 打开指定日期的任务模态框
function openTaskModalForDate(dateStr) {
    openModal('添加任务', {
        title: '',
        description: '',
        deadline: dateStr + 'T09:00',
        priority: 'medium',
        category: '学习'
    });
}

// 刷新日历
function refreshCalendar() {
    renderCalendar();
}
