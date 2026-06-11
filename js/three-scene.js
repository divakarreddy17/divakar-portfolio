// ================================================================
// THREE.JS 3D BACKGROUND SCENE
// Particle galaxy + floating geometric shapes + mouse parallax
// Edit this file to customize the 3D background
// ================================================================
import * as THREE from 'three';

// ── RENDERER ──
const canvas = document.getElementById('bg-canvas');
const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
renderer.setSize(window.innerWidth, window.innerHeight);

// ── SCENE & CAMERA ──
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth/window.innerHeight, 0.1, 100);
camera.position.set(0,0,8);

// ── LIGHTING ──
scene.add(new THREE.AmbientLight(0x222244, 1.5));
const light1 = new THREE.PointLight(0x00d4ff, 30, 20);
light1.position.set(5,5,5);
scene.add(light1);
const light2 = new THREE.PointLight(0x7b5cff, 20, 20);
light2.position.set(-5,-3,3);
scene.add(light2);
const light3 = new THREE.PointLight(0xff5ca0, 15, 15);
light3.position.set(0,5,-5);
scene.add(light3);

// ── PARTICLE GALAXY ──
const PARTICLE_COUNT = 600;
const particlesGeo = new THREE.BufferGeometry();
const positions = new Float32Array(PARTICLE_COUNT * 3);
const colors = new Float32Array(PARTICLE_COUNT * 3);

const palette = [
    new THREE.Color('#00d4ff'),
    new THREE.Color('#7b5cff'),
    new THREE.Color('#ff5ca0'),
    new THREE.Color('#00e676'),
];

for(let i = 0; i < PARTICLE_COUNT; i++){
    const t = (i / PARTICLE_COUNT) * Math.PI * 6;
    const r = 2 + Math.random() * 6;
    positions[i*3]     = Math.cos(t) * r + (Math.random() - 0.5) * 2;
    positions[i*3 + 1] = (Math.random() - 0.5) * 5;
    positions[i*3 + 2] = Math.sin(t) * r + (Math.random() - 0.5) * 2;
    const col = palette[Math.floor(Math.random() * palette.length)];
    colors[i*3] = col.r;
    colors[i*3 + 1] = col.g;
    colors[i*3 + 2] = col.b;
}
particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
particlesGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

const particlesMat = new THREE.PointsMaterial({
    size: 0.03, vertexColors: true,
    blending: THREE.AdditiveBlending, depthWrite: false,
    transparent: true, opacity: 0.8,
});
const particles = new THREE.Points(particlesGeo, particlesMat);
scene.add(particles);

// ── FLOATING 3D SHAPES ──
const shapes = [];
const shapeGroup = new THREE.Group();
scene.add(shapeGroup);

// Icosahedron (data sphere)
const ico = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.5, 1),
    new THREE.MeshStandardMaterial({color:0x00d4ff, roughness:0.2, metalness:0.5, transparent:true, opacity:0.7})
);
ico.position.set(3.5, 1.5, -2);
shapeGroup.add(ico);
shapes.push({mesh:ico, rotSpeed:{x:0.003, y:0.005, z:0.002}, floatSpeed:0.4, floatAmp:0.3, baseY:1.5});

// Torus (knowledge ring)
const torus = new THREE.Mesh(
    new THREE.TorusGeometry(0.55, 0.15, 16, 48),
    new THREE.MeshStandardMaterial({color:0x7b5cff, roughness:0.15, metalness:0.6, transparent:true, opacity:0.65})
);
torus.position.set(-3, -2, -1);
shapeGroup.add(torus);
shapes.push({mesh:torus, rotSpeed:{x:0.008, y:0.003, z:0.004}, floatSpeed:0.5, floatAmp:0.4, baseY:-2});

// Octahedron
const oct = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.45, 0),
    new THREE.MeshStandardMaterial({color:0xff5ca0, roughness:0.2, metalness:0.4, transparent:true, opacity:0.6})
);
oct.position.set(-2.5, 2, -3);
shapeGroup.add(oct);
shapes.push({mesh:oct, rotSpeed:{x:0.006, y:0.004, z:0.005}, floatSpeed:0.35, floatAmp:0.35, baseY:2});

// Wireframe dodecahedron
const dod = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.5, 0),
    new THREE.MeshStandardMaterial({color:0x00e676, roughness:0.1, metalness:0.5, wireframe:true, transparent:true, opacity:0.5})
);
dod.position.set(3, -1.5, -2.5);
shapeGroup.add(dod);
shapes.push({mesh:dod, rotSpeed:{x:0.004, y:0.007, z:0.003}, floatSpeed:0.45, floatAmp:0.25, baseY:-1.5});

// Orbiting data cubes
for(let i = 0; i < 4; i++){
    const cube = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.12, 0.12),
        new THREE.MeshStandardMaterial({color:0x00d4ff, roughness:0.1, metalness:0.7, emissive:0x00d4ff, emissiveIntensity:0.4})
    );
    const angle = (i/4) * Math.PI * 2;
    cube.position.set(Math.cos(angle)*4, Math.sin(angle)*2.5, -1);
    shapeGroup.add(cube);
    shapes.push({
        mesh:cube, rotSpeed:{x:0.01, y:0.015, z:0.01},
        orbit:true, orbitRadius:3.5+Math.random(), orbitSpeed:0.3+Math.random()*0.3, orbitOffset:angle
    });
}

// ── MOUSE TRACKING ──
let mouseX=0, mouseY=0, targetX=0, targetY=0;
document.addEventListener('mousemove', e => {
    targetX = (e.clientX/window.innerWidth)*2 - 1;
    targetY = -(e.clientY/window.innerHeight)*2 + 1;
});
document.addEventListener('touchmove', e => {
    targetX = (e.touches[0].clientX/window.innerWidth)*2 - 1;
    targetY = -(e.touches[0].clientY/window.innerHeight)*2 + 1;
}, {passive:true});

// ── SCROLL TRACKING ──
let scrollY = 0;
window.addEventListener('scroll', () => { scrollY = window.scrollY; });

// ── ANIMATION LOOP ──
const clock = new THREE.Clock();
function animate(){
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.1);
    const t = performance.now() * 0.001;

    mouseX += (targetX - mouseX) * 0.05;
    mouseY += (targetY - mouseY) * 0.05;

    particles.rotation.y += 0.0004;
    particles.rotation.x += 0.0002;

    camera.position.x = mouseX * 1.2;
    camera.position.y = mouseY * 0.8;
    camera.lookAt(0, 0, 0);

    shapes.forEach(s => {
        s.mesh.rotation.x += s.rotSpeed.x;
        s.mesh.rotation.y += s.rotSpeed.y;
        s.mesh.rotation.z += s.rotSpeed.z;
        if(s.orbit){
            s.orbitOffset += s.orbitSpeed * dt;
            s.mesh.position.x = Math.cos(s.orbitOffset) * s.orbitRadius;
            s.mesh.position.z = Math.sin(s.orbitOffset) * s.orbitRadius - 1;
            s.mesh.position.y = Math.sin(s.orbitOffset * 0.7) * 2;
        } else {
            s.mesh.position.y = s.baseY + Math.sin(t * s.floatSpeed) * s.floatAmp;
        }
    });

    light1.intensity = 25 + Math.sin(t) * 5;
    light2.intensity = 18 + Math.cos(t * 0.7) * 4;

    const sn = Math.min(scrollY / 2000, 1);
    particles.scale.setScalar(1 + sn * 0.3);

    renderer.render(scene, camera);
}
animate();

// ── RESIZE ──
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
