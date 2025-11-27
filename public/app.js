const API_URL = '/api';

// --- Authentication ---

function switchAuthTab(tab) {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const tabs = document.querySelectorAll('.tab');

    if (tab === 'login') {
        loginForm.classList.remove('hidden');
        registerForm.classList.add('hidden');
        tabs[0].classList.add('active');
        tabs[1].classList.remove('active');
    } else {
        loginForm.classList.add('hidden');
        registerForm.classList.remove('hidden');
        tabs[0].classList.remove('active');
        tabs[1].classList.add('active');
    }
}

async function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;

    try {
        const response = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        const data = await response.json();

        if (response.ok) {
            localStorage.setItem('user', JSON.stringify(data.user));
            window.location.href = `dashboard_${data.user.role}.html`;
        } else {
            document.getElementById('authMessage').innerText = data.message || 'Login failed';
        }
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('authMessage').innerText = 'An error occurred.';
    }
}

async function handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('regName').value;
    const username = document.getElementById('regUsername').value;
    const password = document.getElementById('regPassword').value;
    const role = document.getElementById('regRole').value;

    try {
        const response = await fetch(`${API_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, username, password, role })
        });
        const data = await response.json();

        if (response.ok) {
            alert('Registration successful! Please login.');
            switchAuthTab('login');
        } else {
            document.getElementById('authMessage').innerText = 'Registration failed.';
        }
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('authMessage').innerText = 'An error occurred.';
    }
}

function logout() {
    localStorage.removeItem('user');
    window.location.href = 'index.html';
}

function checkAuth() {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
        window.location.href = 'login.html';
    }
    return user;
}

// --- Student Dashboard ---

async function loadStudentDashboard() {
    const user = checkAuth();
    document.getElementById('userNameDisplay').innerText = user.name;

    // Load Registrations
    const regResponse = await fetch(`${API_URL}/my-registrations/${user.id}`);
    const registrations = await regResponse.json();

    // Load Applications
    const appResponse = await fetch(`${API_URL}/my-applications/${user.id}`);
    const applications = await appResponse.json();

    // Update Stats
    document.getElementById('totalRegistrations').innerText = registrations.length;
    document.getElementById('totalApplications').innerText = applications.length;

    // Update Badges
    const regBadge = document.getElementById('regCountBadge');
    if (regBadge) regBadge.innerText = registrations.length;

    const appBadge = document.getElementById('appCountBadge');
    if (appBadge) appBadge.innerText = applications.length;

    // Render Registrations Sidebar
    const regList = document.getElementById('myRegistrations');
    if (registrations.length > 0) {
        regList.innerHTML = registrations.map(reg => `
            <li style="padding: 0.75rem 0; border-bottom: 1px solid var(--border-color);">
                <div style="font-weight: 600; font-size: 0.9rem;">${reg.title}</div>
                <div style="font-size: 0.8rem; color: var(--text-muted);">${reg.date}</div>
            </li>
        `).join('');
    }

    // Render Applications Sidebar
    const appList = document.getElementById('myApplications');
    if (applications.length > 0) {
        appList.innerHTML = applications.map(app => `
            <li style="padding: 0.75rem 0; border-bottom: 1px solid var(--border-color);">
                <div style="font-weight: 600; font-size: 0.9rem;">${app.title}</div>
                <div style="font-size: 0.8rem; color: var(--text-muted);">${app.company_name}</div>
            </li>
        `).join('');
    }

    // Load Badges
    const badgesRes = await fetch(`${API_URL}/my-badges/${user.id}`);
    const badges = await badgesRes.json();
    const badgesContainer = document.getElementById('myBadges');
    if (badges.length > 0) {
        badgesContainer.innerHTML = badges.map(b => `
            <div title="${b.badge_name}" style="background: var(--surface-hover); padding: 0.5rem; border-radius: 8px; font-size: 1.5rem; cursor: help;">
                ${b.badge_icon}
            </div>
        `).join('');
    }

    // Load Recommendations
    loadRecommendations();

    // Load All Opportunities (Feed)
    const dashboardContent = document.getElementById('dashboardContent');
    if (dashboardContent) {
        try {
            const [eventsRes, internshipsRes] = await Promise.all([
                fetch(`${API_URL}/events`),
                fetch(`${API_URL}/internships`)
            ]);

            const events = await eventsRes.json();
            const internships = await internshipsRes.json();

            // Combine and shuffle or sort (here just combining)
            const allOpportunities = [
                ...events.map(e => ({ ...e, type: 'event' })),
                ...internships.map(i => ({ ...i, type: 'internship' }))
            ].sort(() => Math.random() - 0.5); // Randomize for feed feel

            if (allOpportunities.length === 0) {
                dashboardContent.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--text-muted);">No opportunities available yet.</p>';
            } else {
                dashboardContent.innerHTML = allOpportunities.map(item => {
                    const isEvent = item.type === 'event';
                    return `
                    <div class="card">
                        <div style="display:flex; justify-content:space-between; align-items:start; margin-bottom:1rem;">
                            <div>
                                <span class="badge ${isEvent ? 'badge-blue' : 'badge-purple'}">${isEvent ? (item.category || 'Event') : 'Internship'}</span>
                                <h3 style="margin-top:0.5rem;">${item.title}</h3>
                            </div>
                            ${isEvent ? `<div style="text-align:right;"><span style="font-size:0.9rem; color:var(--primary-color); font-weight:600;">${item.date}</span></div>` : ''}
                        </div>
                        <p style="color:var(--text-muted); margin-bottom:1.5rem;">${item.description}</p>
                        <div style="display:flex; justify-content:space-between; align-items:center;">
                            <div style="display:flex; align-items:center; gap:0.5rem;">
                                <div style="width:24px; height:24px; background:var(--surface-hover); border-radius:50%;"></div>
                                <span style="font-size:0.9rem; color:var(--text-muted);">${isEvent ? item.college_name : item.company_name}</span>
                            </div>
                            <button class="btn ${isEvent ? 'btn-primary' : 'btn-secondary'}" onclick="${isEvent ? `registerForEvent(${item.id})` : `applyForInternship(${item.id})`}">
                                ${isEvent ? 'Register' : 'Apply Now'}
                            </button>
                        </div>
                    </div>
                    `;
                }).join('');
            }

        } catch (error) {
            console.error("Error loading feed:", error);
            dashboardContent.innerHTML = '<p>Error loading opportunities.</p>';
        }
    }
}

let currentDashboardTab = 'events';

async function switchDashboardTab(tab) {
    currentDashboardTab = tab;

    // Update tabs UI
    const tabs = document.querySelectorAll('.tab');
    tabs.forEach(t => t.classList.remove('active'));
    const activeTab = Array.from(tabs).find(t => t.innerText.toLowerCase().includes(tab === 'events' ? 'events' : 'internships'));
    if (activeTab) activeTab.classList.add('active');

    const container = document.getElementById('dashboardContent');
    container.innerHTML = '<p>Loading...</p>';

    try {
        if (tab === 'events') {
            const [eventsRes, hackathonsRes] = await Promise.all([
                fetch(`${API_URL}/events`),
                fetch(`${API_URL}/events?category=Hackathon`) // Assuming filter logic exists or fetching all
            ]);

            const events = await eventsRes.json();
            // For now, let's just show all events as the backend might not filter by query param yet
            // Or we can filter client side if needed. 
            // Let's stick to fetching all events for now as per original logic likely intended

            if (events.length === 0) {
                container.innerHTML = '<p>No events found.</p>';
                return;
            }

            container.innerHTML = events.map(event => `
            <div class="card">
                    <h3>${event.title}</h3>
                    <p class="text-muted">${event.date} | ${event.category || 'Event'}</p>
                    <p>${event.description}</p>
                    <button onclick="registerForEvent(${event.id})" class="btn btn-primary" style="width: 100%; margin-top: 1rem;">Register</button>
                </div>
            `).join('');

        } else {
            const response = await fetch(`${API_URL}/internships`);
            const internships = await response.json();

            if (internships.length === 0) {
                container.innerHTML = '<p>No internships found.</p>';
                return;
            }

            container.innerHTML = internships.map(internship => `
        <div class="card">
                    <h3>${internship.title}</h3>
                    <p>${internship.description}</p>
                    <button onclick="applyForInternship(${internship.id})" class="btn btn-primary" style="width: 100%; margin-top: 1rem;">Apply Now</button>
                </div>
            `).join('');
        }
    } catch (error) {
        console.error('Error loading dashboard content:', error);
        container.innerHTML = '<p>Error loading content.</p>';
    }
}


// --- College Dashboard ---

async function loadCollegeDashboard() {
    const user = checkAuth();
    document.getElementById('userName').innerText = user.name;

    // Load Registrations
    const regResponse = await fetch(`${API_URL}/event-registrations/${user.id}`);
    const registrations = await regResponse.json();

    // Load My Events
    const eventsRes = await fetch(`${API_URL}/events`);
    const allEvents = await eventsRes.json();
    const myEvents = allEvents.filter(e => e.college_id === user.id);

    // Update Stats
    document.getElementById('totalEvents').innerText = myEvents.length;
    document.getElementById('totalRegistrations').innerText = registrations.length;

    // Render My Events
    const myEventsList = document.getElementById('myEventsList');
    myEventsList.innerHTML = myEvents.map(event => `
        <div class="card">
            <div class="card-meta">
                <span class="badge badge-blue">${event.category || 'Event'}</span>
                <span>${event.date}</span>
            </div>
            <h3>${event.title}</h3>
            <p>${event.description}</p>
            <button class="btn btn-outline" style="color: var(--error-color); border-color: var(--error-color); margin-top: 1rem; font-size: 0.8rem;" onclick="deleteEvent(${event.id})">Delete</button>
        </div>
            `).join('');

    // Render Registrations
    const regList = document.getElementById('registrationsList');
    regList.innerHTML = registrations.map(reg => `
            <li style="padding: 0.75rem 0; border-bottom: 1px solid var(--border-color); display: flex; justify-content: space-between;">
            <span><strong>${reg.student_name}</strong></span>
            <span style="color: var(--text-muted);">${reg.event_title}</span>
        </li>
            `).join('');
}

async function postEvent(e) {
    e.preventDefault();
    const user = checkAuth();
    const title = document.getElementById('eventTitle').value;
    const description = document.getElementById('eventDesc').value;
    const date = document.getElementById('eventDate').value;
    const category = document.getElementById('eventCategory').value;

    const response = await fetch(`${API_URL}/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, date, category, college_id: user.id })
    });

    if (response.ok) {
        alert('Event posted!');
        document.getElementById('postEventForm').reset();
        loadCollegeDashboard();
    } else {
        alert('Failed to post event.');
    }
}

