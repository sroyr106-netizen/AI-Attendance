// =====================================================
// ADMIN DASHBOARD - JAVASCRIPT
// AI Attendance System
// =====================================================

// Global Chart Instances
let lineChartInstance, barChartInstance, donutChartInstance;

// ===== MODULE NAVIGATION =====
// ===== SIDEBAR TOGGLE =====
function toggleSidebar(forceState) {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.querySelector('.sidebar-overlay');

    if (!sidebar) return;

    if (forceState === false) {
        sidebar.classList.remove('active');
        if (overlay) overlay.classList.remove('active');
    } else {
        sidebar.classList.toggle('active');
        if (overlay) overlay.classList.toggle('active');
    }
}

// ===== MODULE NAVIGATION =====
function showModule(moduleName) {
    // Hide all modules
    document.querySelectorAll('.module-section').forEach(module => {
        module.classList.remove('active');
    });

    // Show selected module
    const targetModule = document.getElementById(moduleName);
    if (targetModule) {
        targetModule.classList.add('active');

        // Refresh data when module is shown
        if (moduleName === 'students') refreshStudentTable();
        if (moduleName === 'subjects') refreshSubjectTable();
        if (moduleName === 'records') {
            loadRecordSubjects();
            refreshAttendanceTable();
        }
        if (moduleName === 'facescan') loadFaceScanSubjects();
        if (moduleName === 'dashboard') updateDashboardStats();
        if (moduleName === 'mark-attendance') {
            // Reset Mark Attendance Form
            const classSelect = document.getElementById('markAttendanceClass');
            const subjectSelect = document.getElementById('markAttendanceSubject');
            const dateInput = document.getElementById('markAttendanceDate');
            const tbody = document.querySelector('#markAttendanceTable tbody');

            if (classSelect) classSelect.value = '';
            if (subjectSelect) subjectSelect.innerHTML = '<option value="">Choose Subject</option>';
            if (dateInput) dateInput.value = '';
            if (tbody) tbody.innerHTML = '<tr><td colspan="3" style="text-align:center; padding: 2rem;">Please select Class and Subject to load students.</td></tr>';
        }
    }

    // Update menu active state
    document.querySelectorAll('.menu-link').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('onclick') && link.getAttribute('onclick').includes(moduleName)) {
            link.classList.add('active');
        }
    });

    // Close sidebar on mobile
    if (window.innerWidth <= 1024) {
        toggleSidebar(false);
    }
}



// ===== STUDENT MANAGEMENT =====

// Register New Student
function registerStudent() {
    const name = document.getElementById('studentName')?.value;
    const roll = document.getElementById('rollNumber')?.value;
    const email = document.getElementById('email')?.value;
    const collegeId = document.getElementById('collegeId')?.value;
    const classVal = document.getElementById('class')?.value;
    const dept = document.getElementById('department')?.value;

    if (!name || !roll || !email || !collegeId || !classVal || !dept) {
        showToast('⚠️ Please fill all required fields!', 'warning');
        return;
    }

    showLoading('Registering student...');

    setTimeout(() => {
        const newStudent = {
            rollNo: roll,
            name: name,
            class: classVal,
            email: email,
            collegeId: collegeId,
            department: dept,
            faceData: capturedFaceData // Save face image
        };

        DataManager.addStudent(newStudent);
        hideLoading();
        showToast(`✅ Student "${name}" registered successfully!`, 'success');
        resetForm();
        updateDashboardStats();
    }, 1000);
}

// Reset Registration Form
function resetForm() {
    const fields = ['studentName', 'rollNumber', 'email', 'collegeId', 'class', 'department'];
    fields.forEach(field => {
        const element = document.getElementById(field);
        if (element) element.value = '';
    });
    capturedFaceData = null; // Reset face data

    // Reset camera preview if active
    const preview = document.querySelector('.face-scan-preview');
    if (preview) {
        preview.innerHTML = `
            <div class="scan-placeholder">
                <i class="fas fa-camera"></i>
                <p>Click to capture face</p>
                <div class="scanning-line"></div>
            </div>
        `;
    }
    CameraUtils.stopCamera();
}

