document.addEventListener('DOMContentLoaded', () => {
    // Navigation scroll effect
    const navbar = document.getElementById('navbar');
    const navLinks = document.querySelectorAll('.nav-link');
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    const navLinksContainer = document.querySelector('.nav-links');

    window.addEventListener('scroll', () => {
        if (navbar) {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        }

        // Active link on scroll
        let current = '';
        const sections = document.querySelectorAll('section');
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            if (window.scrollY >= sectionTop - 100) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href').includes(current)) {
                link.classList.add('active');
            }
        });
    });

    // Mobile Menu Toggle
    if (mobileMenuToggle && navLinksContainer) {
        mobileMenuToggle.addEventListener('click', () => {
            navLinksContainer.classList.toggle('active');
            mobileMenuToggle.classList.toggle('active');
        });
    }


    // Smooth scroll for nav links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                if (navLinksContainer && navLinksContainer.classList.contains('active')) {
                    navLinksContainer.classList.remove('active');
                    if (mobileMenuToggle) mobileMenuToggle.classList.remove('active');
                }

                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });

    // Initialize Jobs
    renderJobs();
    checkIntendedJob();

    // Supabase Auth Listener for UI updates
    supabase.auth.onAuthStateChange((event, session) => {
        const navActions = document.getElementById('navActions');
        const navDashboard = document.getElementById('navDashboard');
        const dashboardLink = document.getElementById('dashboardLink');
        const dashboardText = document.getElementById('dashboardText');

        if (session && navActions && navDashboard) {
            navActions.style.display = 'none';
            navDashboard.style.display = 'flex';

            // Check profile for admin role
            checkAdminRole(session.user.id, dashboardLink, dashboardText);
        } else if (navActions && navDashboard) {
            navActions.style.display = 'flex';
            navDashboard.style.display = 'none';
        }
    });
});

async function checkAdminRole(userId, link, text) {
    // Get current session for email bypass check
    const { data: { session } } = await supabase.auth.getSession();
    const userEmail = session?.user?.email?.toLowerCase() || '';
    const isAdminEmail = userEmail === 'byt4ge@gmail.com' || userEmail === 'by4ge@gmail.com';

    if (isAdminEmail) {
        if (link) link.href = 'admin-dashboard.html';
        if (text) text.innerText = 'Admin Panel';
        return;
    }

    const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', userId)
        .single();

    if (profile && profile.role === 'admin') {
        if (link) link.href = 'admin-dashboard.html';
        if (text) text.innerText = 'Admin Panel';
    } else {
        if (link) link.href = 'dashboard.html';
        if (text) text.innerText = 'Dashboard';
    }
}

async function renderJobs() {
    // Fetch jobs from Supabase
    const { data: jobs, error } = await supabase
        .from('jobs')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error loading jobs from Supabase:', error);
        return;
    }

    const homeGrid = document.querySelector('#jobs .services-grid');
    const allJobsGrids = {
        'entry-level': document.querySelector('#entry-level .services-grid'),
        'experienced': document.querySelector('#experienced .services-grid'),
        'leadership': document.querySelector('#leadership .services-grid')
    };

    if (!jobs || jobs.length === 0) {
        // Handle empty state
        if (homeGrid) homeGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #666;">No openings available right now.</p>';
        return;
    }

    // Populate Home Page (First 3 jobs)
    if (homeGrid) {
        homeGrid.innerHTML = jobs.slice(0, 3).map(j => `
            <div class="service-card reveal">
                <div class="service-header" style="justify-content: center; text-align: center; flex-direction: column;">
                    <h3>${j.title}</h3>
                </div>
                <p style="text-align: center;">${j.description}</p>
                <div style="font-size: 0.8rem; color: #666; margin-top: 0.5rem; text-align: center;">📍 ${j.location}</div>
                <button class="btn btn-primary" style="margin-top: 1.5rem; width: auto; padding: 0.75rem 2rem; margin-left: auto; margin-right: auto; display: block;"
                    onclick="applyForJob('${j.id}', '${j.title}')">Apply Now</button>
            </div>
        `).join('');
    }

    // Populate All Jobs Page
    Object.keys(allJobsGrids).forEach(cat => {
        const grid = allJobsGrids[cat];
        if (grid) {
            const catJobs = jobs.filter(j => j.category === cat);
            grid.innerHTML = catJobs.length > 0 ? catJobs.map(j => {
                const typeColor = j.type === 'Full-time' ? '#059669' : j.type === 'Part-time' ? '#ea580c' : '#7c3aed';
                return `
                <div class="service-card">
                    <div class="service-header" style="justify-content: center; text-align: center; flex-direction: column;">
                        ${j.type ? `<div style="margin-bottom: 0.5rem;"><span style="display: inline-block; padding: 0.15rem 0.5rem; background: #f9fafb; color: ${typeColor}; border-radius: 2rem; font-size: 0.7rem; font-weight: 500; border: 1px solid #e5e7eb;">⏱ ${j.type}</span></div>` : ''}
                        <h3>${j.title}</h3>
                    </div>
                    <p style="text-align: center;">${j.description}</p>
                    <div style="font-size: 0.8rem; color: #666; margin-top: 0.5rem; text-align: center;">📍 ${j.location}</div>
                    <button class="btn btn-primary" style="margin-top: 1.5rem; width: auto; padding: 0.75rem 2rem; margin-left: auto; margin-right: auto; display: block;"
                        onclick="applyForJob('${j.id}', '${j.title}')">Apply Now</button>
                </div>
            `;
            }).join('') : '<p style="grid-column: 1/-1; text-align: center; color: #666;">No roles available in this category.</p>';
        }
    });
}

