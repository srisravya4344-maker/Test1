// ===== CAPTCHA =====
const BASE_URL = window.location.origin;
const captchas = { login:'', signup:'', forgot:'' };
function generateCaptcha(type) {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
    let code = '';
    for (let i = 0; i < 5; i++) code += chars.charAt(Math.floor(Math.random() * chars.length));
    captchas[type] = code;
    document.getElementById(type + 'CaptchaText').textContent = code;
}
generateCaptcha('login');
generateCaptcha('signup');
generateCaptcha('forgot');

// ===== PAGE NAVIGATION =====
function showPage(pageId) {
    document.querySelectorAll('.form-page').forEach(p => p.classList.remove('active'));
    setTimeout(() => document.getElementById(pageId).classList.add('active'), 50);
    document.querySelectorAll('.error-msg').forEach(e => e.classList.remove('show'));
    document.querySelectorAll('input').forEach(i => i.classList.remove('error'));
}

function togglePass(inputId, btn) {
    const input = document.getElementById(inputId);
    const isPass = input.type === 'password';
    input.type = isPass ? 'text' : 'password';
    btn.innerHTML = isPass
        ? '<svg viewBox="0 0 24 24"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>'
        : '<svg viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
}

// ===== HELPERS =====
function showError(id, msg) {
    const el = document.getElementById(id);
    if (msg) el.querySelector('span').textContent = msg;
    el.classList.add('show');
}
function clearAllErrors(formId) {
    document.querySelectorAll('#' + formId + ' .error-msg').forEach(e => e.classList.remove('show'));
    document.querySelectorAll('#' + formId + ' input').forEach(i => i.classList.remove('error'));
}
function shakeForm(formId) {
    const form = document.getElementById(formId);
    form.classList.add('shake');
    setTimeout(() => form.classList.remove('shake'), 400);
}
function isValidEmail(email) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); }
function showToast(msg) {
    document.getElementById('toastMsg').textContent = msg;
    document.getElementById('toast').classList.add('show');
    setTimeout(() => document.getElementById('toast').classList.remove('show'), 3000);
}

function checkStrength(val) {
    let score = 0;
    if (val.length >= 8) score++;
    if (/[A-Z]/.test(val)) score++;
    if (/[0-9]/.test(val)) score++;
    if (/[^A-Za-z0-9]/.test(val)) score++;
    const labels = ['','Weak','Medium','Strong','Very Strong'];
    const classes = ['','weak','medium','strong','very-strong'];
    for (let i = 1; i <= 4; i++) {
        const bar = document.getElementById('str' + i);
        bar.className = 'strength-bar';
        if (i <= score) bar.classList.add(classes[score]);
    }
    document.getElementById('strengthLabel').textContent = val.length > 0 ? labels[score] : '';
}

// small helper to avoid HTML injection
function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// ===== SHOW DASHBOARD =====
function showDashboard(adminData) {
    document.getElementById('authWrapper').style.display = 'none';
    document.getElementById('dashboardWrapper').classList.add('active');
    document.body.style.alignItems = 'stretch';

    // Personalize with real name from backend
    const displayName = adminData.full_name || adminData.email.split('@')[0];
    document.getElementById('dashName').textContent = displayName;
    document.getElementById('dashAvatar').textContent = displayName.substring(0, 2).toUpperCase();

    if (window.innerWidth <= 768) {
        document.getElementById('menuToggle').style.display = 'flex';
    }

    // Load opportunities from backend immediately after login
    loadOpportunities();
}

// ===== LOGOUT =====
async function handleLogout() {
    try {
        await fetch(`${BASE_URL}/api/logout`, {
            method: 'POST',
            credentials: 'include'
        });
    } catch(e) { /* ignore */ }

    document.getElementById('dashboardWrapper').classList.remove('active');
    document.getElementById('authWrapper').style.display = 'flex';
    document.body.style.alignItems = '';
    showToast('Signed out successfully');
    showPage('loginPage');
}