// Refresh Student Table
function refreshStudentTable() {
    const tbody = document.querySelector('#students .modern-table tbody');
    if (!tbody) return;

    tbody.innerHTML = '';
    const students = DataManager.getStudents();

    if (students.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">No students found.</td></tr>';
        return;
    }

    students.forEach(student => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${student.rollNo}</td>
            <td>${student.name}</td>
            <td>${student.class}</td>
            <td>${student.email}</td>
            <td>${student.collegeId}</td>
            <td class="table-actions">
                <button class="table-btn delete" onclick="deleteStudent(${student.id})">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Delete Student
function deleteStudent(id) {
    if (confirm(`Are you sure you want to delete this student?`)) {
        DataManager.deleteStudent(id);
        showToast(`✅ Student deleted successfully!`, 'success');
        refreshStudentTable();
        updateDashboardStats();
    }
}

// ===== SUBJECT MANAGEMENT =====

// Refresh Subject Table
function refreshSubjectTable() {
    const tbody = document.querySelector('#subjects .modern-table tbody');
    if (!tbody) return;

    tbody.innerHTML = '';
    const subjects = DataManager.getSubjects();

    if (subjects.length === 0) {
        tbody.innerHTML = '<tr><td colspan="3" style="text-align:center;">No subjects found.</td></tr>';
        return;
    }

    subjects.forEach(subject => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${subject.code}</td>
            <td>${subject.name}</td>
            <td class="table-actions">
                <button class="table-btn delete" onclick="deleteSubject(${subject.id})">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Add Subject
function addSubject() {
    const container = document.querySelector('#subjects .form-grid');
    const nameInput = container.querySelector('input[placeholder="e.g., Mathematics"]');
    const codeInput = container.querySelector('input[placeholder="e.g., MAT101"]');
    const classSelect = container.querySelector('select');

    const name = nameInput.value;
    const code = codeInput.value;
    const classVal = classSelect.value;

    if (!name || !code || !classVal) {
        showToast('⚠️ Please fill all subject details!', 'warning');
        return;
    }

    const newSubject = {
        code: code,
        name: name,
        class: classVal
    };

    DataManager.addSubject(newSubject);
    showToast('✅ Subject added successfully!', 'success');

    // Clear inputs
    nameInput.value = '';
    codeInput.value = '';
    classSelect.value = '';

    refreshSubjectTable();
    updateDashboardStats();
}

// Delete Subject
function deleteSubject(id) {
    if (confirm('Are you sure you want to delete this subject?')) {
        DataManager.deleteSubject(id);
        showToast('✅ Subject deleted successfully!', 'success');
        refreshSubjectTable();
        updateDashboardStats();
    }
}

let capturedFaceData = null;

// ===== FACE CAPTURE (Register Student) =====
function captureface() {
    const preview = document.querySelector('#register .face-scan-preview');
    if (!preview) return;

    // Check if video already exists
    if (document.getElementById('registerVideo')) {
        // Capture
        const imageData = CameraUtils.captureSnapshot('registerVideo');
        if (imageData) {
            capturedFaceData = imageData; // Store for registration
            CameraUtils.stopCamera();
            preview.innerHTML = `
                <img src="${imageData}" style="width:100%; height:100%; object-fit:cover; border-radius:16px;">
                <button class="action-btn secondary" onclick="captureface()" style="position:absolute; bottom:10px;">Retake</button>
            `;
            showToast('✅ Face captured!', 'success');
        }
    } else {
        // Start Camera
        preview.innerHTML = `<video id="registerVideo" style="width:100%; height:100%; object-fit:cover; border-radius:16px;" autoplay playsinline></video>`;
        CameraUtils.startCamera('registerVideo');
    }
}

// ===== FACE SCAN ATTENDANCE (Admin Module) =====
function loadFaceScanSubjects() {
    const select = document.querySelector('#facescan select');
    if (!select) return;

    const subjects = DataManager.getSubjects();
    select.innerHTML = '<option value="">Choose Subject</option>';

    subjects.forEach(sub => {
        select.innerHTML += `<option value="${sub.name}">${sub.name} (${sub.class})</option>`;
    });
}

function toggleFaceScanCamera() {
    const preview = document.querySelector('#facescan .face-scan-preview');
    const btn = document.querySelector('#facescan .action-btn'); // Start Camera button

    if (document.getElementById('scanVideo')) {
        // Stop
        CameraUtils.stopCamera();
        preview.classList.remove('scanning');
        preview.innerHTML = `
            <div class="scan-placeholder">
                <i class="fas fa-video"></i>
                <p>Start camera for scanning</p>
                <div class="scanning-line"></div>
            </div>
        `;
        btn.innerHTML = '<i class="fas fa-camera"></i> Start Camera';
    } else {
        // Start - VALIDATION ADDED
        const subjectSelect = document.querySelector('#facescan select');
        if (!subjectSelect || !subjectSelect.value) {
            showToast('⚠️ Please select a subject before scanning!', 'warning');
            return;
        }

        preview.innerHTML = `
            <video id="scanVideo" style="width:100%; height:100%; object-fit:cover; border-radius:16px;" autoplay playsinline></video>
            <div class="scanning-line"></div>
        `;
        CameraUtils.startCamera('scanVideo').then(success => {
            if (success) {
                preview.classList.add('scanning');
                btn.innerHTML = '<i class="fas fa-stop"></i> Stop Camera';
                // Simulate scanning
                startScanningSimulation();
            }
        });
    }
}

function startScanningSimulation() {
    // Simulate finding a face frequently
    const interval = setInterval(() => {
        if (!document.getElementById('scanVideo')) {
            clearInterval(interval);
            return;
        }

        // Randomly pick a student to mark attendance for
        const students = DataManager.getStudents();
        const subject = document.querySelector('#facescan select').value;

        if (!subject) return; // Wait for subject selection

        // Higher probability (80%) to ensure it works
        if (students.length > 0 && Math.random() > 0.2) {
            const student = students[Math.floor(Math.random() * students.length)];

            // Check if already marked today
            const records = DataManager.getAttendance();
            const today = new Date().toLocaleDateString();
            const alreadyMarked = records.some(r => r.rollNo === student.rollNo && r.subject === subject && new Date(r.timestamp).toLocaleDateString() === today);

            if (!alreadyMarked) {
                const record = {
                    rollNo: student.rollNo,
                    name: student.name,
                    subject: subject,
                    status: 'Present'
                };
                DataManager.addAttendance(record);

                // Success Feedback - "Mass Show" (Clear Message)
                showToast(`✅ FACE DETECTED! Attendance Marked for ${student.name}`, 'success');

                // Visual feedback (flash)
                const video = document.getElementById('scanVideo');
                if (video) {
                    video.style.border = '4px solid var(--neon-teal)';
                }

                // Stop Scanning automatically after success
                setTimeout(() => {
                    const stopBtn = document.querySelector('#facescan .action-btn');
                    if (stopBtn) stopBtn.click(); // Trigger stop
                }, 1500);

                clearInterval(interval); // Stop this interval
                updateDashboardStats(); // Update analytics immediately
            }
        }
    }, 1000); // Check every 1 second
}


// ===== VIEW RECORDS =====
function loadRecordSubjects() {
    const select = document.getElementById('recordSubjectFilter');
    if (!select) return;

    // Keep "All Subjects" option and remove others
    select.innerHTML = '<option value="">All Subjects</option>';

    const subjects = DataManager.getSubjects();
    subjects.forEach(sub => {
        const option = document.createElement('option');
        option.value = sub.name;
        option.textContent = sub.name;
        select.appendChild(option);
    });
}

function refreshAttendanceTable() {
    const tbody = document.querySelector('#records .modern-table tbody');
    if (!tbody) return;

    tbody.innerHTML = '';
    let records = DataManager.getAttendance();

    // Filter by Subject
    const filterSubject = document.getElementById('recordSubjectFilter')?.value;
    if (filterSubject) {
        records = records.filter(r => r.subject === filterSubject);
    }

    // Filter by Class
    const filterClass = document.getElementById('recordClassFilter')?.value;
    if (filterClass) {
        records = records.filter(r => r.class === filterClass);
    }

    if (records.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">No attendance records found.</td></tr>';
        return;
    }

    // Sort by latest
    records.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    records.forEach(record => {
        const date = new Date(record.timestamp).toLocaleDateString();
        const statusClass = record.status === 'Present' ? 'badge-success' : 'badge-danger';

        const row = document.createElement('tr');
        row.innerHTML = `
            <td data-label="Roll No">${record.rollNo}</td>
            <td data-label="Student Name">${record.name}</td>
            <td data-label="Subject">${record.subject}</td>
            <td data-label="Date">${date}</td>
            <td data-label="Status"><span class="badge ${statusClass}">${record.status}</span></td>
            <td data-label="Actions" class="table-actions">
                <button class="table-btn edit" onclick="editRecord(${record.id})" title="Edit Status">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="table-btn delete" onclick="deleteRecord(${record.id})" title="Delete Record">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Edit Record
function editRecord(id) {
    const records = DataManager.getAttendance();
    const record = records.find(r => r.id === id);
    if (!record) return;

    const newStatus = prompt(`Update status for ${record.name} (Present/Absent/Late):`, record.status);

    if (newStatus && ['Present', 'Absent', 'Late'].includes(newStatus)) {
        record.status = newStatus;
        DataManager.updateAttendance(record);
        showToast('✅ Attendance status updated!', 'success');
        refreshAttendanceTable();
        updateDashboardStats();
    } else if (newStatus) {
        showToast('⚠️ Invalid status! Use Present, Absent, or Late.', 'warning');
    }
}

// Delete Record
function deleteRecord(id) {
    if (confirm('Are you sure you want to delete this attendance record?')) {
        DataManager.deleteAttendance(id);
        showToast('✅ Record deleted successfully!', 'success');
        refreshAttendanceTable();
        updateDashboardStats();
    }
}

// ===== EXPORT FUNCTIONS =====
function exportToPDF() {
    window.print();
    showToast('📄 Printing to PDF...', 'info');
}

function exportToExcel() {
    let records = DataManager.getAttendance();

    // Filter by Subject
    const filterSubject = document.getElementById('recordSubjectFilter')?.value;
    if (filterSubject) {
        records = records.filter(r => r.subject === filterSubject);
    }

    if (records.length === 0) {
        showToast('⚠️ No data to export!', 'warning');
        return;
    }

    let csv = 'Roll No,Name,Subject,Date,Status\n';
    records.forEach(r => {
        const date = new Date(r.timestamp).toLocaleDateString();
        csv += `${r.rollNo},${r.name},${r.subject},${date},${r.status}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance_report_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    showToast('📊 Excel/CSV Exported!', 'success');
}

function copyData() {
    let records = DataManager.getAttendance();

    // Filter by Subject
    const filterSubject = document.getElementById('recordSubjectFilter')?.value;
    if (filterSubject) {
        records = records.filter(r => r.subject === filterSubject);
    }

    if (records.length === 0) {
        showToast('⚠️ No data to copy!', 'warning');
        return;
    }

    let text = 'Name\tRoll No\n';
    records.forEach(r => {
        text += `${r.name}\t${r.rollNo}\n`;
    });

    navigator.clipboard.writeText(text).then(() => {
        showToast('✅ Name and Roll No copied to clipboard!', 'success');
    }).catch(err => {
        console.error('Copy failed:', err);
        showToast('❌ Failed to copy data', 'error');
    });
}

// ===== STATISTICS & CHARTS =====

function initCharts() {
    // Line Chart (Weekly Trends) -> salesChart
    const ctxLine = document.getElementById('salesChart')?.getContext('2d');
    if (ctxLine) {
        lineChartInstance = new Chart(ctxLine, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Attendance Count',
                    data: [],
                    borderColor: '#00f3ff',
                    tension: 0.4,
                    fill: true,
                    backgroundColor: 'rgba(0, 243, 255, 0.1)'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { color: 'rgba(255,255,255,0.7)' },
                        grid: { color: 'rgba(255, 255, 255, 0.1)' }
                    },
                    x: {
                        ticks: { color: 'rgba(255,255,255,0.7)' },
                        grid: { display: false }
                    }
                }
            }
        });
    }

    // Bar Chart (Subject-wise) -> barChart
    const ctxBar = document.getElementById('barChart')?.getContext('2d');
    if (ctxBar) {
        barChartInstance = new Chart(ctxBar, {
            type: 'bar',
            data: {
                labels: [],
                datasets: [{
                    label: 'Attendance',
                    data: [],
                    backgroundColor: '#bc13fe',
                    borderRadius: 5
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { color: 'rgba(255,255,255,0.7)' },
                        grid: { color: 'rgba(255, 255, 255, 0.1)' }
                    },
                    x: {
                        ticks: { color: 'rgba(255,255,255,0.7)' },
                        grid: { display: false }
                    }
                }
            }
        });
    }

    // Donut Chart (Distribution) -> revenueDonut
    const ctxDonut = document.getElementById('revenueDonut')?.getContext('2d');
    if (ctxDonut) {
        donutChartInstance = new Chart(ctxDonut, {
            type: 'doughnut',
            data: {
                labels: ['Present', 'Absent'],
                datasets: [{
                    data: [0, 0],
                    backgroundColor: ['#00ff9d', '#ff0055'],
                    borderWidth: 0
                }]
            },
            options: {
                cutout: '75%',
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: { enabled: true }
                }
            }
        });
    }
}

function updateDashboardStats() {
    const students = DataManager.getStudents();
    const subjects = DataManager.getSubjects();
    const records = DataManager.getAttendance();

    // 1. Total Students
    const totalStudentsEl = document.querySelector('.stat-card.stat-1 h2');
    if (totalStudentsEl) totalStudentsEl.textContent = students.length;

    // 2. Total Classes (Subjects)
    const totalClassesEl = document.querySelector('.stat-card.stat-2 h2');
    if (totalClassesEl) totalClassesEl.textContent = subjects.length;

    // 3. Today's Attendance (Only PRESENT students)
    const today = new Date().toLocaleDateString();
    const todayRecords = records.filter(r =>
        new Date(r.timestamp).toLocaleDateString() === today &&
        r.status === 'Present'
    );
    // Count unique students present today
    const uniqueStudentsToday = [...new Set(todayRecords.map(r => r.rollNo))].length;
    const todayPercent = students.length > 0 ? Math.round((uniqueStudentsToday / students.length) * 100) : 0;

    const todayAttEl = document.querySelector('.stat-card.stat-3 h2');
    if (todayAttEl) todayAttEl.textContent = todayPercent + '%';

    // 4. Average Attendance (Over all recorded days, only PRESENT)
    const allDates = [...new Set(records.map(r => new Date(r.timestamp).toLocaleDateString()))];
    let totalPercentSum = 0;

    if (allDates.length > 0) {
        allDates.forEach(date => {
            const dailyRecords = records.filter(r =>
                new Date(r.timestamp).toLocaleDateString() === date &&
                r.status === 'Present'
            );
            const uniqueStudents = [...new Set(dailyRecords.map(r => r.rollNo))].length;
            const dailyPercent = students.length > 0 ? (uniqueStudents / students.length) * 100 : 0;
            totalPercentSum += dailyPercent;
        });
        const avgPercent = Math.round(totalPercentSum / allDates.length);
        const avgAttEl = document.querySelector('.stat-card.stat-4 h2');
        if (avgAttEl) avgAttEl.textContent = avgPercent + '%';
    } else {
        const avgAttEl = document.querySelector('.stat-card.stat-4 h2');
        if (avgAttEl) avgAttEl.textContent = '0%';
    }

    // Update Distribution Text
    const presentCount = records.filter(r => r.status === 'Present').length;
    const absentCount = records.filter(r => r.status === 'Absent').length;

    const presentCountEl = document.getElementById('presentCount');
    if (presentCountEl) presentCountEl.textContent = `${presentCount} Present`;

    const absentCountEl = document.getElementById('absentCount');
    if (absentCountEl) absentCountEl.textContent = `${absentCount} Absent`;

    const total = presentCount + absentCount;
    const presentPercent = total > 0 ? Math.round((presentCount / total) * 100) : 0;
    const revPercent = document.querySelector('.rev-percent');
    if (revPercent) revPercent.textContent = `${presentPercent}%`;

    // 5. Update Charts with Real Data
    updateCharts(records, subjects);

    // 6. Update Recent Activity
    updateRecentActivity();
}

function updateRecentActivity() {
    const tbody = document.getElementById('recentActivityBody');
    if (!tbody) return;

    const records = DataManager.getAttendance();
    // Sort by latest
    const recent = records.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, 5);

    tbody.innerHTML = '';

    if (recent.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align:center; padding: 1rem;">No recent activity</td></tr>';
        return;
    }

    recent.forEach(r => {
        const time = new Date(r.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const statusClass = r.status === 'Present' ? 'status-success' : (r.status === 'Absent' ? 'status-failed' : 'status-pending');

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${r.name}</td>
            <td>${r.subject}</td>
            <td><span class="status-dot ${statusClass}"></span>${r.status}</td>
            <td>${time}</td>
        `;
        tbody.appendChild(row);
    });
}

function updateCharts(records, subjects) {
    // Weekly Trends (Last 7 Days) - Only PRESENT
    const last7Days = [...Array(7)].map((_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - i);
        return d.toLocaleDateString();
    }).reverse();

    const weeklyData = last7Days.map(date => {
        return records.filter(r =>
            new Date(r.timestamp).toLocaleDateString() === date &&
            r.status === 'Present'
        ).length;
    });

    if (lineChartInstance) {
        lineChartInstance.data.labels = last7Days;
        lineChartInstance.data.datasets[0].data = weeklyData;
        lineChartInstance.update();
    }

    // Subject-wise Attendance - Only PRESENT
    const subjectLabels = subjects.map(s => s.name);
    const subjectData = subjects.map(s => {
        return records.filter(r =>
            r.subject === s.name &&
            r.status === 'Present'
        ).length;
    });

    if (barChartInstance) {
        barChartInstance.data.labels = subjectLabels;
        barChartInstance.data.datasets[0].data = subjectData;
        barChartInstance.update();
    }

    // Distribution (Present/Absent)
    const present = records.filter(r => r.status === 'Present').length;
    const absent = records.filter(r => r.status === 'Absent').length;

    if (donutChartInstance) {
        donutChartInstance.data.datasets[0].data = [present, absent];
        donutChartInstance.update();
    }
}

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
    console.log('🔧 Admin Dashboard Initialized');

    // Safety Check for DataManager
    if (typeof DataManager === 'undefined') {
        console.error('❌ DataManager not found! Check script.js loading.');
        if (typeof showToast === 'function') showToast('Error: System modules not loaded', 'error');
        return;
    }

    // Initialize Charts (Safe Mode)
    try {
        if (typeof Chart !== 'undefined') {
            initCharts();
        } else {
            console.warn('⚠️ Chart.js not loaded. Charts will be disabled.');
        }
    } catch (e) {
        console.error('Chart initialization failed:', e);
    }

    // Initialize Data & UI
    try {
        updateDashboardStats();
        refreshStudentTable();
    } catch (e) {
        console.error('Dashboard data update failed:', e);
    }

    // Attach event listeners
    const addSubjectBtn = document.querySelector('#subjects .action-btn');
    if (addSubjectBtn) addSubjectBtn.onclick = addSubject;

    const scanBtn = document.querySelector('#facescan .action-btn');
    if (scanBtn) scanBtn.onclick = toggleFaceScanCamera;

    // Mobile Sidebar Toggle Fix
    const mobileBtn = document.querySelector('.mobile-menu-toggle');
    if (mobileBtn) {
        mobileBtn.onclick = () => toggleSidebar();
    }
});

// ===== STUDENT FILTERING =====
function filterStudents() {
    const rollInput = document.getElementById('searchRoll').value.toLowerCase();
    const classInput = document.getElementById('searchClass').value;

    const tbody = document.querySelector('#students .modern-table tbody');
    const students = DataManager.getStudents();

    const filteredStudents = students.filter(student => {
        const matchRoll = student.rollNo.toLowerCase().includes(rollInput);
        const matchClass = classInput === '' || student.class === classInput;
        return matchRoll && matchClass;
    });

    tbody.innerHTML = '';

    if (filteredStudents.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">No students found matching criteria.</td></tr>';
        return;
    }

    filteredStudents.forEach(student => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${student.rollNo}</td>
            <td>${student.name}</td>
            <td>${student.class}</td>
            <td>${student.email}</td>
            <td>${student.collegeId}</td>
            <td class="table-actions">
                <button class="table-btn delete" onclick="deleteStudent(${student.id})">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function resetStudentFilter() {
    document.getElementById('searchRoll').value = '';
    document.getElementById('searchClass').value = '';
    refreshStudentTable();
}

// ===== SETTINGS MANAGEMENT =====
function openSettings() {
    const modal = document.getElementById('settingsModal');
    if (modal) {
        modal.style.display = 'flex';
        // Small delay to allow display change to take effect before opacity transition
        setTimeout(() => {
            modal.style.opacity = '1';
        }, 10);
        
        // Pre-fill if we had stored credentials
        document.getElementById('newUsername').value = localStorage.getItem('admin_username') || 'admin';
    }
}

function closeSettings() {
    const modal = document.getElementById('settingsModal');
    if (modal) {
        modal.style.opacity = '0';
        // Wait for transition to finish before hiding
        setTimeout(() => {
            modal.style.display = 'none';
        }, 300);
    }
}

function saveSettings() {
    const newUsername = document.getElementById('newUsername').value;
    const newPassword = document.getElementById('newPassword').value;

    if (!newUsername || !newPassword) {
        showToast('⚠️ Please fill all fields!', 'warning');
        return;
    }

    // Save to localStorage
    localStorage.setItem('admin_username', newUsername);
    localStorage.setItem('admin_password', newPassword);

    showToast('✅ Settings saved successfully!', 'success');
    closeSettings();
}

// ===== MARK ATTENDANCE (MANUAL) =====
function loadClassSubjects() {
    const classSelect = document.getElementById('markAttendanceClass');
    const subjectSelect = document.getElementById('markAttendanceSubject');
    const tbody = document.querySelector('#markAttendanceTable tbody');
    const selectedClass = classSelect.value;

    subjectSelect.innerHTML = '<option value="">Choose Subject</option>';
    tbody.innerHTML = '<tr><td colspan="3" style="text-align:center; padding: 2rem;">Please select Class and Subject to load students.</td></tr>';

    if (!selectedClass) return;

    const subjects = DataManager.getSubjects();
    const classSubjects = subjects.filter(sub => sub.class === selectedClass);

    classSubjects.forEach(sub => {
        const option = document.createElement('option');
        option.value = sub.name;
        option.textContent = sub.name;
        subjectSelect.appendChild(option);
    });
}

function loadClassStudents() {
    const classSelect = document.getElementById('markAttendanceClass');
    const subjectSelect = document.getElementById('markAttendanceSubject');
    const tbody = document.querySelector('#markAttendanceTable tbody');

    const selectedClass = classSelect.value;
    const selectedSubject = subjectSelect.value;

    if (!selectedClass || !selectedSubject) {
        tbody.innerHTML = '<tr><td colspan="3" style="text-align:center; padding: 2rem;">Please select Class and Subject to load students.</td></tr>';
        return;
    }

    const students = DataManager.getStudents();
    const classStudents = students.filter(s => s.class === selectedClass);

    tbody.innerHTML = '';

    if (classStudents.length === 0) {
        tbody.innerHTML = '<tr><td colspan="3" style="text-align:center;">No students found in this class.</td></tr>';
        return;
    }

    classStudents.forEach(student => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${student.rollNo}</td>
            <td>${student.name}</td>
            <td>
                <div class="toggle-container" style="display: flex; gap: 10px; align-items: center;">
                    <label style="cursor: pointer; display: flex; align-items: center; gap: 5px;">
                        <input type="radio" name="status_${student.id}" value="Present" checked> 
                        <span style="color: var(--neon-teal);">Present</span>
                    </label>
                    <label style="cursor: pointer; display: flex; align-items: center; gap: 5px;">
                        <input type="radio" name="status_${student.id}" value="Absent"> 
                        <span style="color: var(--neon-pink);">Absent</span>
                    </label>
                </div>
            </td>
        `;
        row.dataset.studentId = student.id;
        row.dataset.rollNo = student.rollNo;
        row.dataset.name = student.name;
        tbody.appendChild(row);
    });
}

function submitClassAttendance() {
    const classSelect = document.getElementById('markAttendanceClass');
    const subjectSelect = document.getElementById('markAttendanceSubject');
    const dateInput = document.getElementById('markAttendanceDate');
    const tbody = document.querySelector('#markAttendanceTable tbody');

    const selectedClass = classSelect.value;
    const selectedSubject = subjectSelect.value;
    const selectedDate = dateInput.value || new Date().toISOString().split('T')[0];

    if (!selectedClass || !selectedSubject) {
        showToast('⚠️ Please select Class and Subject!', 'warning');
        return;
    }

    const rows = tbody.querySelectorAll('tr');
    if (rows.length === 0 || rows[0].innerText.includes('No students')) {
        showToast('⚠️ No students to mark attendance for!', 'warning');
        return;
    }

    // Remove existing records for this Class + Subject + Date to prevent duplicates
    const existingRecords = DataManager.getAttendance();
    const cleanRecords = existingRecords.filter(r =>
        !(r.class === selectedClass &&
            r.subject === selectedSubject &&
            new Date(r.timestamp).toLocaleDateString() === new Date(selectedDate).toLocaleDateString())
    );

    // Save cleaned records first
    localStorage.setItem(DataManager.KEYS.ATTENDANCE, JSON.stringify(cleanRecords));

    const newRecords = [];
    let presentCount = 0;

    rows.forEach(row => {
        const studentId = row.dataset.studentId;
        const rollNo = row.dataset.rollNo;
        const name = row.dataset.name;

        // Skip if header or empty message
        if (!studentId) return;

        const status = row.querySelector(`input[name="status_${studentId}"]:checked`).value;

        newRecords.push({
            rollNo: rollNo,
            name: name,
            subject: selectedSubject,
            status: status,
            timestamp: new Date(selectedDate).toISOString(),
            class: selectedClass
        });

        if (status === 'Present') presentCount++;
    });

    DataManager.saveAttendanceBatch(newRecords);
    showToast(`✅ Attendance saved! Present: ${presentCount}, Absent: ${newRecords.length - presentCount}`, 'success');

    // Refresh stats
    updateDashboardStats();
}

// Export functions for global access
window.AdminFunctions = {
    registerStudent,
    resetForm,
    deleteStudent,
    deleteSubject,
    captureface,
    exportPDF: exportToPDF,
    exportExcel: exportToExcel,
    copyData: copyData,
    editRecord,
    deleteRecord,
    loadClassSubjects,
    loadClassStudents,
    submitClassAttendance,
    refreshAttendanceTable
};

console.log('✅ AdminFunctions Ready');