// --- Company Dashboard ---

async function loadCompanyDashboard() {
    const user = checkAuth();
    document.getElementById('userName').innerText = user.name;

    // Load Applications
    const appResponse = await fetch(`${API_URL}/internship-applications/${user.id}`);
    const applications = await appResponse.json();

    // Load My Internships
    const internshipsRes = await fetch(`${API_URL}/internships`);
    const allInternships = await internshipsRes.json();
    const myInternships = allInternships.filter(i => i.company_id === user.id);

    // Update Stats
    document.getElementById('totalInternships').innerText = myInternships.length;
    document.getElementById('totalApplicants').innerText = applications.length;

    // Render My Internships
    const internshipsList = document.getElementById('myInternshipsList');
    internshipsList.innerHTML = myInternships.map(internship => `
        <div class="card">
            <h3>${internship.title}</h3>
            <p>${internship.description}</p>
            <button class="btn btn-outline" style="color: var(--error-color); border-color: var(--error-color); margin-top: 1rem; font-size: 0.8rem;" onclick="deleteInternship(${internship.id})">Delete</button>
        </div>
            `).join('');

    // Render Applications
    const appList = document.getElementById('applicationsList');
    appList.innerHTML = applications.map(app => `
            <li style="padding: 0.75rem 0; border-bottom: 1px solid var(--border-color); display: flex; justify-content: space-between;">
            <span><strong>${app.student_name}</strong></span>
            <span style="color: var(--text-muted);">${app.internship_title}</span>
        </li>
            `).join('');
}

