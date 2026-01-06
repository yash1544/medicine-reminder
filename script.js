class MedicineReminder {
    constructor() {
        this.reminders = JSON.parse(localStorage.getItem('medReminders')) || [];
        this.history = JSON.parse(localStorage.getItem('medHistory')) || [];
        this.notifications = JSON.parse(localStorage.getItem('medNotifications')) || [];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.updateDate();
        this.loadReminders();
        this.updateStats();
        this.checkReminders();
        this.setupNotificationSound();
        
        // Check for reminders every minute
        setInterval(() => this.checkReminders(), 60000);
    }

    setupEventListeners() {
        // Form toggle
        document.getElementById('addReminderBtn').addEventListener('click', () => this.showForm());
        document.getElementById('closeFormBtn').addEventListener('click', () => this.hideForm());
        
        // History toggle
        document.getElementById('historyBtn').addEventListener('click', () => this.showHistory());
        document.getElementById('closeHistoryBtn').addEventListener('click', () => this.hideHistory());
        
        // Form submission
        document.getElementById('reminderForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addReminder();
        });
        
        // Notifications
        document.getElementById('notificationBell').addEventListener('click', () => this.toggleNotifications());
        document.getElementById('clearNotifications').addEventListener('click', () => this.clearNotifications());
        
        // Refill alert
        document.getElementById('refillBtn').addEventListener('click', () => this.addRefillAlert());
    }

    setupNotificationSound() {
        this.notificationSound = document.getElementById('notificationSound');
    }

    updateDate() {
        const now = new Date();
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        document.getElementById('currentDate').textContent = now.toLocaleDateString('en-US', options);
    }

    showForm() {
        document.getElementById('addReminderForm').style.display = 'block';
        document.getElementById('todaySchedule').style.display = 'none';
        document.getElementById('historyLog').style.display = 'none';
    }

    hideForm() {
        document.getElementById('addReminderForm').style.display = 'none';
        document.getElementById('todaySchedule').style.display = 'block';
    }

    showHistory() {
        document.getElementById('historyLog').style.display = 'block';
        document.getElementById('todaySchedule').style.display = 'none';
        document.getElementById('addReminderForm').style.display = 'none';
        this.loadHistory();
    }

    hideHistory() {
        document.getElementById('historyLog').style.display = 'none';
        document.getElementById('todaySchedule').style.display = 'block';
    }

    addReminder() {
        const medicineName = document.getElementById('medicineName').value;
        const dosage = document.getElementById('dosage').value;
        const time = document.getElementById('time').value;
        const frequency = document.getElementById('frequency').value;
        const notes = document.getElementById('notes').value;

        const reminder = {
            id: Date.now().toString(),
            medicineName,
            dosage,
            time,
            frequency,
            notes,
            createdAt: new Date().toISOString(),
            status: 'pending',
            takenTimes: []
        };

        this.reminders.push(reminder);
        this.saveReminders();
        this.loadReminders();
        this.updateStats();
        this.hideForm();
        document.getElementById('reminderForm').reset();
        
        this.addNotification('Reminder added', `Added ${medicineName} reminder for ${time}`);
    }

    loadReminders() {
        const todaySchedule = document.getElementById('todaySchedule');
        const upcomingReminders = document.getElementById('upcomingReminders');
        
        todaySchedule.innerHTML = '';
        upcomingReminders.innerHTML = '';
        
        const now = new Date();
        const today = now.toDateString();
        
        // Sort reminders by time
        this.reminders.sort((a, b) => {
            const timeA = this.parseTime(a.time);
            const timeB = this.parseTime(b.time);
            return timeA - timeB;
        });

        // Today's schedule
        this.reminders.forEach(reminder => {
            const reminderTime = this.parseTime(reminder.time);
            const scheduleItem = this.createScheduleItem(reminder, reminderTime);
            todaySchedule.appendChild(scheduleItem);
        });

        // Upcoming reminders (next 3)
        const upcoming = this.reminders.slice(0, 3);
        upcoming.forEach(reminder => {
            const reminderItem = this.createReminderItem(reminder);
            upcomingReminders.appendChild(reminderItem);
        });
    }

    createScheduleItem(reminder, reminderTime) {
        const item = document.createElement('div');
        item.className = `schedule-item ${reminder.status}`;
        
        const now = new Date();
        const currentTime = now.getHours() * 60 + now.getMinutes();
        
        // Determine if reminder is upcoming, current, or past
        let timeStatus = '';
        if (reminderTime < currentTime - 30) {
            timeStatus = 'Missed';
            reminder.status = 'missed';
        } else if (reminderTime <= currentTime + 30) {
            timeStatus = 'Due Now';
        } else {
            timeStatus = 'Upcoming';
        }

        item.innerHTML = `
            <div class="schedule-time">
                <div class="time-display">${this.formatTime(reminder.time)}</div>
                <div class="time-period">${timeStatus}</div>
            </div>
            <div class="schedule-details">
                <div class="medicine-name">${reminder.medicineName}</div>
                <div class="medicine-dosage">Dosage: ${reminder.dosage}</div>
                <div class="medicine-notes">${reminder.notes || 'No additional notes'}</div>
            </div>
            <div class="schedule-actions">
                <button class="action-btn take-btn" onclick="app.markAsTaken('${reminder.id}')">
                    <i class="fas fa-check"></i> Taken
                </button>
                <button class="action-btn skip-btn" onclick="app.markAsSkipped('${reminder.id}')">
                    <i class="fas fa-times"></i> Skip
                </button>
            </div>
        `;
        
        return item;
    }

    createReminderItem(reminder) {
        const item = document.createElement('div');
        item.className = 'reminder-item';
        
        item.innerHTML = `
            <div class="reminder-header">
                <span class="reminder-name">${reminder.medicineName}</span>
                <span class="reminder-time">${this.formatTime(reminder.time)}</span>
            </div>
            <div class="reminder-details">
                <div>Dosage: ${reminder.dosage}</div>
                <div>Frequency: ${reminder.frequency}</div>
            </div>
        `;
        
        return item;
    }

    markAsTaken(reminderId) {
        const reminder = this.reminders.find(r => r.id === reminderId);
        if (reminder) {
            reminder.status = 'taken';
            reminder.takenAt = new Date().toISOString();
            
            // Add to history
            this.history.push({
                ...reminder,
                action: 'taken',
                actionTime: new Date().toISOString()
            });
            
            this.saveReminders();
            this.saveHistory();
            this.loadReminders();
            this.updateStats();
            
            this.addNotification('Medicine Taken', `Marked ${reminder.medicineName} as taken`);
        }
    }

    markAsSkipped(reminderId) {
        const reminder = this.reminders.find(r => r.id === reminderId);
        if (reminder) {
            reminder.status = 'missed';
            
            // Add to history
            this.history.push({
                ...reminder,
                action: 'missed',
                actionTime: new Date().toISOString()
            });
            
            this.saveReminders();
            this.saveHistory();
            this.loadReminders();
            this.updateStats();
            
            this.addNotification('Medicine Missed', `Marked ${reminder.medicineName} as missed`);
        }
    }

    loadHistory() {
        const historyList = document.getElementById('historyList');
        historyList.innerHTML = '';
        
        // Sort history by date (newest first)
        const sortedHistory = [...this.history].sort((a, b) => 
            new Date(b.actionTime) - new Date(a.actionTime)
        );
        
        sortedHistory.slice(0, 10).forEach(record => {
            const item = document.createElement('div');
            item.className = `history-item ${record.action}`;
            
            const date = new Date(record.actionTime);
            const dateStr = date.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
            
            item.innerHTML = `
                <div class="history-date">${dateStr} - ${record.action === 'taken' ? '✓ Taken' : '✗ Missed'}</div>
                <div class="history-details">
                    <strong>${record.medicineName}</strong> (${record.dosage}) at ${record.time}
                </div>
            `;
            
            historyList.appendChild(item);
        });
    }

    updateStats() {
        const now = new Date();
        const todayStr = now.toDateString();
        
        const todayReminders = this.reminders.filter(reminder => 
            new Date(reminder.createdAt).toDateString() === todayStr
        );
        
        const takenCount = todayReminders.filter(r => r.status === 'taken').length;
        const pendingCount = todayReminders.filter(r => r.status === 'pending').length;
        
        document.getElementById('todayCount').textContent = todayReminders.length;
        document.getElementById('takenCount').textContent = takenCount;
        document.getElementById('pendingCount').textContent = pendingCount;
    }

    checkReminders() {
        const now = new Date();
        const currentTime = now.getHours() * 60 + now.getMinutes();
        
        this.reminders.forEach(reminder => {
            if (reminder.status === 'pending') {
                const reminderTime = this.parseTime(reminder.time);
                const timeDiff = reminderTime - currentTime;
                
                // Send notification if reminder is due within 5 minutes
                if (timeDiff >= 0 && timeDiff <= 5) {
                    this.sendReminderNotification(reminder);
                }
            }
        });
    }

    sendReminderNotification(reminder) {
        const notification = {
            id: Date.now().toString(),
            title: 'Medicine Reminder',
            message: `Time to take ${reminder.medicineName} (${reminder.dosage})`,
            time: new Date().toISOString(),
            read: false
        };
        
        this.notifications.push(notification);
        this.saveNotifications();
        this.updateNotificationCount();
        
        // Play sound
        if (this.notificationSound) {
            this.notificationSound.currentTime = 0;
            this.notificationSound.play().catch(e => console.log('Audio play failed:', e));
        }
        
        // Show browser notification if supported
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(notification.title, {
                body: notification.message,
                icon: '/favicon.ico'
            });
        }
    }

    addNotification(title, message) {
        const notification = {
            id: Date.now().toString(),
            title,
            message,
            time: new Date().toISOString(),
            read: false
        };
        
        this.notifications.push(notification);
        this.saveNotifications();
        this.updateNotificationCount();
    }

    addRefillAlert() {
        const medicines = [...new Set(this.reminders.map(r => r.medicineName))];
        
        if (medicines.length === 0) {
            alert('No medicines to set refill alerts for!');
            return;
        }
        
        const medicine = medicines[0]; // In a real app, let user choose
        const alertDate = new Date();
        alertDate.setDate(alertDate.getDate() + 7); // 7 days from now
        
        this.addNotification(
            'Refill Alert Added',
            `Set refill alert for ${medicine} on ${alertDate.toLocaleDateString()}`
        );
    }

    toggleNotifications() {
        const panel = document.getElementById('notificationsPanel');
        panel.style.display = panel.style.display === 'block' ? 'none' : 'block';
        
        if (panel.style.display === 'block') {
            this.loadNotifications();
        }
    }

    loadNotifications() {
        const list = document.getElementById('notificationsList');
        list.innerHTML = '';
        
        // Sort notifications by time (newest first)
        const sortedNotifications = [...this.notifications].sort((a, b) => 
            new Date(b.time) - new Date(a.time)
        );
        
        sortedNotifications.forEach(notification => {
            const item = document.createElement('div');
            item.className = `notification-item ${notification.read ? '' : 'unread'}`;
            
            const time = new Date(notification.time);
            const timeStr = time.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit'
            });
            
            item.innerHTML = `
                <div class="notification-time">${timeStr}</div>
                <div class="notification-text">
                    <strong>${notification.title}</strong><br>
                    ${notification.message}
                </div>
            `;
            
            item.addEventListener('click', () => {
                notification.read = true;
                this.saveNotifications();
                this.updateNotificationCount();
                this.loadNotifications();
            });
            
            list.appendChild(item);
        });
    }

    clearNotifications() {
        this.notifications = [];
        this.saveNotifications();
        this.updateNotificationCount();
        this.loadNotifications();
    }

    updateNotificationCount() {
        const unreadCount = this.notifications.filter(n => !n.read).length;
        document.getElementById('notificationCount').textContent = unreadCount;
    }

    saveReminders() {
        localStorage.setItem('medReminders', JSON.stringify(this.reminders));
    }

    saveHistory() {
        localStorage.setItem('medHistory', JSON.stringify(this.history));
    }

    saveNotifications() {
        localStorage.setItem('medNotifications', JSON.stringify(this.notifications));
    }

    parseTime(timeStr) {
        const [hours, minutes] = timeStr.split(':').map(Number);
        return hours * 60 + minutes;
    }

    formatTime(timeStr) {
        const [hours, minutes] = timeStr.split(':');
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const formattedHour = hour % 12 || 12;
        return `${formattedHour}:${minutes} ${ampm}`;
    }
}

// Request notification permission on page load
document.addEventListener('DOMContentLoaded', () => {
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }
    
    // Initialize app
    window.app = new MedicineReminder();
});