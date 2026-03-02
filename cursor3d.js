// =========================================
// AI ENERGY ORB 3D CURSOR (Three.js WebGL)
// =========================================

const vertexShader = `
uniform float u_time;
uniform float u_morph_speed;
uniform float u_morph_amplitude;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vViewPosition;

// Classic 3D noise by Stefan Gustavson
vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x, 289.0);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159 - 0.85373472095314 * r;}
vec3 fade(vec3 t) {return t*t*t*(t*(t*6.0-15.0)+10.0);}

float cnoise(vec3 P){
  vec3 Pi0 = floor(P); // Integer part for indexing
  vec3 Pi1 = Pi0 + vec3(1.0); // Integer part + 1
  Pi0 = mod(Pi0, 289.0);
  Pi1 = mod(Pi1, 289.0);
  vec3 Pf0 = fract(P); // Fractional part for interpolation
  vec3 Pf1 = Pf0 - vec3(1.0); // Fractional part - 1.0
  vec4 ix = vec4(Pi0.x, Pi1.x, Pi0.x, Pi1.x);
  vec4 iy = vec4(Pi0.yy, Pi1.yy);
  vec4 iz0 = Pi0.zzzz;
  vec4 iz1 = Pi1.zzzz;

  vec4 ixy = permute(permute(ix) + iy);
  vec4 ixy0 = permute(ixy + iz0);
  vec4 ixy1 = permute(ixy + iz1);

  vec4 gx0 = ixy0 / 7.0;
  vec4 gy0 = fract(floor(gx0) / 7.0) - 0.5;
  gx0 = fract(gx0);
  vec4 gz0 = vec4(0.5) - abs(gx0) - abs(gy0);
  vec4 sz0 = step(gz0, vec4(0.0));
  gx0 -= sz0 * (step(0.0, gx0) - 0.5);
  gy0 -= sz0 * (step(0.0, gy0) - 0.5);

  vec4 gx1 = ixy1 / 7.0;
  vec4 gy1 = fract(floor(gx1) / 7.0) - 0.5;
  gx1 = fract(gx1);
  vec4 gz1 = vec4(0.5) - abs(gx1) - abs(gy1);
  vec4 sz1 = step(gz1, vec4(0.0));
  gx1 -= sz1 * (step(0.0, gx1) - 0.5);
  gy1 -= sz1 * (step(0.0, gy1) - 0.5);

  vec3 g000 = vec3(gx0.x,gy0.x,gz0.x);
  vec3 g100 = vec3(gx0.y,gy0.y,gz0.y);
  vec3 g010 = vec3(gx0.z,gy0.z,gz0.z);
  vec3 g110 = vec3(gx0.w,gy0.w,gz0.w);
  vec3 g001 = vec3(gx1.x,gy1.x,gz1.x);
  vec3 g101 = vec3(gx1.y,gy1.y,gz1.y);
  vec3 g011 = vec3(gx1.z,gy1.z,gz1.z);
  vec3 g111 = vec3(gx1.w,gy1.w,gz1.w);

  vec4 norm0 = taylorInvSqrt(vec4(dot(g000, g000), dot(g010, g010), dot(g100, g100), dot(g110, g110)));
  g000 *= norm0.x;
  g010 *= norm0.y;
  g100 *= norm0.z;
  g110 *= norm0.w;
  vec4 norm1 = taylorInvSqrt(vec4(dot(g001, g001), dot(g011, g011), dot(g101, g101), dot(g111, g111)));
  g001 *= norm1.x;
  g011 *= norm1.y;
  g101 *= norm1.z;
  g111 *= norm1.w;

  float n000 = dot(g000, Pf0);
  float n100 = dot(g100, vec3(Pf1.x, Pf0.yz));
  float n010 = dot(g010, vec3(Pf0.x, Pf1.y, Pf0.z));
  float n110 = dot(g110, vec3(Pf1.xy, Pf0.z));
  float n001 = dot(g001, vec3(Pf0.xy, Pf1.z));
  float n101 = dot(g101, vec3(Pf1.x, Pf0.y, Pf1.z));
  float n011 = dot(g011, vec3(Pf0.x, Pf1.yz));
  float n111 = dot(g111, Pf1);

  vec3 fade_xyz = fade(Pf0);
  vec4 n_z = mix(vec4(n000, n100, n010, n110), vec4(n001, n101, n011, n111), fade_xyz.z);
  vec2 n_yz = mix(n_z.xy, n_z.zw, fade_xyz.y);
  float n_xyz = mix(n_yz.x, n_yz.y, fade_xyz.x); 
  return 2.2 * n_xyz;
}

void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    
    // Generate organic displacement
    float noise = cnoise(position * 3.0 + u_time * u_morph_speed);
    
    // Apply displacement along normals
    vec3 newPosition = position + normal * (noise * u_morph_amplitude);
    
    vec4 mvPosition = modelViewMatrix * vec4(newPosition, 1.0);
    vViewPosition = -mvPosition.xyz;
    
    gl_Position = projectionMatrix * mvPosition;
}
`;