async function postInternship(e) {
    e.preventDefault();
    const user = checkAuth();
    const title = document.getElementById('internshipTitle').value;
    const description = document.getElementById('internshipDesc').value;

    const response = await fetch(`${API_URL}/internships`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, company_id: user.id })
    });

    if (response.ok) {
        alert('Internship posted!');
        document.getElementById('postInternshipForm').reset();
        loadCompanyDashboard();
    } else {
        alert('Failed to post internship.');
    }
}

// --- Events Page (Competitions, Hackathons, Events) ---

async function loadEvents(category) {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user) {
        const userNameEl = document.getElementById('userName');
        if (userNameEl) userNameEl.innerText = user.name;
        addStudentHomeTab();
    }

    const response = await fetch(`${API_URL}/events?category=${category}`);
    const events = await response.json();

    const list = document.getElementById('eventsList');
    list.innerHTML = '';

    if (events.length === 0) {
        list.innerHTML = '<p style="color:var(--text-muted);">No events found in this category.</p>';
        return;
    }

    events.forEach(event => {
        list.innerHTML += `
        <div class="card">
                <div style="display:flex; justify-content:space-between; align-items:start; margin-bottom:1rem;">
                    <div>
                        <span class="badge badge-blue">${event.category || 'Event'}</span>
                        <h3 style="margin-top:0.5rem;">${event.title}</h3>
                    </div>
                    <div style="text-align:right;">
                        <span style="font-size:0.9rem; color:var(--primary-color); font-weight:600;">${event.date}</span>
                    </div>
                </div>
                <p style="color:var(--text-muted); margin-bottom:1.5rem;">${event.description}</p>
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <div style="display:flex; align-items:center; gap:0.5rem;">
                        <div style="width:24px; height:24px; background:var(--surface-hover); border-radius:50%;"></div>
                        <span style="font-size:0.9rem; color:var(--text-muted);">${event.college_name}</span>
                    </div>
                    <button class="btn btn-primary" onclick="registerForEvent(${event.id})">Register</button>
                </div>
            </div>
            `;
    });
}

