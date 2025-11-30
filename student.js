// =====================================================
// STUDENT DASHBOARD - JAVASCRIPT
// AI Attendance System
// =====================================================

// ===== STUDENT DATA =====
let studentInfo = {
    id: '',
    name: 'Guest Student',
    rollNo: '---',
    class: '---',
    email: '---',
    phone: '---',
    department: '---'
};

// Initialize Dashboard
document.addEventListener('DOMContentLoaded', () => {
    console.log('👨‍🎓 Student Dashboard Initialized');

    // Load Theme
    if (localStorage.getItem('theme') === 'light') {
        document.body.classList.add('light-mode');
        const themeBtn = document.querySelector('.theme-toggle i');
        if (themeBtn) themeBtn.className = 'fas fa-sun';
    }

    // Load Student Data
    loadStudentData();
});

// ===== LOAD DATA =====
function loadStudentData() {
    // In a real app, this ID comes from session/login
    // For now, we'll try to get it from localStorage or use the first student in DB as fallback for demo
    const loggedInId = localStorage.getItem('student_id');
    const students = DataManager.getStudents();

    let student = null;
    if (loggedInId) {
        student = students.find(s => s.id === loggedInId || s.rollNo === loggedInId);
    }

    // Fallback for demo if no login found
    if (!student && students.length > 0) {
        student = students[0];
    }

    if (student) {
        studentInfo = { ...student };
        updateProfileUI();
        loadAttendanceData();
    } else {
        // No student data found
        document.getElementById('studentName').textContent = 'No Student Found';
        document.getElementById('studentId').textContent = 'Please contact admin';
    }
}

function updateProfileUI() {
    document.getElementById('studentName').textContent = studentInfo.name;
    document.getElementById('studentId').textContent = `Roll No: ${studentInfo.rollNo} | Class: ${studentInfo.class}`;

    const detailsContainer = document.getElementById('studentDetails');
    detailsContainer.innerHTML = `
        <div class="detail-item">
            <i class="fas fa-envelope detail-icon"></i>
            <span class="detail-text">${studentInfo.email || 'N/A'}</span>
        </div>
        <div class="detail-item">
            <i class="fas fa-id-card detail-icon"></i>
            <span class="detail-text">College ID: ${studentInfo.collegeId || 'N/A'}</span>
        </div>
        <div class="detail-item">
            <i class="fas fa-building detail-icon"></i>
            <span class="detail-text">${studentInfo.department || 'General'}</span>
        </div>
    `;
}

// ===== ATTENDANCE HISTORY =====
let attendanceHistory = [];

function loadAttendanceData() {
    const allRecords = DataManager.getAttendance();
    // Filter by Roll No or Name (depending on how attendance is stored)
    // Assuming attendance records store 'rollNo' or 'studentId'
    attendanceHistory = allRecords.filter(r =>
        r.rollNo === studentInfo.rollNo || r.studentId === studentInfo.id
    );

    // Sort by date (newest first)
    attendanceHistory.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    updateStatsDisplay();
    renderAttendanceTimeline();
    initializeStudentCharts();
}

// ===== STATISTICS =====
function calculateStatistics() {
    const totalClasses = attendanceHistory.length; // This might need adjustment if total classes is fixed
    // For now, assuming total classes = total records (present + absent + late)
    // In a real system, total classes would be total working days * subjects

    const presentClasses = attendanceHistory.filter(a => a.status === 'Present').length;
    const absentClasses = attendanceHistory.filter(a => a.status === 'Absent').length;
    const lateClasses = attendanceHistory.filter(a => a.status === 'Late').length;

    // Avoid division by zero
    const overallPercentage = totalClasses > 0 ? Math.round((presentClasses / totalClasses) * 100) : 0;

    return {
        overall: overallPercentage,
        total: totalClasses,
        attended: presentClasses,
        missed: absentClasses + lateClasses
    };
}

function updateStatsDisplay() {
    const stats = calculateStatistics();
    const statCards = document.querySelectorAll('.quick-stat-card .stat-value-large');

    if (statCards.length >= 4) {
        statCards[0].textContent = stats.overall + '%';
        statCards[1].textContent = stats.total;
        statCards[2].textContent = stats.attended;
        statCards[3].textContent = stats.missed;
    }
}

// ===== TIMELINE =====
function renderAttendanceTimeline() {
    const timeline = document.getElementById('attendanceTimeline');
    if (!timeline) return;

    timeline.innerHTML = '';

    if (attendanceHistory.length === 0) {
        timeline.innerHTML = '<p style="color: rgba(255,255,255,0.5); padding: 1rem;">No attendance records found.</p>';
        return;
    }

    attendanceHistory.forEach((record, index) => {
        const item = document.createElement('div');
        item.className = 'timeline-item';
        item.style.animationDelay = `${index * 0.1}s`;

        const statusClass = record.status === 'Present' ? 'status-present' :
            record.status === 'Absent' ? 'status-absent' : 'status-late';

        const statusIcon = record.status === 'Present' ? 'fa-check-circle' :
            record.status === 'Absent' ? 'fa-times-circle' : 'fa-exclamation-triangle';

        const dateObj = new Date(record.timestamp);
        const dateStr = dateObj.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
        const timeStr = dateObj.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

        item.innerHTML = `
            <div class="timeline-header">
                <h3 class="timeline-subject">${record.subject}</h3>
                <span class="timeline-status ${statusClass}">
                    <i class="fas ${statusIcon}"></i> ${record.status}
                </span>
            </div>
            <div class="timeline-details">
                <div class="timeline-detail">
                    <i class="fas fa-calendar"></i>
                    <span>${dateStr}</span>
                </div>
                <div class="timeline-detail">
                    <i class="fas fa-clock"></i>
                    <span>${timeStr}</span>
                </div>
            </div>
        `;
        timeline.appendChild(item);
    });
}

