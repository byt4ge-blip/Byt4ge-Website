// ===================================
// Main Page JavaScript - Premium Animations
// ===================================

// Navbar scroll effect
const mainNav = document.getElementById('mainNav');
let lastScroll = 0;

if (mainNav) {
    window.addEventListener('scroll', () => {
        const currentScroll = window.scrollY;

        if (currentScroll > 50) {
            mainNav.classList.add('scrolled');
        } else {
            mainNav.classList.remove('scrolled');
        }

        lastScroll = currentScroll;
    });
}

// Smooth scroll for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');

        if (href === '#' || href === '') {
            e.preventDefault();
            return;
        }

        const target = document.querySelector(href);
        if (target) {
            e.preventDefault();
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Mobile menu toggle
const mobileToggle = document.getElementById('mobileToggle');
const navLinks = document.querySelector('.nav-links');

if (mobileToggle && navLinks) {
    mobileToggle.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        mobileToggle.classList.toggle('active');
    });
}

// ===================================
// Premium Scroll Reveal Animations
// ===================================

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
            revealObserver.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.1,
    rootMargin: '0px 0px -80px 0px'
});

// Observe all reveal elements
document.querySelectorAll('.reveal, .reveal-scale').forEach(el => {
    revealObserver.observe(el);
});

// ===================================
// Staggered Grid/List Animations
// ===================================

function staggerAnimation(container, itemSelector, delay = 100) {
    const items = container.querySelectorAll(itemSelector);

    const staggerObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const items = entry.target.querySelectorAll(itemSelector);
                items.forEach((item, index) => {
                    setTimeout(() => {
                        item.classList.add('active');
                    }, index * delay);
                });
                staggerObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    staggerObserver.observe(container);
}

// Apply staggered animations
const servicesGrid = document.querySelector('.services-grid');
if (servicesGrid) {
    staggerAnimation(servicesGrid, '.service-card-main', 150);
}

const heroStats = document.querySelector('.hero-stats');
if (heroStats) {
    staggerAnimation(heroStats, '.stat-item', 100);
}

const workGrid = document.querySelector('.work-grid-animated');
if (workGrid) {
    staggerAnimation(workGrid, '.work-item-animated', 150);
}

const teamGrid = document.querySelector('.team-grid');
if (teamGrid) {
    staggerAnimation(teamGrid, '.stagger-item', 150);
}

// ===================================
// Parallax Scrolling for Background Elements
// ===================================

let ticking = false;

function updateParallax() {
    const scrolled = window.scrollY;

    // Parallax for gradient spheres
    const spheres = document.querySelectorAll('.gradient-sphere');
    spheres.forEach((sphere, index) => {
        const speed = 0.15 + (index * 0.05); // Slower, more subtle
        const yPos = scrolled * speed;
        sphere.style.transform = `translate3d(0, ${yPos}px, 0)`;
    });

    // Parallax for hero content (slower than background)
    const heroContent = document.querySelector('.hero-content-wrapper');
    if (heroContent && scrolled < window.innerHeight) {
        const yPos = scrolled * 0.3;
        heroContent.style.transform = `translate3d(0, ${yPos}px, 0)`;
    }

    ticking = false;
}

window.addEventListener('scroll', () => {
    if (!ticking) {
        requestAnimationFrame(updateParallax);
        ticking = true;
    }
});

// ===================================
// Hero Section Intro Animation
// ===================================

window.addEventListener('load', () => {
    // Scroll to top
    setTimeout(() => {
        window.scrollTo(0, 0);
    }, 10);

    // Trigger hero animations
    setTimeout(() => {
        const heroBadge = document.querySelector('.hero-badge');
        const titleLines = document.querySelectorAll('.title-line');
        const heroSubtitle = document.querySelector('.hero-subtitle');
        const heroCta = document.querySelector('.hero-cta');
        const heroStatsEl = document.querySelector('.hero-stats');

        if (heroBadge) heroBadge.style.opacity = '1';

        titleLines.forEach((line, index) => {
            setTimeout(() => {
                line.style.opacity = '1';
                line.style.transform = 'translateY(0)';
            }, 200 + (index * 150));
        });

        if (heroSubtitle) {
            setTimeout(() => {
                heroSubtitle.style.opacity = '1';
                heroSubtitle.style.transform = 'translateY(0)';
            }, 500);
        }

        if (heroCta) {
            setTimeout(() => {
                heroCta.style.opacity = '1';
                heroCta.style.transform = 'translateY(0)';
            }, 700);
        }

        if (heroStatsEl) {
            setTimeout(() => {
                heroStatsEl.style.opacity = '1';
                heroStatsEl.style.transform = 'translateY(0)';
            }, 900);
        }
    }, 100);
});

// ===================================
// Stats Counter Animation
// ===================================

function animateCounter(element, target, duration = 2000) {
    let start = 0;
    const increment = target / (duration / 16);

    const timer = setInterval(() => {
        start += increment;
        if (start >= target) {
            element.textContent = target + (element.dataset.suffix || '');
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(start) + (element.dataset.suffix || '');
        }
    }, 16);
}

const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting && !entry.target.classList.contains('animated')) {
            entry.target.classList.add('animated');
            const statNumbers = entry.target.querySelectorAll('.stat-number');

            statNumbers.forEach((stat, index) => {
                const text = stat.textContent;
                let target = parseInt(text.replace(/[^0-9]/g, ''));

                if (text.includes('+')) {
                    stat.dataset.suffix = '+';
                } else if (text.includes('%')) {
                    stat.dataset.suffix = '%';
                }

                setTimeout(() => {
                    animateCounter(stat, target, 2000);
                }, index * 150);
            });
        }
    });
}, { threshold: 0.5 });

if (heroStats) {
    statsObserver.observe(heroStats);
}

// ===================================
// Scroll Restoration
// ===================================

if (history.scrollRestoration) {
    history.scrollRestoration = 'manual';
}

// ===================================
// Service Link Arrow Animation
// ===================================

document.querySelectorAll('.service-link').forEach(link => {
    link.addEventListener('mouseenter', function () {
        const svg = this.querySelector('svg');
        if (svg) {
            svg.style.transform = 'translateX(4px)';
        }
    });

    link.addEventListener('mouseleave', function () {
        const svg = this.querySelector('svg');
        if (svg) {
            svg.style.transform = 'translateX(0)';
        }
    });
});

// ===================================
// Contact Form Handling
// ===================================

const contactForm = document.getElementById('mainContactForm');
if (contactForm) {
    contactForm.addEventListener('submit', async function (e) {
        e.preventDefault();

        // Get form data
        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const phone = document.getElementById('phone').value;
        const service = document.getElementById('service').value;
        const message = document.getElementById('message').value;

        const newMessage = {
            name: name,
            email: email,
            phone: phone,
            service: service,
            message: message,
            source: 'Collaboration'
        };

        // Save to Supabase messages table
        const { error } = await supabase
            .from('messages')
            .insert([newMessage]);

        if (error) {
            console.error('Supabase Error:', error);
            alert('Error sending message: ' + error.message);
            return;
        }

        // Show success animation
        const submitBtn = contactForm.querySelector('.btn-submit');
        submitBtn.classList.add('success');

        // Reset form after 3 seconds
        setTimeout(() => {
            contactForm.reset();
            submitBtn.classList.remove('success');
        }, 3000);
    });
}

console.log('✨ Byt4ge Main Page - Premium Animations Loaded!');