// ===== NAV ITEMS =====
document.querySelectorAll('.nav-item[data-page]').forEach(item => {
    item.addEventListener('click', function() {
        const page = this.getAttribute('data-page');
        document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
        this.classList.add('active');
        document.querySelectorAll('.dash-section').forEach(s => s.classList.remove('active'));

        const sectionMap = {
            dashboard:    'dashboardSection',
            learner:      'learnerSection',
            verifier:     'verifierSection',
            collaborator: 'collaboratorSection',
            opportunity:  'opportunitySection',
            reports:      'reportsSection'
        };
        const titleMap = {
            dashboard:    'Dashboard',
            learner:      'Learner Management',
            verifier:     'Verifier Management',
            collaborator: 'Collaborator Management',
            opportunity:  'Opportunity Management',
            reports:      'Reports and Analytics'
        };

        if (sectionMap[page]) {
            document.getElementById(sectionMap[page]).classList.add('active');
            document.getElementById('pageTitle').textContent = titleMap[page];
        }

        // Reload opportunities every time we switch to that tab
        if (page === 'opportunity') {
            loadOpportunities();
        }
    });
});

// ===== TABS =====
function changeChartPeriod(period) {
    document.querySelectorAll('.tabs .tab-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.textContent.toLowerCase() === period) btn.classList.add('active');
    });
    const chartData = {
        daily:     'M0,120 Q50,110 100,90 T200,70 T300,50 T400,40',
        weekly:    'M0,110 Q50,95 100,85 T200,65 T300,45 T400,35',
        monthly:   'M0,100 Q50,85 100,75 T200,55 T300,40 T400,30',
        quarterly: 'M0,90 Q50,75 100,65 T200,50 T300,35 T400,25',
        yearly:    'M0,80 Q50,65 100,55 T200,40 T300,30 T400,20'
    };
    const path = chartData[period];
    document.getElementById('linePath').setAttribute('d', path);
    document.getElementById('lineArea').setAttribute('d', path + ' L400,150 L0,150 Z');
}

// ===== NOTIFICATIONS =====
function toggleNotifications() {
    document.getElementById('notificationDropdown').classList.toggle('active');
}
function markAllRead() {
    document.querySelectorAll('.notif-item.unread').forEach(item => item.classList.remove('unread'));
    showToast('All notifications marked as read');
}
document.addEventListener('click', function(e) {
    const dropdown = document.getElementById('notificationDropdown');
    const btn = document.getElementById('notifBtn');
    if (!dropdown.contains(e.target) && !btn.contains(e.target)) {
        dropdown.classList.remove('active');
    }
});

// ===== THEME TOGGLE =====
function toggleTheme() {
    const html = document.documentElement;
    const newTheme = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', newTheme);
    const icon = document.getElementById('themeIcon');
    if (newTheme === 'dark') {
        icon.innerHTML = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
    } else {
        icon.innerHTML = '<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>';
    }
}

// ===== SEARCH =====
function openSearch() {
    document.getElementById('searchContainer').classList.add('active');
    document.getElementById('searchInput').focus();
}
function closeSearch() {
    document.getElementById('searchContainer').classList.remove('active');
}
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closeSearch();
        closeCourseModal();
        closeOpportunityModal();
        closeOpportunityDetailsModal();
        closeCollaboratorCoursesModal();
        closeQuickAddModal();
        closeBulkUploadModal();
        closeQuickAddVerifierModal();
        closeBulkUploadVerifierModal();
        closeVerifierDetailsModal();
    }
});
document.getElementById('searchContainer').addEventListener('click', function(e) {
    if (e.target === this) closeSearch();
});

// ===== COURSE MODAL =====
function openCourseDetails(courseName, stats) {
    document.getElementById('modalCourseTitle').textContent = courseName;
    document.getElementById('modalEnrolled').textContent = stats.enrolled;
    document.getElementById('modalCompleted').textContent = stats.completed;
    document.getElementById('modalInProgress').textContent = stats.inProgress;
    document.getElementById('modalHalfDone').textContent = stats.halfDone;
    document.getElementById('courseModal').classList.add('active');
}
function closeCourseModal() {
    document.getElementById('courseModal').classList.remove('active');
}
document.getElementById('courseModal').addEventListener('click', function(e) {
    if (e.target === this) closeCourseModal();
});