function getJobIcon(cat) {
    if (cat === 'entry-level') return '🌱';
    if (cat === 'experienced') return '👨‍💻';
    if (cat === 'leadership') return '👔';
    return '🚀';
}

function isProfileComplete(candidate) {
    if (!candidate) return false;
    const hasName = !!candidate.full_name;
    const hasEmail = !!candidate.email;
    const hasPhone = !!candidate.phone && candidate.phone.trim() !== '';
    const hasExperience = !!candidate.experience &&
        candidate.experience.includes('EDUCATION:') &&
        candidate.experience.length > 50; // Basic check for content
    const hasSkills = Array.isArray(candidate.skills) && candidate.skills.length > 0;

    return hasName && hasEmail && hasPhone && hasExperience && hasSkills;
}

async function applyForJob(jobId, jobTitle) {
    localStorage.setItem('intendedJobId', jobId);
    localStorage.setItem('intendedJobTitle', jobTitle);

    const { data: { session } } = await supabase.auth.getSession();

    if (session) {
        const user = session.user;

        // Fetch candidate profile (the master record with status 'profile')
        const { data: profile, error } = await supabase
            .from('candidates')
            .select('*')
            .eq('user_id', user.id)
            .eq('status', 'profile')
            .maybeSingle();

        if (error || !isProfileComplete(profile)) {
            alert(`📝 Profile Incomplete!\n\nTo apply for ${jobTitle}, you must first fill out all mandatory fields in the Resume Builder (Education is required).`);
            window.location.href = 'resume-builder.html';
            return;
        }

        // Check if already applied via Supabase
        const { data: existingApp, error: appError } = await supabase
            .from('candidates')
            .select('id')
            .eq('user_id', user.id)
            .eq('job_id', jobId)
            .maybeSingle();

        if (existingApp) {
            alert(`You've already applied for ${jobTitle}. Check your dashboard for status.`);
            window.location.href = 'dashboard.html';
            return;
        }

        // Show Confirmation Modal with Profile Preview
        showApplicationConfirmation(jobId, jobTitle, profile);
    } else {
        alert(`Great choice! To apply for ${jobTitle}, please login and complete your professional profile.`);
        window.location.href = 'login.html';
    }
}

function showApplicationConfirmation(jobId, jobTitle, profile) {
    // Create Modal if not exists
    let modal = document.getElementById('applyConfirmModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'applyConfirmModal';
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 600px; width: 90%; max-height: 85vh; overflow-y: auto;">
                <div style="padding: 1.5rem; border-bottom: 1px solid #eee; display: flex; justify-content: space-between; align-items: center;">
                    <h2 style="font-size: 1.25rem;">Confirm Application: <span class="gradient-text">${jobTitle}</span></h2>
                    <span onclick="closeConfirmModal()" style="cursor: pointer; font-size: 1.5rem;">&times;</span>
                </div>
                <div id="confirmResumePreview" style="padding: 2rem; background: #fafafa;">
                    <!-- Resume Preview Content -->
                </div>
                <div style="padding: 1.5rem; border-top: 1px solid #eee; text-align: right; display: flex; justify-content: flex-end; gap: 1rem;">
                    <button class="btn btn-outline" onclick="closeConfirmModal()">Cancel</button>
                    <button class="btn btn-primary" id="finalSubmitBtn">Submit Application</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        // Add Styles
        const style = document.createElement('style');
        style.textContent = `
            .modal-overlay {
                position: fixed; top: 0; left: 0; width: 100%; height: 100%;
                background: rgba(0,0,0,0.5); display: none; align-items: center; justify-content: center; z-index: 9999;
            }
            .modal-content { background: white; border-radius: 12px; box-shadow: 0 20px 25px -5px rgba(0,0,0,0.1); }
        `;
        document.head.appendChild(style);
    }

    const previewContainer = document.getElementById('confirmResumePreview');
    if (profile) {
        previewContainer.innerHTML = `
            <div style="text-align: center; margin-bottom: 1.5rem;">
                <h3 style="font-size: 1.5rem; margin-bottom: 0.25rem;">${profile.full_name}</h3>
                <p style="color: #666;">${profile.email}</p>
            </div>
            <div style="text-align: center; padding: 1rem;">
                <p>We'll submit your application using your saved profile information.</p>
            </div>
        `;
    }

    modal.style.display = 'flex';

    document.getElementById('finalSubmitBtn').onclick = () => {
        submitFinalApplication(jobId, jobTitle, profile);
    };
}

function closeConfirmModal() {
    const modal = document.getElementById('applyConfirmModal');
    if (modal) modal.style.display = 'none';
}

async function submitFinalApplication(jobId, jobTitle, profile) {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    const newApplication = {
        user_id: session.user.id,
        job_id: jobId,
        job_title: jobTitle,
        full_name: profile.full_name,
        email: session.user.email,
        status: 'pending'
    };

    const { data, error } = await supabase
        .from('candidates')
        .insert([newApplication]);

    if (error) {
        alert('Error submitting application: ' + error.message);
        return;
    }

    alert(`Application for ${jobTitle} submitted successfully!`);
    window.location.href = 'dashboard.html';
}

function checkIntendedJob() {
    // This is called on index.html, but if we just came from resume-builder, 
    // it will handle the application. Resume builder already has logic but let's make it robust.
}