async function registerForEvent(eventId) {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
        alert("Please login to register.");
        window.location.href = 'login.html';
        return;
    }
    if (user.role !== 'student') {
        alert("Only students can register.");
        return;
    }

    const response = await fetch(`${API_URL}/register-event`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ student_id: user.id, event_id: eventId })
    });

    if (response.ok) {
        const data = await response.json();
        if (data.badgeAwarded) {
            showBadgeCelebration(data.badge);
        } else {
            alert("Registered successfully!");
        }
    } else {
        alert("Registration failed.");
    }
}

// --- Internships Page ---

async function loadInternshipsPage() {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user) {
        const userNameEl = document.getElementById('userName');
        if (userNameEl) userNameEl.innerText = user.name;
        addStudentHomeTab();
    }

    const response = await fetch(`${API_URL}/internships`);
    const internships = await response.json();

    const list = document.getElementById('internshipsList');
    list.innerHTML = '';

    if (internships.length === 0) {
        list.innerHTML = '<p style="color:var(--text-muted);">No internships found.</p>';
        return;
    }

    internships.forEach(internship => {
        list.innerHTML += `
        <div class="card">
                <div style="display:flex; justify-content:space-between; align-items:start; margin-bottom:1rem;">
                    <div>
                        <span class="badge badge-purple">Internship</span>
                        <h3 style="margin-top:0.5rem;">${internship.title}</h3>
                    </div>
                </div>
                <p style="color:var(--text-muted); margin-bottom:1.5rem;">${internship.description}</p>
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <div style="display:flex; align-items:center; gap:0.5rem;">
                        <div style="width:24px; height:24px; background:var(--surface-hover); border-radius:50%;"></div>
                        <span style="font-size:0.9rem; color:var(--text-muted);">${internship.company_name}</span>
                    </div>
                    <button class="btn btn-secondary" onclick="applyForInternship(${internship.id})">Apply Now</button>
                </div>
            </div>
            `;
    });
}

async function applyForInternship(internshipId) {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
        alert("Please login to apply.");
        window.location.href = 'login.html';
        return;
    }
    if (user.role !== 'student') {
        alert("Only students can apply.");
        return;
    }

    const response = await fetch(`${API_URL}/apply-internship`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ student_id: user.id, internship_id: internshipId })
    });

    if (response.ok) {
        const data = await response.json();
        if (data.badgeAwarded) {
            showBadgeCelebration(data.badge);
        } else {
            alert("Applied successfully!");
        }
    } else {
        alert("Application failed.");
    }
}

// --- Profile Functions ---
async function loadProfile() {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    document.getElementById('userName').textContent = user.name;
    document.getElementById('profileInitial').textContent = user.name.charAt(0).toUpperCase();
    document.getElementById('profileName').textContent = user.name;
    document.getElementById('profileRole').textContent = user.role;

    try {
        const response = await fetch(`/api/users/${user.id}`);
        if (response.ok) {
            const userData = await response.json();
            document.getElementById('profileNameInput').value = userData.name;
            document.getElementById('profileAbout').value = userData.about || '';
            document.getElementById('profileSkills').value = userData.skills ? JSON.parse(userData.skills).join(', ') : '';

            if (userData.profile_picture_path) {
                document.getElementById('profilePicturePreview').src = userData.profile_picture_path;
                document.getElementById('profilePicturePreview').style.display = 'block';
                document.getElementById('profileInitial').style.display = 'none';
            }

            if (userData.resume_path) {
                document.getElementById('currentResume').innerHTML = `Current Resume: <a href="${userData.resume_path}" target="_blank">View PDF</a>`;
            }

            if (userData.certificates_path) {
                document.getElementById('currentCertificates').innerHTML = `Current Certificates: <a href="${userData.certificates_path}" target="_blank">View PDF</a>`;
            }

            // Load dynamic fields
            const experience = userData.experience ? JSON.parse(userData.experience) : [];
            experience.forEach(exp => addExperienceField(exp));

            const education = userData.education ? JSON.parse(userData.education) : [];
            education.forEach(edu => addEducationField(edu));

            const achievements = userData.achievements ? JSON.parse(userData.achievements) : [];
            achievements.forEach(ach => addAchievementField(ach));

            const socialLinks = userData.social_links ? JSON.parse(userData.social_links) : [];
            socialLinks.forEach(link => addSocialLinkField(link));
        }
    } catch (error) {
        console.error('Error loading profile:', error);
    }
}

