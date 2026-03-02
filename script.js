
// =========================================
// LOADER & INITIAL ANIMATIONS
// =========================================
window.addEventListener('load', () => {
    const loader = document.getElementById('loader');
    const bar = document.querySelector('.bar-fill');

    // Simulate loading progress
    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.random() * 10;
        if (progress > 100) progress = 100;
        bar.style.width = `${progress}%`;

        if (progress === 100) {
            clearInterval(interval);
            setTimeout(() => {
                gsap.to(loader, {
                    opacity: 0,
                    duration: 1,
                    pointerEvents: 'none',
                    onComplete: initSiteAnimations
                });
            }, 500);
        }
    }, 100);
});

function initSiteAnimations() {
    document.body.classList.remove('loading');

    // Hero Animations
    const tl = gsap.timeline();
    tl.from('.hero-title', { opacity: 0, y: 50, duration: 1, ease: 'power4.out' })
        .from('.hero-subtitle', { opacity: 0, x: -20, duration: 0.8 }, '-=0.5')
        .from('.hero-desc', { opacity: 0, y: 20, duration: 0.8 }, '-=0.6')
        .from('.hero-btns', { opacity: 0, y: 20, duration: 0.8 }, '-=0.6')
        .from('.navbar', { y: -100, opacity: 0, duration: 1 }, '-=1');

    initScrollAnimations();
    typeWriterEffect();
    initHudLabels();
}

// =========================================
// THREE.JS BACKGROUND
// =========================================
const canvas = document.getElementById('bg-canvas');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);

// Particles
const particlesGeometry = new THREE.BufferGeometry();
const particlesCount = 2000;
const posArray = new Float32Array(particlesCount * 3);

for (let i = 0; i < particlesCount * 3; i++) {
    posArray[i] = (Math.random() - 0.5) * 15; // Spread
}

particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

// Material
const particlesMaterial = new THREE.PointsMaterial({
    size: 0.005,
    color: 0x00f5ff, // Cyan
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending
});

// Mesh
const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
scene.add(particlesMesh);

// Connecting Lines (Optional - heavy on performance, skipping for now to ensure smooth framerate)
// Instead using a geometric grid floor
const gridHelper = new THREE.GridHelper(30, 30, 0x0077ff, 0x001133);
gridHelper.position.y = -2;
scene.add(gridHelper);

// Central Cyber Object (Icosahedron)
const geometry = new THREE.IcosahedronGeometry(1, 1);
const material = new THREE.MeshBasicMaterial({
    color: 0x00f5ff,
    wireframe: true,
    transparent: true,
    opacity: 0.5
});
const cyberOrb = new THREE.Mesh(geometry, material);
cyberOrb.position.set(0, 0, 0);
scene.add(cyberOrb);

// Orbit Ring
const ringGeo = new THREE.TorusGeometry(1.8, 0.02, 16, 100);
const ringMat = new THREE.MeshBasicMaterial({ color: 0x0077ff, transparent: true, opacity: 0.3 });
const ring = new THREE.Mesh(ringGeo, ringMat);
ring.rotation.x = Math.PI / 2;
scene.add(ring);

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const pointLight = new THREE.PointLight(0x00f5ff, 1);
pointLight.position.set(5, 5, 5);
scene.add(pointLight);

camera.position.z = 3;
camera.position.y = 0.5;

// Mouse Interactivity
let mouseX = 0;
let mouseY = 0;
let targetX = 0;
let targetY = 0;

const windowHalfX = window.innerWidth / 2;
const windowHalfY = window.innerHeight / 2;

document.addEventListener('mousemove', (event) => {
    mouseX = (event.clientX - windowHalfX);
    mouseY = (event.clientY - windowHalfY);
});

const clock = new THREE.Clock();