// ===== OPPORTUNITY DETAILS MODAL =====
function openOpportunityDetails(title, details) {
    document.getElementById('opportunityDetailTitle').textContent = title;
    document.getElementById('opportunityDetailDuration').textContent = details.duration;
    document.getElementById('opportunityDetailStartDate').textContent = details.startDate || details.start_date;
    document.getElementById('opportunityDetailApplicants').textContent = details.applicants || details.max_applicants || 'N/A';
    document.getElementById('opportunityDetailDescription').textContent = details.description;
    document.getElementById('opportunityDetailFuture').textContent = details.futureOpportunities || details.future_opportunities;
    document.getElementById('opportunityDetailPrereqs').textContent = details.prerequisites || '';

    const skillsContainer = document.getElementById('opportunityDetailSkills');
    skillsContainer.innerHTML = '';

    // Skills might be an array (hardcoded cards) or a comma-separated string (from backend)
    let skillsArray = details.skills;
    if (typeof skillsArray === 'string') {
        skillsArray = skillsArray.split(',').map(s => s.trim());
    }
    if (Array.isArray(skillsArray)) {
        skillsArray.forEach(skill => {
            const tag = document.createElement('span');
            tag.className = 'skill-tag';
            tag.textContent = skill;
            skillsContainer.appendChild(tag);
        });
    }

    document.getElementById('opportunityDetailsModal').classList.add('active');
}
function closeOpportunityDetailsModal() {
    document.getElementById('opportunityDetailsModal').classList.remove('active');
}
document.getElementById('opportunityDetailsModal').addEventListener('click', function(e) {
    if (e.target === this) closeOpportunityDetailsModal();
});

// ===== COLLABORATOR COURSES MODAL =====
function openCollaboratorCourses(name, role) {
    document.getElementById('collaboratorName').textContent = name + "'s Submitted Courses";
    document.getElementById('collaboratorRole').textContent = 'Role: ' + role;
    document.getElementById('collaboratorCoursesModal').classList.add('active');
}
function closeCollaboratorCoursesModal() {
    document.getElementById('collaboratorCoursesModal').classList.remove('active');
}
function approveCourse(courseName) { showToast(courseName + ' has been approved!'); }
function rejectCourse(courseName) { showToast(courseName + ' has been rejected.'); }
document.getElementById('collaboratorCoursesModal').addEventListener('click', function(e) {
    if (e.target === this) closeCollaboratorCoursesModal();
});

// ═══════════════════════════════════════════════════════════════
// OPPORTUNITY MANAGEMENT — BACKEND CONNECTED
// ═══════════════════════════════════════════════════════════════

// Store opportunities in memory for edit/delete operations
let opportunitiesData = [];

// ── Load all opportunities from backend ──────────────────────
async function loadOpportunities() {
    try {
        const res = await fetch(`${BASE_URL}/api/opportunities`, {
            method: 'GET',
            credentials: 'include'
        });

        if (res.status === 401) {
            // Not logged in — don't redirect, just skip
            return;
        }

        const result = await res.json();
        if (!res.ok) {
            console.error('Failed to load opportunities:', result.error);
            return;
        }

        opportunitiesData = result.data || [];
        renderOpportunities(opportunitiesData);

    } catch (err) {
        console.error('Error loading opportunities:', err);
    }
}