async function updateProfile(event) {
    event.preventDefault();
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) return;

    const formData = new FormData();
    formData.append('id', user.id);
    formData.append('name', document.getElementById('profileNameInput').value);
    formData.append('about', document.getElementById('profileAbout').value);

    const password = document.getElementById('profilePassword').value;
    if (password) {
        formData.append('password', password);
    }

    const skills = document.getElementById('profileSkills').value.split(',').map(s => s.trim()).filter(s => s);
    formData.append('skills', JSON.stringify(skills));

    // Collect dynamic fields
    const experience = Array.from(document.querySelectorAll('.experience-item')).map(item => ({
        title: item.querySelector('.exp-title').value,
        company: item.querySelector('.exp-company').value,
        year: item.querySelector('.exp-year').value,
        desc: item.querySelector('.exp-desc').value
    }));
    formData.append('experience', JSON.stringify(experience));

    const education = Array.from(document.querySelectorAll('.education-item')).map(item => ({
        degree: item.querySelector('.edu-degree').value,
        institution: item.querySelector('.edu-institution').value,
        year: item.querySelector('.edu-year').value
    }));
    formData.append('education', JSON.stringify(education));

    const achievements = Array.from(document.querySelectorAll('.achievement-item')).map(item => item.querySelector('input').value).filter(val => val);
    formData.append('achievements', JSON.stringify(achievements));

    const socialLinks = Array.from(document.querySelectorAll('.social-link-item')).map(item => ({
        platform: item.querySelector('.social-platform').value,
        url: item.querySelector('.social-url').value
    }));
    formData.append('social_links', JSON.stringify(socialLinks));

    // Files
    const resumeFile = document.getElementById('profileResume').files[0];
    if (resumeFile) {
        formData.append('resume', resumeFile);
    }

    const certificatesFile = document.getElementById('profileCertificates').files[0];
    if (certificatesFile) {
        formData.append('certificates', certificatesFile);
    }

    const profilePictureFile = document.getElementById('profilePictureInput').files[0];
    if (profilePictureFile) {
        formData.append('profile_picture', profilePictureFile);
    }

    try {
        const response = await fetch('/api/profile/update', {
            method: 'POST',
            body: formData
        });

        if (response.ok) {
            const result = await response.json();
            alert(result.message);

            // Update local storage name if changed
            user.name = document.getElementById('profileNameInput').value;
            localStorage.setItem('user', JSON.stringify(user));

            loadProfile(); // Reload to show updated data
        } else {
            alert('Failed to update profile.');
        }
    } catch (error) {
        console.error('Error updating profile:', error);
        alert('An error occurred.');
    }
}

// Dynamic Field Helpers
function addExperienceField(data = {}) {
    const container = document.getElementById('experienceContainer');
    const div = document.createElement('div');
    div.className = 'experience-item card';
    div.style.marginBottom = '1rem';
    div.style.padding = '1rem';
    div.innerHTML = `
        <div class="form-group"><label>Job Title</label><input type="text" class="exp-title" value="${data.title || ''}" required></div>
        <div class="form-group"><label>Company</label><input type="text" class="exp-company" value="${data.company || ''}" required></div>
        <div class="form-group"><label>Year</label><input type="text" class="exp-year" value="${data.year || ''}" placeholder="e.g. 2022 - Present"></div>
        <div class="form-group"><label>Description</label><textarea class="exp-desc" rows="2">${data.desc || ''}</textarea></div>
        <button type="button" class="btn btn-outline" onclick="this.parentElement.remove()" style="color: var(--error-color); border-color: var(--error-color); font-size: 0.8rem;">Remove</button>
    `;
    container.appendChild(div);
}

function addEducationField(data = {}) {
    const container = document.getElementById('educationContainer');
    const div = document.createElement('div');
    div.className = 'education-item card';
    div.style.marginBottom = '1rem';
    div.style.padding = '1rem';
    div.innerHTML = `
            <div class="form-group"><label>Degree</label><input type="text" class="edu-degree" value="${data.degree || ''}" required></div>
        <div class="form-group"><label>Institution</label><input type="text" class="edu-institution" value="${data.institution || ''}" required></div>
        <div class="form-group"><label>Year</label><input type="text" class="edu-year" value="${data.year || ''}" placeholder="e.g. 2020 - 2024"></div>
        <button type="button" class="btn btn-outline" onclick="this.parentElement.remove()" style="color: var(--error-color); border-color: var(--error-color); font-size: 0.8rem;">Remove</button>
    `;
    container.appendChild(div);
}

function addAchievementField(data = '') {
    const container = document.getElementById('achievementsContainer');
    const div = document.createElement('div');
    div.className = 'achievement-item';
    div.style.marginBottom = '0.5rem';
    div.style.display = 'flex';
    div.style.gap = '0.5rem';
    div.innerHTML = `
            <input type="text" value="${data}" placeholder="e.g. Won 1st place in Hackathon" style="flex: 1;">
            <button type="button" class="btn btn-outline" onclick="this.parentElement.remove()" style="color: var(--error-color); border-color: var(--error-color);">X</button>
    `;
    container.appendChild(div);
}