const fragmentShader = `
uniform float u_time;
uniform vec3 u_color_core;
uniform vec3 u_color_edge;
uniform float u_glow_intensity;
uniform float u_opacity;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vViewPosition;

void main() {
    // Normalization
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPosition);
    
    // Fresnel Effect for the outer glow aura
    // Uses the dot product between view direction and normal. 
    // Closer to 0 means edge, closer to 1 means center.
    float fresnel = dot(viewDir, normal);
    fresnel = clamp(1.0 - fresnel, 0.0, 1.0);
    fresnel = pow(fresnel, 3.0); // Sharpen the edge
    
    // Base gradient mixing based on UVs (top to bottom) and Time
    float gradient = (vUv.y + sin(u_time * 0.5 + vUv.x * 2.0) * 0.2);
    
    // Mix Core (purple) and Edge (electric blue) colors based on the fresnel
    vec3 color = mix(u_color_core, u_color_edge, fresnel + gradient * 0.3);
    
    // Enhance brightness at the edges (the plasma/glass vibe)
    color += u_color_edge * fresnel * u_glow_intensity;
    
    // Core breathing glow
    color += u_color_core * (sin(u_time) * 0.2 + 0.2);
    
    
    // Final output with smooth transparency
    float alpha = u_opacity * (fresnel * 0.8 + 0.5);
    
    gl_FragColor = vec4(color, alpha);
}
`;

class Cursor3DController {
    constructor() {
        // Desktop / Performance check
        if (window.matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0) {
            console.log("3D Cursor: Touch device detected, disabling.");
            return;
        }
        this.init();
    }