// ── Render opportunity cards dynamically ─────────────────────
function renderOpportunities(opportunities) {
    const grid = document.querySelector('.opportunities-grid');
    if (!grid) return;

    // Clear existing hardcoded cards
    grid.innerHTML = '';

    if (opportunities.length === 0) {
        grid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 60px 20px; color: var(--qf-text-light);">
                <svg viewBox="0 0 24 24" style="width:48px;height:48px;margin-bottom:16px;opacity:0.4;">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                    <polyline points="22 4 12 14.01 9 11.01"/>
                </svg>
                <p style="font-size:16px;font-weight:500;">No opportunities yet</p>
                <p style="font-size:13px;margin-top:8px;">Click "Add New Opportunity" to create your first one.</p>
            </div>`;
        return;
    }

    opportunities.forEach(opp => {
        const card = createOpportunityCard(opp);
        grid.appendChild(card);
    });
}

// ── Build a single opportunity card element ───────────────────
function createOpportunityCard(opp) {
    const card = document.createElement('div');
    card.className = 'opportunity-card';
    card.setAttribute('data-id', opp.id);

    // Parse skills string into tags
    const skillsArray = opp.skills.split(',').map(s => s.trim()).filter(Boolean);
    const skillsHtml = skillsArray.map(s => `<span class="skill-tag">${escapeHtml(s)}</span>`).join('');

    card.innerHTML = `
        <div class="opportunity-card-header">
            <h5>${escapeHtml(opp.name)}</h5>
            <div class="opportunity-meta">
                <span>
                    <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                    ${escapeHtml(opp.duration)}
                </span>
                <span>
                    <svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                    <line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/>
                    <line x1="3" y1="10" x2="21" y2="10"/></svg>
                    ${escapeHtml(opp.start_date)}
                </span>
                <span style="background: var(--qf-mint-pale); padding: 2px 8px; border-radius: 20px; font-size: 11px;">
                    ${escapeHtml(opp.category)}
                </span>
            </div>
        </div>
        <p class="opportunity-description">${escapeHtml(opp.description)}</p>
        <div class="opportunity-skills">
            <div class="opportunity-skills-label">Skills You'll Gain</div>
            <div class="skills-tags">${skillsHtml}</div>
        </div>
        <div class="opportunity-footer">
            <span class="applicants-count">
                ${opp.max_applicants ? opp.max_applicants + ' max applicants' : 'Open enrollment'}
            </span>
            <div style="display:flex; gap:8px;">
                <button class="view-course-btn" style="width:auto;padding:6px 12px;" 
                    onclick="handleViewDetails(${opp.id})">View Details</button>
                <button class="view-course-btn" style="width:auto;padding:6px 12px;background:var(--qf-mint-light);" 
                    onclick="handleEditOpportunity(${opp.id})">Edit</button>
                <button class="view-course-btn" style="width:auto;padding:6px 12px;background:#fee2e2;color:#dc2626;" 
                    onclick="handleDeleteOpportunity(${opp.id}, '${escapeHtml(opp.name)}')">Delete</button>
            </div>
        </div>`;

    return card;
}

// ── View Details (US-2.4) ─────────────────────────────────────
function handleViewDetails(id) {
    const opp = opportunitiesData.find(o => o.id === id);
    if (!opp) return;
    openOpportunityDetails(opp.name, opp);
}

// ── Edit Opportunity (US-2.5) ─────────────────────────────────
function handleEditOpportunity(id) {
    const opp = opportunitiesData.find(o => o.id === id);
    if (!opp) return;

    // Pre-fill the form with existing data
    document.getElementById('oppName').value            = opp.name;
    document.getElementById('oppDuration').value        = opp.duration;
    document.getElementById('oppStartDate').value       = opp.start_date;
    document.getElementById('oppDescription').value     = opp.description;
    document.getElementById('oppSkills').value          = opp.skills;
    document.getElementById('oppFuture').value          = opp.future_opportunities;
    document.getElementById('oppMaxApplicants').value   = opp.max_applicants || '';

    // Set category — find the matching option by display value
    const select = document.getElementById('oppCategory');
    for (let option of select.options) {
        const categoryNames = {
            'technology': 'Technology', 'business': 'Business',
            'design': 'Design', 'marketing': 'Marketing',
            'data': 'Data Science', 'other': 'Other'
        };
        if (categoryNames[option.value] === opp.category) {
            select.value = option.value;
            break;
        }
    }

    // Change modal header to "Edit"
    document.querySelector('#opportunityModal .modal-header h3').textContent = 'Edit Opportunity';

    // Store the ID being edited
    document.getElementById('opportunityForm').setAttribute('data-edit-id', id);

    openOpportunityModal();
}

// ── Delete Opportunity (US-2.6) ───────────────────────────────
async function handleDeleteOpportunity(id, name) {
    // Confirmation prompt — prevents accidental deletion
    const confirmed = confirm(`Are you sure you want to delete "${name}"?\n\nThis action cannot be undone.`);
    if (!confirmed) return;

    try {
        const res = await fetch(`${BASE_URL}/api/opportunities/${id}`, {
            method: 'DELETE',
            credentials: 'include'
        });

        const data = await res.json();

        if (!res.ok) {
            showToast(data.error || 'Failed to delete');
            return;
        }

        showToast('Opportunity deleted successfully!');

        // Remove from local array and re-render (no page refresh)
        opportunitiesData = opportunitiesData.filter(o => o.id !== id);
        renderOpportunities(opportunitiesData);

    } catch (err) {
        console.error(err);
        showToast('Server error while deleting');
    }
}

// ===== OPPORTUNITY MODAL =====
function openOpportunityModal() {
    document.getElementById('opportunityModal').classList.add('active');
}
function closeOpportunityModal() {
    document.getElementById('opportunityModal').classList.remove('active');
    // Reset modal to "Add" mode when closed
    document.querySelector('#opportunityModal .modal-header h3').textContent = 'Add New Opportunity';
    document.getElementById('opportunityForm').removeAttribute('data-edit-id');
    document.getElementById('opportunityForm').reset();
}
document.getElementById('opportunityModal').addEventListener('click', function(e) {
    if (e.target === this) closeOpportunityModal();
});

// ── Handle Opportunity Form Submit (Create OR Edit) ───────────
document.getElementById('opportunityForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const name                 = document.getElementById('oppName').value.trim();
    const duration             = document.getElementById('oppDuration').value.trim();
    const start_date           = document.getElementById('oppStartDate').value;
    const description          = document.getElementById('oppDescription').value.trim();
    const skills               = document.getElementById('oppSkills').value.trim();
    const category             = document.getElementById('oppCategory').value;
    const future_opportunities = document.getElementById('oppFuture').value.trim();
    const max_applicants       = document.getElementById('oppMaxApplicants').value;

    // Frontend validation
    if (!name || !duration || !start_date || !description || !skills || !category || !future_opportunities) {
        showToast('Please fill all required fields');
        return;
    }

    const payload = { name, duration, start_date, description, skills, category, future_opportunities };
    if (max_applicants) payload.max_applicants = parseInt(max_applicants);

    const editId = this.getAttribute('data-edit-id');
    const isEdit = !!editId;

    // Decide URL and method: edit = PUT, create = POST
    const url    = isEdit
        ? `${BASE_URL}/api/opportunities/${editId}`
        : `${BASE_URL}/api/opportunities`;
    const method = isEdit ? 'PUT' : 'POST';

    try {
        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(payload)
        });

        const data = await res.json();

        if (!res.ok) {
            showToast(data.error || 'Operation failed');
            return;
        }

        if (isEdit) {
            // Update in local array
            const idx = opportunitiesData.findIndex(o => o.id === parseInt(editId));
            if (idx !== -1) opportunitiesData[idx] = data.data;
            showToast('Opportunity updated successfully!');
        } else {
            // Add new one to local array
            opportunitiesData.unshift(data.data);
            showToast('Opportunity created successfully!');
        }

        // Re-render without page refresh
        renderOpportunities(opportunitiesData);
        closeOpportunityModal();

    } catch (err) {
        console.error(err);
        showToast('Server error');
    }
});

// ===== QUICK ADD STUDENT MODAL =====
function openQuickAddModal() { document.getElementById('quickAddModal').classList.add('active'); }
function closeQuickAddModal() { document.getElementById('quickAddModal').classList.remove('active'); }
document.getElementById('quickAddModal').addEventListener('click', function(e) { if (e.target === this) closeQuickAddModal(); });
document.getElementById('quickAddForm').addEventListener('submit', function(e) {
    e.preventDefault();
    showToast('Student added successfully! Email invitation sent.');
    closeQuickAddModal();
    this.reset();
});

// ===== BULK UPLOAD MODAL =====
function openBulkUploadModal() { document.getElementById('bulkUploadModal').classList.add('active'); }
function closeBulkUploadModal() { document.getElementById('bulkUploadModal').classList.remove('active'); }
document.getElementById('bulkUploadModal').addEventListener('click', function(e) { if (e.target === this) closeBulkUploadModal(); });
document.getElementById('bulkUploadForm').addEventListener('submit', function(e) {
    e.preventDefault();
    if (document.getElementById('csvFileInput').files.length === 0) { showToast('Please select a CSV file'); return; }
    showToast('Students uploaded successfully!');
    closeBulkUploadModal();
    this.reset();
    document.getElementById('fileName').textContent = '';
});
function handleFileSelect(event) {
    const file = event.target.files[0];
    if (file) document.getElementById('fileName').textContent = '✓ Selected: ' + file.name;
}
function downloadSampleCSV() {
    const csvContent = 'First Name,Last Name,Email\nJohn,Doe,john.doe@example.com';
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'sample_students.csv'; a.click();
    window.URL.revokeObjectURL(url);
}

// ===== QUICK ADD VERIFIER MODAL =====
function openQuickAddVerifierModal() { document.getElementById('quickAddVerifierModal').classList.add('active'); }
function closeQuickAddVerifierModal() { document.getElementById('quickAddVerifierModal').classList.remove('active'); }
document.getElementById('quickAddVerifierModal').addEventListener('click', function(e) { if (e.target === this) closeQuickAddVerifierModal(); });
document.getElementById('quickAddVerifierForm').addEventListener('submit', function(e) {
    e.preventDefault();
    showToast('Verifier added successfully!');
    closeQuickAddVerifierModal();
    this.reset();
});

// ===== BULK UPLOAD VERIFIER MODAL =====
function openBulkUploadVerifierModal() { document.getElementById('bulkUploadVerifierModal').classList.add('active'); }
function closeBulkUploadVerifierModal() { document.getElementById('bulkUploadVerifierModal').classList.remove('active'); }
document.getElementById('bulkUploadVerifierModal').addEventListener('click', function(e) { if (e.target === this) closeBulkUploadVerifierModal(); });
document.getElementById('bulkUploadVerifierForm').addEventListener('submit', function(e) {
    e.preventDefault();
    if (document.getElementById('csvVerifierFileInput').files.length === 0) { showToast('Please select a CSV file'); return; }
    showToast('Verifiers uploaded successfully!');
    closeBulkUploadVerifierModal();
    this.reset();
    document.getElementById('verifierFileName').textContent = '';
});
function handleVerifierFileSelect(event) {
    const file = event.target.files[0];
    if (file) document.getElementById('verifierFileName').textContent = '✓ Selected: ' + file.name;
}
function downloadSampleVerifierCSV() {
    const csvContent = 'First Name,Last Name,Email,Subject\nDr. John,Doe,john.doe@qf.edu.qa,Mathematics';
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'sample_verifiers.csv'; a.click();
    window.URL.revokeObjectURL(url);
}

// ===== VERIFIER DETAILS MODAL =====
function openVerifierDetails(name, stats) {
    document.getElementById('verifierName').textContent = name;
    document.getElementById('verifierTotalStudents').textContent = stats.totalStudents;
    document.getElementById('verifierCertified').textContent = stats.certified;
    document.getElementById('verifierInProgress').textContent = stats.inProgress;
    const container = document.getElementById('subjectsContainer');
    container.innerHTML = '';
    stats.subjects.forEach(subject => {
        const div = document.createElement('div');
        div.className = 'subject-item';
        div.innerHTML = `<span class="subject-name">${subject.name}</span><span class="subject-students">${subject.students} students</span>`;
        container.appendChild(div);
    });
    document.getElementById('verifierDetailsModal').classList.add('active');
}
function closeVerifierDetailsModal() { document.getElementById('verifierDetailsModal').classList.remove('active'); }
document.getElementById('verifierDetailsModal').addEventListener('click', function(e) { if (e.target === this) closeVerifierDetailsModal(); });

// ===== STUDENT FILTERS =====
function filterStudents() {
    const statusFilter = document.getElementById('statusFilter').value;
    document.querySelectorAll('#studentsTableBody tr').forEach(row => {
        const show = statusFilter === 'all' || row.getAttribute('data-status') === statusFilter;
        row.style.display = show ? '' : 'none';
    });
}

// ===== VERIFIER FILTERS =====
function filterVerifiers() {
    const statusFilter = document.getElementById('verifierStatusFilter').value;
    document.querySelectorAll('#verifiersTableBody tr').forEach(row => {
        const show = statusFilter === 'all' || row.getAttribute('data-status') === statusFilter;
        row.style.display = show ? '' : 'none';
    });
}

// ═══════════════════════════════════════════════════════════════
// AUTH FORMS — CONNECTED TO BACKEND
// ═══════════════════════════════════════════════════════════════

// ===== LOGIN =====
document.getElementById('loginForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    clearAllErrors('loginForm');

    const email        = document.getElementById('loginEmail').value.trim();
    const password     = document.getElementById('loginPassword').value;
    const captchaInput = document.getElementById('loginCaptchaInput').value.trim();
    const rememberMe   = document.querySelector('#loginForm input[type="checkbox"]').checked;

    // Frontend validation
    let valid = true;
    if (!email || !isValidEmail(email)) {
        showError('loginEmailErr', 'Please enter a valid email address');
        document.getElementById('loginEmail').classList.add('error');
        valid = false;
    }
    if (!password) {
        showError('loginPasswordErr', 'Please enter your password');
        document.getElementById('loginPassword').classList.add('error');
        valid = false;
    }
    if (!captchaInput) {
        showError('loginCaptchaErr', 'Please enter the captcha code');
        valid = false;
    } else if (captchaInput !== captchas.login) {
        showError('loginCaptchaErr', 'Captcha does not match');
        generateCaptcha('login');
        valid = false;
    }
    if (!valid) { shakeForm('loginForm'); return; }

    try {
        const res = await fetch(`${BASE_URL}/api/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ email, password, remember_me: rememberMe })
        });

        const data = await res.json();

        if (!res.ok) {
            showError('loginPasswordErr', data.error || 'Invalid email or password');
            shakeForm('loginForm');
            generateCaptcha('login');
            return;
        }

        showToast('Login successful!');
        showDashboard(data.admin);

    } catch (err) {
        console.error(err);
        showToast('Cannot connect to server. Is Flask running?');
    }
});