function addSocialLinkField(data = {}) {
    const container = document.getElementById('socialLinksContainer');
    const div = document.createElement('div');
    div.className = 'social-link-item';
    div.style.marginBottom = '0.5rem';
    div.style.display = 'flex';
    div.style.gap = '0.5rem';
    div.innerHTML = `
            <select class="social-platform" style="width: 120px;">
            <option value="LinkedIn" ${data.platform === 'LinkedIn' ? 'selected' : ''}>LinkedIn</option>
            <option value="GitHub" ${data.platform === 'GitHub' ? 'selected' : ''}>GitHub</option>
            <option value="Twitter" ${data.platform === 'Twitter' ? 'selected' : ''}>Twitter</option>
            <option value="Portfolio" ${data.platform === 'Portfolio' ? 'selected' : ''}>Portfolio</option>
            <option value="Other" ${data.platform === 'Other' ? 'selected' : ''}>Other</option>
        </select>
            <input type="url" class="social-url" value="${data.url || ''}" placeholder="https://..." style="flex: 1;">
                <button type="button" class="btn btn-outline" onclick="this.parentElement.remove()" style="color: var(--error-color); border-color: var(--error-color);">X</button>
                `;
    container.appendChild(div);
}

function previewProfilePicture(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function (e) {
            document.getElementById('profilePicturePreview').src = e.target.result;
            document.getElementById('profilePicturePreview').style.display = 'block';
            document.getElementById('profileInitial').style.display = 'none';
        }
        reader.readAsDataURL(file);
    }
}
function addStudentHomeTab() {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user && user.role === 'student') {
        const navLinks = document.querySelector('.nav-links');
        if (navLinks && !document.getElementById('nav-home-link')) {
            const homeLink = document.createElement('a');
            homeLink.href = 'dashboard_student.html';
            homeLink.className = 'nav-item';
            homeLink.id = 'nav-home-link';
            homeLink.innerText = 'Home';
            navLinks.insertBefore(homeLink, navLinks.firstChild);
        }
    }
}

async function deleteEvent(id) {
    if (!confirm("Are you sure you want to delete this event? This action cannot be undone.")) return;

    const response = await fetch(`${API_URL}/events/${id}`, {
        method: 'DELETE'
    });

    if (response.ok) {
        alert("Event deleted successfully.");
        loadCollegeDashboard();
    } else {
        alert("Failed to delete event.");
    }
}

async function deleteInternship(id) {
    if (!confirm("Are you sure you want to delete this internship? This action cannot be undone.")) return;

    const response = await fetch(`${API_URL}/internships/${id}`, {
        method: 'DELETE'
    });

    if (response.ok) {
        alert("Internship deleted successfully.");
        loadCompanyDashboard();
    } else {
        alert("Failed to delete internship.");
    }
}

// --- Badge Celebration ---
function showBadgeCelebration(badge) {
    // Create modal elements
    const modalOverlay = document.createElement('div');
    modalOverlay.id = 'badgeCelebrationModal';
    modalOverlay.style.position = 'fixed';
    modalOverlay.style.top = '0';
    modalOverlay.style.left = '0';
    modalOverlay.style.width = '100%';
    modalOverlay.style.height = '100%';
    modalOverlay.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
    modalOverlay.style.display = 'flex';
    modalOverlay.style.justifyContent = 'center';
    modalOverlay.style.alignItems = 'center';
    modalOverlay.style.zIndex = '1000';
    modalOverlay.style.backdropFilter = 'blur(5px)';
    modalOverlay.style.opacity = '0';
    modalOverlay.style.transition = 'opacity 0.3s ease';

    const modalContent = document.createElement('div');
    modalContent.style.backgroundColor = 'var(--card-bg)';
    modalContent.style.padding = '2rem';
    modalContent.style.borderRadius = '16px';
    modalContent.style.textAlign = 'center';
    modalContent.style.maxWidth = '400px';
    modalContent.style.boxShadow = '0 10px 25px rgba(0,0,0,0.5)';
    modalContent.style.transform = 'scale(0.8)';
    modalContent.style.transition = 'transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
    modalContent.style.border = '1px solid var(--border-color)';

    modalContent.innerHTML = `
                <div style="font-size: 4rem; margin-bottom: 1rem; animation: bounce 1s infinite;">${badge.icon}</div>
                <h2 style="font-size: 1.5rem; margin-bottom: 0.5rem; color: var(--primary-color);">Congratulations!</h2>
                <p style="color: var(--text-muted); margin-bottom: 1.5rem;">You just earned the <strong>${badge.name}</strong> badge!</p>
                <button id="closeBadgeModal" class="btn btn-primary" style="width: 100%;">Awesome!</button>
                `;

    modalOverlay.appendChild(modalContent);
    document.body.appendChild(modalOverlay);

    // Animation entry
    requestAnimationFrame(() => {
        modalOverlay.style.opacity = '1';
        modalContent.style.transform = 'scale(1)';
    });

    // Close logic
    document.getElementById('closeBadgeModal').onclick = () => {
        modalOverlay.style.opacity = '0';
        modalContent.style.transform = 'scale(0.8)';
        setTimeout(() => {
            document.body.removeChild(modalOverlay);
            // Reload dashboard to show new badge
            if (typeof loadStudentDashboard === 'function') {
                loadStudentDashboard();
            }
        }, 300);
    };
}