// ===== THEME TOGGLE =====
let isDarkMode = true;

function toggleTheme() {
    isDarkMode = !document.body.classList.contains('light-mode');
    const themeBtn = document.querySelector('.theme-toggle i');

    if (isDarkMode) {
        document.body.classList.add('light-mode');
        themeBtn.className = 'fas fa-sun';
        localStorage.setItem('theme', 'light');
        showToast('☀️ Light mode activated', 'info');
    } else {
        document.body.classList.remove('light-mode');
        themeBtn.className = 'fas fa-moon';
        localStorage.setItem('theme', 'dark');
        showToast('🌙 Dark mode activated', 'info');
    }
}

// ===== SECTION NAVIGATION =====
function showSection(sectionId) {
    // Hide all sections
    const sections = ['dashboardSection', 'settingsSection'];
    sections.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = 'none';
    });

    // Show requested section
    const target = document.getElementById(sectionId + 'Section');
    if (target) {
        target.style.display = 'block';
        // Scroll to top
        window.scrollTo(0, 0);
    }
}

// ===== SETTINGS =====
function saveSettings() {
    const newPassword = document.getElementById('studentPassword').value;

    if (!newPassword) {
        showToast('⚠️ Please enter a new password!', 'warning');
        return;
    }

    // Update in DataManager (Persistence)
    const students = DataManager.getStudents();
    const index = students.findIndex(s => s.rollNo === studentInfo.rollNo);

    if (index !== -1) {
        // In a real app, we would hash the password here
        // For this demo, we assume the student object has a password field or we just simulate success
        students[index].password = newPassword;

        DataManager.saveStudents(students);
        showToast('✅ Password updated successfully!', 'success');

        // Clear field
        document.getElementById('studentPassword').value = '';

        // Return to dashboard
        showSection('dashboard');
    } else {
        showToast('❌ Error updating profile', 'error');
    }
}

// ===== LOGOUT =====
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        showLoading('Logging out...');
        localStorage.removeItem('student_id'); // Clear session
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    }
}

// ===== CHARTS =====
function initializeStudentCharts() {
    if (typeof Chart === 'undefined' || attendanceHistory.length === 0) return;

    // Subject-wise Attendance Data
    const subjects = {};
    attendanceHistory.forEach(r => {
        if (!subjects[r.subject]) subjects[r.subject] = { total: 0, present: 0 };
        subjects[r.subject].total++;
        if (r.status === 'Present') subjects[r.subject].present++;
    });

    const labels = Object.keys(subjects);
    const data = labels.map(sub => Math.round((subjects[sub].present / subjects[sub].total) * 100));

    // Subject Chart
    const ctxSubject = document.getElementById('subjectChart');
    if (ctxSubject) {
        // Destroy existing if any (basic check)
        if (window.subjectChartInstance) window.subjectChartInstance.destroy();

        window.subjectChartInstance = new Chart(ctxSubject.getContext('2d'), {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Attendance %',
                    data: data,
                    backgroundColor: 'rgba(0, 243, 255, 0.6)',
                    borderColor: '#00f3ff',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: { beginAtZero: true, max: 100, grid: { color: 'rgba(255,255,255,0.1)' } },
                    x: { grid: { color: 'rgba(255,255,255,0.1)' } }
                },
                plugins: { legend: { labels: { color: '#fff' } } }
            }
        });
    }

    // Monthly Chart Logic
    const monthlyStats = {};
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    attendanceHistory.forEach(r => {
        const date = new Date(r.timestamp);
        const monthIndex = date.getMonth();
        const monthName = months[monthIndex];

        if (!monthlyStats[monthName]) monthlyStats[monthName] = { total: 0, present: 0 };
        monthlyStats[monthName].total++;
        if (r.status === 'Present') monthlyStats[monthName].present++;
    });

    const monthlyLabels = [];
    const monthlyData = [];

    // Iterate through months to maintain order
    months.forEach(month => {
        if (monthlyStats[month]) {
            monthlyLabels.push(month);
            const percentage = Math.round((monthlyStats[month].present / monthlyStats[month].total) * 100);
            monthlyData.push(percentage);
        }
    });

    // If no data, show empty chart or placeholder
    if (monthlyLabels.length === 0) {
        monthlyLabels.push('No Data');
        monthlyData.push(0);
    }

    const ctxMonthly = document.getElementById('monthlyChart');
    if (ctxMonthly) {
        if (window.monthlyChartInstance) window.monthlyChartInstance.destroy();

        window.monthlyChartInstance = new Chart(ctxMonthly.getContext('2d'), {
            type: 'line',
            data: {
                labels: monthlyLabels,
                datasets: [{
                    label: 'Attendance Trend (%)',
                    data: monthlyData,
                    borderColor: '#bc13fe',
                    backgroundColor: 'rgba(188, 19, 254, 0.2)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: { beginAtZero: true, max: 100, grid: { color: 'rgba(255,255,255,0.1)' } },
                    x: { grid: { color: 'rgba(255,255,255,0.1)' } }
                },
                plugins: { legend: { labels: { color: '#fff' } } }
            }
        });
    }
}

// Export functions
window.studentDashboard = {
    toggleTheme,
    showSection,
    saveSettings,
    logout
};