    init() {
        // Setup Canvas Overlay
        this.canvas = document.createElement('canvas');
        this.canvas.id = 'cursor-canvas';
        Object.assign(this.canvas.style, {
            position: 'fixed',
            top: '0',
            left: '0',
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            zIndex: '10000'
        });
        document.body.appendChild(this.canvas);

        // Three.js Core Setup
        this.scene = new THREE.Scene();

        // High FOV Perspective Camera for feeling "close" to the screen
        const aspect = window.innerWidth / window.innerHeight;
        this.camera = new THREE.PerspectiveCamera(50, aspect, 0.1, 100);
        this.camera.position.z = 5;

        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            alpha: true,
            antialias: true,
            powerPreference: "high-performance"
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        // Optimize pixel ratio for glowing shader (high res can kill FPS)
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

        // State Manager Physics Setup
        this.mouse = new THREE.Vector2();
        this.targetPos = new THREE.Vector3();
        this.currentPos = new THREE.Vector3();
        this.targetRotation = new THREE.Vector3();
        this.currentRotation = new THREE.Vector3();

        this.previousMouse = new THREE.Vector2();

        // Custom Material Uniforms
        this.uniforms = {
            u_time: { value: 0 },
            u_morph_speed: { value: 0.5 },
            u_morph_amplitude: { value: 0.15 },
            u_color_core: { value: new THREE.Color(0x6a0dad) }, // Soft Purple
            u_color_edge: { value: new THREE.Color(0x00f5ff) }, // Electric Blue
            u_glow_intensity: { value: 1.2 },
            u_opacity: { value: 0.85 }
        };

        // Material & Geometry
        this.material = new THREE.ShaderMaterial({
            vertexShader,
            fragmentShader,
            uniforms: this.uniforms,
            transparent: true,
            blending: THREE.AdditiveBlending, // crucial for the energy aura
            depthWrite: false
        });

        // High detail sphere for vertex displacement
        this.geometry = new THREE.SphereGeometry(0.2, 64, 64);
        this.orbMesh = new THREE.Mesh(this.geometry, this.material);
        this.scene.add(this.orbMesh);

        // Core State Configs
        this.orbStates = {
            idle: {
                scale: 1.0,
                morphSpeed: 0.5,
                morphAmp: 0.12,
                glow: 1.2,
                opacity: 0.85
            },
            hoverButton: {
                scale: 1.5,
                morphSpeed: 1.2,
                morphAmp: 0.2,
                glow: 2.5,
                opacity: 0.95
            },
            hoverText: {
                scale: 0.7,
                morphSpeed: 0.1,
                morphAmp: 0.02, // Sharper
                glow: 1.5,
                opacity: 0.9
            },
            click: {
                scale: 0.5,
                morphSpeed: 2.0,
                morphAmp: 0.3,
                glow: 3.0,
                opacity: 1.0
            }
        };

        this.currentState = 'idle';
        this.isClicking = false;

        // The interpolated values that lerp towards the target state config
        this.animatedState = { ...this.orbStates.idle };

        // Trail System
        this.setupTrail();

        // Performance Monitoring
        this.lastFrameTime = performance.now();
        this.lowFpsCount = 0;
        this.isDisabled = false;

        this.bindEvents();
        this.animate(0);
    }

    setupTrail() {
        this.trailCount = 10;
        this.trailPositions = [];
        this.trailMeshes = [];

        const trailGeo = new THREE.SphereGeometry(0.04, 8, 8);

        for (let i = 0; i < this.trailCount; i++) {
            const trailMat = new THREE.MeshBasicMaterial({
                color: 0x00f5ff,
                transparent: true,
                opacity: 0.5 * (1 - i / this.trailCount),
                blending: THREE.AdditiveBlending,
                depthWrite: false
            });
            const mesh = new THREE.Mesh(trailGeo, trailMat);
            mesh.scale.setScalar(1 - (i / this.trailCount) * 0.8);
            this.scene.add(mesh);
            this.trailMeshes.push(mesh);
            this.trailPositions.push(new THREE.Vector3());
        }
    }

    bindEvents() {
        window.addEventListener('mousemove', (e) => {
            if (this.isDisabled) return;

            // NDC (-1 to 1)
            this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
            this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

            // Velocity Parallax
            const dx = e.clientX - this.previousMouse.x;
            const dy = e.clientY - this.previousMouse.y;
            this.targetRotation.x += dy * 0.005;
            this.targetRotation.y += dx * 0.005;

            this.previousMouse.x = e.clientX;
            this.previousMouse.y = e.clientY;

            // Simple raycaster-like math for Z depth mapping from PerspectiveCamera
            const vector = new THREE.Vector3(this.mouse.x, this.mouse.y, 0.5);
            vector.unproject(this.camera);
            const dir = vector.sub(this.camera.position).normalize();
            const distance = -this.camera.position.z / dir.z;
            this.targetPos.copy(this.camera.position).add(dir.multiplyScalar(distance));
        });

        window.addEventListener('mousedown', () => {
            if (this.isDisabled) return;
            this.isClicking = true;
            this.setState('click');
        });

        window.addEventListener('mouseup', () => {
            if (this.isDisabled) return;
            this.isClicking = false;
            // Re-evaluate current hover state
            const hoverStr = this.getHoverType(document.elementFromPoint(this.previousMouse.x, this.previousMouse.y));
            this.setState(hoverStr);
        });

        window.addEventListener('resize', () => {
            if (this.isDisabled) return;
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });

        // Setup interaction observers
        document.body.addEventListener('mouseover', (e) => {
            if (this.isDisabled || this.isClicking) return;
            const state = this.getHoverType(e.target);
            this.setState(state);
        });

        document.body.addEventListener('mouseout', (e) => {
            if (this.isDisabled || this.isClicking) return;
            if (!e.relatedTarget) { // window left
                this.setState('idle');
            }
        });
    }