// Add bounce animation style
const style = document.createElement('style');
style.innerHTML = `
    @keyframes bounce {
        0 %, 100 % { transform: translateY(0); }
        50% {transform: translateY(-10px); }
    }
`;
document.head.appendChild(style);

// --- AI Profile Enhancer ---
async function enhanceProfile() {
    alert("Starting AI Analysis...");
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
        alert("User not logged in!");
        return;
    }

    // Gather current form data
    const about = document.getElementById('profileAbout').value;
    const skills = document.getElementById('profileSkills').value;

    // Gather experience and education from DOM
    const experienceInputs = document.querySelectorAll('#experienceContainer input, #experienceContainer textarea');
    let experience = "";
    experienceInputs.forEach(input => experience += input.value + " ");

    const educationInputs = document.querySelectorAll('#educationContainer input, #educationContainer textarea');
    let education = "";
    educationInputs.forEach(input => education += input.value + " ");

    const btn = document.getElementById('enhanceProfileBtn');
    const originalText = btn.innerHTML;
    btn.innerHTML = '✨ Analyzing...';
    btn.disabled = true;

    try {
        alert("Sending request to server...");
        const response = await fetch(`${API_URL}/enhance-profile`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ about, skills, experience, education })
        });

        alert("Response received: " + response.status);

        if (response.ok) {
            const data = await response.json();

            const resultContainer = document.getElementById('aiAnalysisResult');
            const scoreDisplay = document.getElementById('aiScore');
            const suggestionsContainer = document.getElementById('aiSuggestions');

            resultContainer.style.display = 'block';
            scoreDisplay.innerText = `${data.score}/100`;

            // Color code the score
            if (data.score >= 80) scoreDisplay.style.color = 'var(--success-color)';
            else if (data.score >= 50) scoreDisplay.style.color = 'var(--warning-color, #f59e0b)';
            else scoreDisplay.style.color = 'var(--error-color)';

            suggestionsContainer.innerHTML = '';
            if (data.suggestions.length === 0) {
                suggestionsContainer.innerHTML = '<div style="color: var(--success-color); font-weight: 500;">Great job! Your profile looks strong.</div>';
            } else {
                data.suggestions.forEach(s => {
                    const div = document.createElement('div');
                    div.style.padding = '0.75rem';
                    div.style.backgroundColor = 'var(--surface-color)';
                    div.style.borderRadius = '8px';
                    div.style.borderLeft = '3px solid var(--secondary-color)';
                    div.innerHTML = `<strong>${s.field.charAt(0).toUpperCase() + s.field.slice(1)}:</strong> ${s.message}`;
                    suggestionsContainer.appendChild(div);
                });
            }
        } else {
            alert("Server returned error: " + response.statusText);
        }
    } catch (error) {
        console.error("Error enhancing profile:", error);
        alert("Failed to analyze profile: " + error.message);
    } finally {
        btn.innerHTML = originalText;
        btn.disabled = false;
    }
}

// Attach event listener when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const enhanceBtn = document.getElementById('enhanceProfileBtn');
    if (enhanceBtn) {
        enhanceBtn.addEventListener('click', enhanceProfile);
    }
});