// ===== SIGNUP =====
document.getElementById('signupForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    clearAllErrors('signupForm');

    const name            = document.getElementById('signupName').value.trim();
    const email           = document.getElementById('signupEmail').value.trim();
    const password        = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('signupConfirmPassword').value;
    const captchaInput    = document.getElementById('signupCaptchaInput').value.trim();

    // Frontend validation
    let valid = true;
    if (!name) { showError('signupNameErr', 'Please enter your full name'); valid = false; }
    if (!email || !isValidEmail(email)) { showError('signupEmailErr', 'Please enter a valid email'); valid = false; }
    if (!password || password.length < 8) { showError('signupPasswordErr', 'Password must be at least 8 characters'); valid = false; }
    if (password !== confirmPassword) { showError('signupConfirmPasswordErr', 'Passwords do not match'); valid = false; }
    if (!captchaInput) {
        showError('signupCaptchaErr', 'Please enter the captcha code'); valid = false;
    } else if (captchaInput !== captchas.signup) {
        showError('signupCaptchaErr', 'Captcha does not match');
        generateCaptcha('signup'); valid = false;
    }
    if (!valid) { shakeForm('signupForm'); return; }

    try {
        const res = await fetch(`${BASE_URL}/api/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({
                full_name:        name,
                email:            email,
                password:         password,
                confirm_password: confirmPassword
            })
        });

        const data = await res.json();

        if (!res.ok) {
            showToast(data.error || 'Signup failed');
            return;
        }

        showToast('Account created! Please sign in.');
        this.reset();
        setTimeout(() => showPage('loginPage'), 1500);

    } catch (err) {
        console.error(err);
        showToast('Cannot connect to server. Is Flask running?');
    }
});

// ===== FORGOT PASSWORD =====
document.getElementById('forgotForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    clearAllErrors('forgotForm');

    const email        = document.getElementById('forgotEmail').value.trim();
    const captchaInput = document.getElementById('forgotCaptchaInput').value.trim();

    let valid = true;
    if (!email || !isValidEmail(email)) {
        showError('forgotEmailErr', 'Please enter a valid email address');
        document.getElementById('forgotEmail').classList.add('error');
        valid = false;
    }
    if (!captchaInput) {
        showError('forgotCaptchaErr', 'Please enter the captcha code'); valid = false;
    } else if (captchaInput !== captchas.forgot) {
        showError('forgotCaptchaErr', 'Captcha does not match');
        generateCaptcha('forgot'); valid = false;
    }
    if (!valid) { shakeForm('forgotForm'); return; }

    try {
        await fetch(`${BASE_URL}/api/forgot-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email })
        });

        // Always show success (privacy protection — don't reveal if email exists)
        showToast('If registered, a reset link has been sent. Check your console.');
        generateCaptcha('forgot');
        this.reset();

    } catch (err) {
        console.error(err);
        showToast('Cannot connect to server. Is Flask running?');
    }
});

// ===== CLEAR ERRORS ON INPUT =====
document.querySelectorAll('input').forEach(input => {
    input.addEventListener('input', function() {
        this.classList.remove('error');
        const err = this.closest('.form-group')?.querySelector('.error-msg');
        if (err) err.classList.remove('show');
    });
});

// ===== RESPONSIVE SIDEBAR =====
window.addEventListener('resize', () => {
    const toggle = document.getElementById('menuToggle');
    if (toggle) toggle.style.display = window.innerWidth <= 768 ? 'flex' : 'none';
});

// ===== CHECK SESSION ON PAGE LOAD =====
// If the user is already logged in (session cookie exists), go straight to dashboard
(async function checkSession() {
    try {
        const res = await fetch(`${BASE_URL}/api/me`, {
            credentials: 'include'
        });
        if (res.ok) {
            const data = await res.json();
            showDashboard(data.admin);
        }
    } catch (e) {
        // Server not running or not logged in — stay on login page
    }
})();