    getHoverType(target) {
        if (!target) return 'idle';
        if (target.closest('a, button, .project-card, .skill-card, input, textarea')) return 'hoverButton';
        if (target.closest('h1, h2, h3, p, span, li, [data-text]')) return 'hoverText';
        return 'idle';
    }

    setState(stateName) {
        if (this.currentState === stateName) return;
        this.currentState = stateName;
    }

    checkPerformance(now) {
        const delta = now - this.lastFrameTime;
        this.lastFrameTime = now;

        // Frame drop detection (>33ms implies <30FPS)
        if (delta > 33) {
            this.lowFpsCount++;
        } else {
            this.lowFpsCount = Math.max(0, this.lowFpsCount - 0.1);
        }

        // Threshold triggered
        if (this.lowFpsCount > 30) {
            this.disable3DCursor();
        }
    }

    disable3DCursor() {
        if (this.isDisabled) return;
        this.isDisabled = true;
        this.canvas.style.display = 'none';
        document.body.classList.add('low-perf');
        console.warn('AI Energy Orb disabled: Performance constraints detected. Falling back to native cursor.');
    }

    animate(now) {
        if (this.isDisabled) return;
        requestAnimationFrame((t) => this.animate(t));
        this.checkPerformance(now);

        const delta = 0.016; // fixed approx 60fps delta
        this.uniforms.u_time.value += delta;

        // --- Physics & Kinematics ---

        // Lerp position (Inertia)
        this.currentPos.lerp(this.targetPos, 0.15);
        this.orbMesh.position.copy(this.currentPos);

        // Lerp rotation (Parallax Tilt)
        this.currentRotation.lerp(this.targetRotation, 0.1);
        this.orbMesh.rotation.x = this.currentRotation.x;
        this.orbMesh.rotation.y = this.currentRotation.y;

        // Idle continuous spin
        this.targetRotation.x += 0.01;
        this.targetRotation.y += 0.015;

        // --- State Interpolation ---
        const targetConfig = this.orbStates[this.currentState];

        // Smoothly approach target config values
        this.animatedState.scale += (targetConfig.scale - this.animatedState.scale) * 0.15;
        this.animatedState.morphSpeed += (targetConfig.morphSpeed - this.animatedState.morphSpeed) * 0.1;
        this.animatedState.morphAmp += (targetConfig.morphAmp - this.animatedState.morphAmp) * 0.1;
        this.animatedState.glow += (targetConfig.glow - this.animatedState.glow) * 0.1;
        this.animatedState.opacity += (targetConfig.opacity - this.animatedState.opacity) * 0.1;

        // Apply animated state
        this.orbMesh.scale.setScalar(this.animatedState.scale);
        this.uniforms.u_morph_speed.value = this.animatedState.morphSpeed;
        this.uniforms.u_morph_amplitude.value = this.animatedState.morphAmp;
        this.uniforms.u_glow_intensity.value = this.animatedState.glow;
        this.uniforms.u_opacity.value = this.animatedState.opacity;

        // --- Trail Logic ---
        // Push current pos to history
        this.trailPositions.unshift(this.currentPos.clone());
        if (this.trailPositions.length > this.trailCount) {
            this.trailPositions.pop();
        }

        // Lerp trail meshes towards history points
        for (let i = 0; i < this.trailMeshes.length; i++) {
            if (this.trailPositions[i]) {
                const mesh = this.trailMeshes[i];
                mesh.position.lerp(this.trailPositions[i], 0.3);
            }
        }

        // Render
        this.renderer.render(this.scene, this.camera);
    }
}

// Init when loaded
window.addEventListener('DOMContentLoaded', () => {
    if (typeof THREE !== 'undefined') {
        window.cursor3d = new Cursor3DController();
    }
});