// --- Automated Resume Builder ---
async function generateResume() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    // Fetch data from DOM
    const name = document.getElementById('profileNameInput').value || "Your Name";
    const about = document.getElementById('profileAbout').value || "";
    const skills = document.getElementById('profileSkills').value || "";

    // Experience
    const experienceItems = Array.from(document.querySelectorAll('.experience-item')).map(item => ({
        title: item.querySelector('.exp-title').value,
        company: item.querySelector('.exp-company').value,
        year: item.querySelector('.exp-year').value,
        desc: item.querySelector('.exp-desc').value
    }));

    // Education
    const educationItems = Array.from(document.querySelectorAll('.education-item')).map(item => ({
        degree: item.querySelector('.edu-degree').value,
        institution: item.querySelector('.edu-institution').value,
        year: item.querySelector('.edu-year').value
    }));

    // Achievements
    const achievements = Array.from(document.querySelectorAll('.achievement-item')).map(item => item.querySelector('input').value).filter(val => val);

    // Social Links
    const socialLinks = Array.from(document.querySelectorAll('.social-link-item')).map(item => ({
        platform: item.querySelector('.social-platform').value,
        url: item.querySelector('.social-url').value
    }));

    let yPos = 20;

    // Header
    doc.setFontSize(22);
    doc.setTextColor(40, 40, 40);
    doc.text(name, 20, yPos);
    yPos += 10;

    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.text("Student", 20, yPos);
    yPos += 15;

    // Line separator
    doc.setDrawColor(200, 200, 200);
    doc.line(20, yPos, 190, yPos);
    yPos += 10;

    // About
    if (about) {
        doc.setFontSize(16);
        doc.setTextColor(0, 0, 0);
        doc.text("About", 20, yPos);
        yPos += 8;
        doc.setFontSize(11);
        doc.setTextColor(60, 60, 60);
        const splitAbout = doc.splitTextToSize(about, 170);
        doc.text(splitAbout, 20, yPos);
        yPos += (splitAbout.length * 5) + 10;
    }

    // Skills
    if (skills) {
        doc.setFontSize(16);
        doc.setTextColor(0, 0, 0);
        doc.text("Skills", 20, yPos);
        yPos += 8;
        doc.setFontSize(11);
        doc.setTextColor(60, 60, 60);
        doc.text(skills, 20, yPos);
        yPos += 15;
    }

    // Experience
    if (experienceItems.length > 0) {
        doc.setFontSize(16);
        doc.setTextColor(0, 0, 0);
        doc.text("Experience", 20, yPos);
        yPos += 10;

        experienceItems.forEach(exp => {
            doc.setFontSize(12);
            doc.setTextColor(40, 40, 40);
            doc.text(`${exp.title} at ${exp.company}`, 20, yPos);
            doc.setFontSize(10);
            doc.setTextColor(100, 100, 100);
            doc.text(exp.year, 190, yPos, { align: 'right' });
            yPos += 6;

            if (exp.desc) {
                doc.setFontSize(10);
                doc.setTextColor(80, 80, 80);
                const splitDesc = doc.splitTextToSize(exp.desc, 170);
                doc.text(splitDesc, 20, yPos);
                yPos += (splitDesc.length * 4) + 8;
            } else {
                yPos += 4;
            }
        });
        yPos += 5;
    }

    // Education
    if (educationItems.length > 0) {
        // Check for page break
        if (yPos > 250) { doc.addPage(); yPos = 20; }

        doc.setFontSize(16);
        doc.setTextColor(0, 0, 0);
        doc.text("Education", 20, yPos);
        yPos += 10;

        educationItems.forEach(edu => {
            doc.setFontSize(12);
            doc.setTextColor(40, 40, 40);
            doc.text(edu.degree, 20, yPos);
            doc.setFontSize(10);
            doc.setTextColor(100, 100, 100);
            doc.text(edu.year, 190, yPos, { align: 'right' });
            yPos += 6;
            doc.text(edu.institution, 20, yPos);
            yPos += 10;
        });
        yPos += 5;
    }

    // Achievements
    if (achievements.length > 0) {
        if (yPos > 250) { doc.addPage(); yPos = 20; }

        doc.setFontSize(16);
        doc.setTextColor(0, 0, 0);
        doc.text("Achievements", 20, yPos);
        yPos += 10;

        achievements.forEach(ach => {
            doc.setFontSize(11);
            doc.setTextColor(60, 60, 60);
            doc.text(`• ${ach}`, 25, yPos);
            yPos += 7;
        });
        yPos += 5;
    }

    // Social Links
    if (socialLinks.length > 0) {
        if (yPos > 250) { doc.addPage(); yPos = 20; }

        doc.setFontSize(16);
        doc.setTextColor(0, 0, 0);
        doc.text("Links", 20, yPos);
        yPos += 10;

        socialLinks.forEach(link => {
            doc.setFontSize(11);
            doc.setTextColor(0, 0, 255);
            doc.textWithLink(`${link.platform}: ${link.url}`, 20, yPos, { url: link.url });
            yPos += 7;
        });
    }

    doc.save('resume.pdf');
}

// --- AI Recommendations ---
async function loadRecommendations() {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'student') return;

    const section = document.getElementById('recommendationsSection');
    const container = document.getElementById('recommendationsContainer');
    if (!section || !container) return;

    try {
        const response = await fetch(`${API_URL}/recommendations/${user.id}`);
        if (response.ok) {
            const recommendations = await response.json();

            if (recommendations.length > 0) {
                section.style.display = 'block';
                container.innerHTML = ''; // Clear previous

                recommendations.forEach(rec => {
                    const item = rec.data;
                    const isEvent = rec.type === 'event';

                    const card = document.createElement('div');
                    card.className = 'card';
                    card.style.borderLeft = '4px solid var(--primary-color)';
                    card.innerHTML = `
                <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 0.5rem;">
                    <span class="badge badge-blue" style="font-size: 0.7rem;">${Math.round(rec.score)}% Match</span>
                    <span style="font-size: 0.8rem; color: var(--text-muted);">${isEvent ? 'Event' : 'Internship'}</span>
                </div>
                <h4 style="margin-bottom: 0.5rem;">${item.title}</h4>
                <p style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 1rem; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">${item.description}</p>
                <button class="btn btn-outline" style="width: 100%; font-size: 0.85rem;" onclick="${isEvent ? `registerForEvent(${item.id})` : `applyForInternship(${item.id})`}">
                    ${isEvent ? 'Register Now' : 'Apply Now'}
                </button>
                `;
                    container.appendChild(card);
                });
            } else {
                section.style.display = 'none';
            }
        }
    } catch (error) {
        console.error("Error loading recommendations:", error);
    }
}