function animate() {
    targetX = mouseX * 0.001;
    targetY = mouseY * 0.001;

    const elapsedTime = clock.getElapsedTime();

    // Rotate particles slowly
    particlesMesh.rotation.y = elapsedTime * 0.05;
    particlesMesh.rotation.x = -mouseY * 0.0001;
    particlesMesh.rotation.y += mouseX * 0.0001;

    // Rotate Cyber Orb
    if (typeof cyberOrb !== 'undefined') {
        cyberOrb.rotation.x += 0.005;
        cyberOrb.rotation.y += 0.01;

        // Pulse Effect
        const scale = 1 + Math.sin(elapsedTime * 2) * 0.05;
        cyberOrb.scale.set(scale, scale, scale);
    }

    if (typeof ring !== 'undefined') {
        ring.rotation.x = (Math.PI / 2) + Math.cos(elapsedTime) * 0.2;
        ring.rotation.y += 0.005;
    }

    // Grid movement effect
    gridHelper.position.z = (elapsedTime * 0.5) % 1;

    // Smooth Camera Follow
    camera.rotation.y += 0.05 * (targetX - camera.rotation.y);
    camera.rotation.x += 0.05 * (targetY - camera.rotation.x);

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
}

animate();

// Resizing
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// =========================================
// GSAP SCROLL ANIMATIONS
// =========================================
gsap.registerPlugin(ScrollTrigger);

function initScrollAnimations() {
    gsap.utils.toArray('.section').forEach(section => {
        gsap.from(section.querySelectorAll('.section-title, .about-grid, .skills-container, .contact-wrapper'), {
            scrollTrigger: {
                trigger: section,
                start: 'top 80%',
                toggleActions: 'play none none reverse'
            },
            y: 50,
            opacity: 0,
            duration: 1,
            stagger: 0.2,
            ease: 'power3.out'
        });
    });
}

// =========================================
// TERMINAL TYPING EFFECT
// =========================================
function typeWriterEffect() {
    const text = `
    > INITIATING BIO_SCAN...
    > IDENTITY:CH TEJA SURYA
    > ROLE: CYBER SECURITY & AI ENGINEER
    > MISSION: PROTECT_AND_INNOVATE
    
    [INFO] Passionate about securing the digital frontier.
    [INFO] Specialized in AI-driven threat detection.
    [INFO] Building decentralized, trustless systems.
    
    > READY_TO_DEPLOY.
    `;

    const element = document.getElementById('terminal-text');
    let i = 0;
    const speed = 10; // ms
    let started = false;

    function type() {
        if (i < text.length) {
            // Handle line breaks for HTML
            if (text.charAt(i) === '\n') {
                element.innerHTML += '<br>';
            } else {
                element.innerHTML += text.charAt(i);
            }
            i++;
            setTimeout(type, speed);
        }
    }

    // Start typing when About section is in view
    ScrollTrigger.create({
        trigger: '#about',
        start: 'top 60%',
        onEnter: () => {
            if (!started) {
                started = true;
                element.innerHTML = ''; // Clear comments/whitespace
                type();
            }
        }
    });
}

// =========================================
// CUSTOM CURSOR (3D)
// =========================================
// The Custom Cursor logic is now handled in cursor3d.js
// It will initialize automatically when included in index.html

// =========================================
// 3D TILT EFFECT FOR CARDS
// =========================================
document.querySelectorAll('.tilt-effect, .skill-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        // Multiplier for rotation intensity
        const rotateX = ((y - centerY) / centerY) * -10;
        const rotateY = ((x - centerX) / centerX) * 10;

        // Apply transformation
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;

        // Dynamic lighting/glare effect (optional but cool)
        // We can use CSS variables if we set them up, or just simple overlay
    });

    card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1)';
    });
});

// =========================================
// HUD TEXT LABELS
// =========================================
function initHudLabels() {
    const labels = document.querySelectorAll('.hud-label');
    const container = document.getElementById('hud-labels');
    const cyberCircle = document.querySelector('.cyber-circle');
    if (!labels.length || !container || !cyberCircle) return;

    let currentIndex = 0;
    let cycleInterval;
    const CYCLE_TIME = 3500; // Hold label for 3.5 seconds

    // Mapping states to label indexes
    const stateMap = {
        'cyber': 0, // Security Research (CTFs)
        'ai': 1,    // LLM Engineering
        'dev': 2    // IoT Systems Implementation
    };

    function showLabel(index) {
        labels.forEach((lbl, i) => {
            if (i === index) {
                lbl.classList.add('active');
            } else {
                lbl.classList.remove('active');
            }
        });
        currentIndex = index;

        // Add subtle boost to circle glow when active
        cyberCircle.classList.add('active-glow');
        // Optional: remove the glow slightly before it fades out if desired, 
        // but leaving it while active contributes to the 'scanning HUD' feel.
    }

    function startCycle() {
        stopCycle(); // Prevent duplicates
        cycleInterval = setInterval(() => {
            let nextIndex = (currentIndex + 1) % labels.length;
            showLabel(nextIndex);
        }, CYCLE_TIME);
    }

    function stopCycle() {
        clearInterval(cycleInterval);
    }

    // Initialize first label
    showLabel(0);
    startCycle();

    // Interaction 1: Hover over skill categories overrides the label
    document.querySelectorAll('.skill-category').forEach(cat => {
        cat.addEventListener('mouseenter', () => {
            const state = cat.getAttribute('data-cursor-state');
            if (stateMap[state] !== undefined) {
                stopCycle();
                showLabel(stateMap[state]);
            }
        });

        cat.addEventListener('mouseleave', () => {
            startCycle();
        });
    });

    // Interaction 2: Click on the HUD triggers pulse
    container.addEventListener('mousedown', () => {
        cyberCircle.classList.remove('circle-pulse');
        // Trigger reflow to restart animation
        void cyberCircle.offsetWidth;
        cyberCircle.classList.add('circle-pulse');
    });
}

// =========================================
// CONTACT FORM API & ANIMATION
// =========================================
const contactForm = document.getElementById('contact-form');
const formMessage = document.getElementById('form-message');
const submitBtn = document.querySelector('.submit-btn');
const btnText = submitBtn ? submitBtn.querySelector('.btn-text') : null;

if (contactForm && formMessage && submitBtn) {
    contactForm.addEventListener('submit', function (e) {
        e.preventDefault();

        // Formsubmit blocks 'file://' requests to ajax endpoint
        if (window.location.protocol === 'file:') {
            formMessage.className = 'form-message error';
            formMessage.innerText = `> SYSTEM ERROR: LOCAL FILE PROTOCOL DETECTED.\n> FORM-SUBMIT REQUIRES A LIVE DOMAIN TO PREVENT SPAM BOT USAGE.\n> PLEASE TEST VIA GITHUB PAGES OR LIVE SERVER.`;
            return;
        }

        const name = this.Name.value;
        const email = this.Email.value;
        const message = this.Message.value;

        // UI Animation Start
        submitBtn.style.pointerEvents = 'none';
        submitBtn.style.opacity = '0.5';
        if (btnText) btnText.innerText = 'TRANSMITTING...';

        let dots = 0;
        formMessage.className = 'form-message';
        const animInterval = setInterval(() => {
            dots = (dots + 1) % 4;
            formMessage.innerText = `> SECURE CONNECTION ESTABLISHED\n> ENCRYPTING PAYLOAD\n> SENDING TO DEV ACCOUNT${'.'.repeat(dots)}`;
        }, 400);

        fetch("https://formsubmit.co/ajax/chtejasurya4@gmail.com", {
            method: "POST",
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({
                name: name,
                email: email,
                message: message
            })
        })
            .then(response => response.json())
            .then(data => {
                clearInterval(animInterval);
                if (data.success === 'false') {
                    formMessage.className = 'form-message error';
                    formMessage.innerText = `> TRANSMISSION BLOCKED.\n> ERROR: ${data.message || 'API REJECTED PAYLOAD.'}`;
                } else {
                    formMessage.className = 'form-message success';
                    formMessage.innerText = `> TRANSMISSION SUCCESSFUL.\n> DEV ACCOUNT RECEIVED PAYLOAD.`;
                    contactForm.reset();
                }

                setTimeout(() => {
                    formMessage.innerText = '';
                    submitBtn.style.pointerEvents = 'all';
                    submitBtn.style.opacity = '1';
                    if (btnText) btnText.innerText = 'SEND TRANSMISSION';
                }, 8000);
            })
            .catch(error => {
                clearInterval(animInterval);
                formMessage.className = 'form-message error';
                formMessage.innerText = `> TRANSMISSION FAILED.\n> PLEASE CHECK SPAM FOLDER FOR ACTIVATION EMAIL IF FIRST TIME.`;

                setTimeout(() => {
                    formMessage.innerText = '';
                    submitBtn.style.pointerEvents = 'all';
                    submitBtn.style.opacity = '1';
                    if (btnText) btnText.innerText = 'SEND TRANSMISSION';
                }, 8000);
            });
    });
}
