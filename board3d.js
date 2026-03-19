// board3d.js — Three.js 3D Scene for Webpoly 3D
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// ============================================================
//  BOARD DATA (40 squares — curated landmark images)
// =========================================================// Landmark görseli yüklenemezse emoji fallback kullanılır
export const BOARD_SQUARES = [
    { id: 0,  name: "BAŞLANGIÇ",        type: "start",    color: "#22c55e",  price: null, landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/10/Golden_Horn_metro_bridge_and_S%C3%BCleymaniye_mosque%2C_Istanbul.jpg/640px-Golden_Horn_metro_bridge_and_S%C3%BCleymaniye_mosque%2C_Istanbul.jpg" },
    { id: 1,  name: "Kasımpaşa",        type: "property", color: "#a16207",  price: 60,   landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Kasimpasa_istanbul.jpg/640px-Kasimpasa_istanbul.jpg" },
    { id: 2,  name: "Kamu Fonu",        type: "chest",    color: "#16a34a",  price: null, landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/12/Gold_coins.jpg/640px-Gold_coins.jpg",            icon: "💰" },
    { id: 3,  name: "Dolapdere",        type: "property", color: "#a16207",  price: 60,   landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/16/Dolapdere_02.jpg/640px-Dolapdere_02.jpg" },
    { id: 4,  name: "Gelir Vergisi",    type: "tax",      color: "#475569",  price: null, landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/00/Monopoly_board_tax.jpg/640px-Monopoly_board_tax.jpg",  icon: "💸" },
    { id: 5,  name: "Haydarpaşa Garı",  type: "transit",  color: "#1e293b",  price: 200,  landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f0/Haydarpasa_train_station.jpg/640px-Haydarpasa_train_station.jpg" },
    { id: 6,  name: "Sultanahmet",      type: "property", color: "#3b82f6",  price: 100,  landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d1/BlueYellow.jpg/640px-BlueYellow.jpg" },
    { id: 7,  name: "Şans Kartı",       type: "chance",   color: "#dc2626",  price: null, landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9b/Playing_card_diamond_A.svg/640px-Playing_card_diamond_A.svg.png", icon: "🎲" },
    { id: 8,  name: "Karaköy",          type: "property", color: "#3b82f6",  price: 100,  landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7d/Galata_tower_and_Kat%C3%B6relerin_mahallesi.jpg/640px-Galata_tower_and_Kat%C3%B6relerin_mahallesi.jpg" },
    { id: 9,  name: "Sirkeci",          type: "property", color: "#3b82f6",  price: 120,  landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/Sirkeci_tren_gari_interior.jpg/640px-Sirkeci_tren_gari_interior.jpg" },
    { id: 10, name: "Hapishane",        type: "jail",     color: "#ea580c",  price: null, landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/39/Monopoly_board_jail.jpg/640px-Monopoly_board_jail.jpg",    icon: "🔒" },
    { id: 11, name: "Esenyurt",         type: "property", color: "#c026d3",  price: 140,  landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/Esenyurt_istanbul.jpg/640px-Esenyurt_istanbul.jpg" },
    { id: 12, name: "Elektrik Şirketi", type: "property", color: "#ca8a04",  price: 150,  landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/bf/Electricity_distribution.jpg/640px-Electricity_distribution.jpg" },
    { id: 13, name: "Şirinevler",       type: "property", color: "#c026d3",  price: 140,  landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Bak%C4%B1rk%C3%B6y.jpg/640px-Bak%C4%B1rk%C3%B6y.jpg" },
    { id: 14, name: "Halkalı",          type: "property", color: "#c026d3",  price: 160,  landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e7/Halkali_metro_station.jpg/640px-Halkali_metro_station.jpg" },
    { id: 15, name: "Sirkeci İskelesi", type: "transit",  color: "#1e293b",  price: 200,  landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/01/Eminonu_ferry_pier.jpg/640px-Eminonu_ferry_pier.jpg" },
    { id: 16, name: "Beylikdüzü",       type: "property", color: "#f97316",  price: 180,  landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/17/Beylikduzu_marina.jpg/640px-Beylikduzu_marina.jpg" },
    { id: 17, name: "Kamu Fonu",        type: "chest",    color: "#16a34a",  price: null, landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/12/Gold_coins.jpg/640px-Gold_coins.jpg",            icon: "💰" },
    { id: 18, name: "Avcılar",          type: "property", color: "#f97316",  price: 180,  landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2b/B%C3%BCy%C3%BCk%C3%A7ekmece_lake.jpg/640px-B%C3%BCy%C3%BCk%C3%A7ekmece_lake.jpg" },
    { id: 19, name: "Küçükçekmece",    type: "property", color: "#f97316",  price: 200,  landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/Kucukcekmece_lake.jpg/640px-Kucukcekmece_lake.jpg" },
    { id: 20, name: "Ücretsiz Otopark", type: "parking",  color: "#475569",  price: null, landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Automotive_free_parking.jpg/640px-Automotive_free_parking.jpg", icon: "🅿️" },
    { id: 21, name: "Kars",             type: "property", color: "#ef4444",  price: 220,  landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a3/Kars_Kalesi.jpg/640px-Kars_Kalesi.jpg" },
    { id: 22, name: "Şans Kartı",       type: "chance",   color: "#dc2626",  price: null, landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9b/Playing_card_diamond_A.svg/640px-Playing_card_diamond_A.svg.png", icon: "🎲" },
    { id: 23, name: "Sivas",            type: "property", color: "#ef4444",  price: 220,  landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/43/Sivas_il_merkezi.jpg/640px-Sivas_il_merkezi.jpg" },
    { id: 24, name: "Erzurum",          type: "property", color: "#ef4444",  price: 240,  landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/86/Erzurum_kalesi.jpg/640px-Erzurum_kalesi.jpg" },
    { id: 25, name: "Kadıköy İskelesi", type: "transit",  color: "#1e293b",  price: 200,  landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Karakoy_to_Kadikoy_ferry.jpg/640px-Karakoy_to_Kadikoy_ferry.jpg" },
    { id: 26, name: "Bostancı",         type: "property", color: "#ca8a04",  price: 260,  landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Bostanci_marina.jpg/640px-Bostanci_marina.jpg" },
    { id: 27, name: "Sular İdaresi",    type: "property", color: "#ca8a04",  price: 150,  landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f1/Istanbul_water_tower.jpg/640px-Istanbul_water_tower.jpg" },
    { id: 28, name: "Üsküdar",          type: "property", color: "#ca8a04",  price: 260,  landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/42/Kiz_kulesi_istanbul_2007.jpg/640px-Kiz_kulesi_istanbul_2007.jpg" },
    { id: 29, name: "Kadıköy",          type: "property", color: "#ca8a04",  price: 280,  landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Kadikoy_market.jpg/640px-Kadikoy_market.jpg" },
    { id: 30, name: "Hapise Git",       type: "gotojail", color: "#ea580c",  price: null, landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/39/Monopoly_board_jail.jpg/640px-Monopoly_board_jail.jpg",    icon: "🚔" },
    { id: 31, name: "Nişantaşı",        type: "property", color: "#22c55e",  price: 300,  landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/Nisantasi_abdi_ipekci.jpg/640px-Nisantasi_abdi_ipekci.jpg" },
    { id: 32, name: "Teşvikiye",        type: "property", color: "#22c55e",  price: 300,  landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/38/Tesv%C4%B1k%C4%B1ye_Camii_01.jpg/640px-Tesv%C4%B1k%C4%B1ye_Camii_01.jpg" },
    { id: 33, name: "Kamu Fonu",        type: "chest",    color: "#16a34a",  price: null, landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/12/Gold_coins.jpg/640px-Gold_coins.jpg",            icon: "💰" },
    { id: 34, name: "Bebek",            type: "property", color: "#22c55e",  price: 320,  landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Bebek_bay.jpg/640px-Bebek_bay.jpg" },
    { id: 35, name: "Boğaziçi Köprüsü", type: "transit",  color: "#1e293b",  price: 200,  landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d6/Bosphorus_bridge_illuminated.jpg/640px-Bosphorus_bridge_illuminated.jpg" },
    { id: 36, name: "Şans Kartı",       type: "chance",   color: "#dc2626",  price: null, landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9b/Playing_card_diamond_A.svg/640px-Playing_card_diamond_A.svg.png", icon: "🎲" },
    { id: 37, name: "Beşiktaş",         type: "property", color: "#6366f1",  price: 350,  landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ee/Vogelperspektive_Besiktas_BJK_stadyumu.jpg/640px-Vogelperspektive_Besiktas_BJK_stadyumu.jpg" },
    { id: 38, name: "Lüks Vergisi",     type: "tax",      color: "#475569",  price: null, landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/70/Luxury_goods.jpg/640px-Luxury_goods.jpg",               icon: "💸" },
    { id: 39, name: "Maslak",           type: "property", color: "#6366f1",  price: 400,  landmark: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/Maslak_as_seen_from_Tarabya_2.jpg/640px-Maslak_as_seen_from_Tarabya_2.jpg" },
];

export const PLAYER_COLORS = ['#ef4444','#3b82f6','#22c55e','#f59e0b','#a855f7','#f97316'];
const BOARD_SIZE = 40;

// ============================================================
//  SCENE STATE
// ============================================================
let renderer, camera, scene, controls;
let cardMeshes = [];           // indexed by squareId
let tokenMeshes = {};          // keyed by playerId
let highlightRings = {};       // glowing ring per squareId
let hoverTarget = null;        // currently hovered cardMesh
let animatingToken = false;
let tokenAnimQueue = [];

const textureCache = {};       // landmark image textures
const cardBaseY = 0.02;        // resting Y of cards
const cardHoverY = 0.55;       // lifted Y on hover
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

// ============================================================
//  INIT
// ============================================================
export function initScene() {
    const canvas = document.getElementById('game-canvas');

    // Renderer
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    // Scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060810);
    scene.fog = new THREE.FogExp2(0x060810, 0.016);

    // Camera
    camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 200);
    camera.position.set(0, 30, 22);
    camera.lookAt(0, 0, 0);

    // Controls
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minPolarAngle = Math.PI / 6;
    controls.maxPolarAngle = Math.PI / 2.05;
    controls.minDistance = 14;
    controls.maxDistance = 50;
    controls.target.set(0, 0, 0);

    buildLights();
    buildTable();
    buildBoardCards();
    buildCenterLogo();

    // Events
    window.addEventListener('resize', onResize);
    window.addEventListener('mousemove', onMouseMove);

    animate();
}

// ============================================================
//  LIGHTS
// ============================================================
function buildLights() {
    const ambient = new THREE.AmbientLight(0xfff8e7, 0.55);
    scene.add(ambient);

    const sun = new THREE.DirectionalLight(0xffffff, 1.4);
    sun.position.set(12, 28, 16);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 0.5;
    sun.shadow.camera.far = 80;
    sun.shadow.camera.left = -28;
    sun.shadow.camera.right = 28;
    sun.shadow.camera.top = 28;
    sun.shadow.camera.bottom = -28;
    sun.shadow.bias = -0.002;
    scene.add(sun);

    // Fill light
    const fill = new THREE.PointLight(0x4488ff, 0.5, 60);
    fill.position.set(-12, 10, -8);
    scene.add(fill);

    // Rim light
    const rim = new THREE.PointLight(0xff88aa, 0.3, 60);
    rim.position.set(8, 5, -15);
    scene.add(rim);
}

// ============================================================
//  TABLE
// ============================================================
function buildTable() {
    // Felt surface
    const feltGeo = new THREE.PlaneGeometry(52, 52);
    const feltCanvas = document.createElement('canvas');
    feltCanvas.width = 512; feltCanvas.height = 512;
    const ctx = feltCanvas.getContext('2d');
    // Green gradient
    const grd = ctx.createRadialGradient(256,256,80,256,256,360);
    grd.addColorStop(0, '#1d6b32');
    grd.addColorStop(1, '#0e3a1a');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, 512, 512);
    // Subtle grid
    ctx.strokeStyle = 'rgba(255,255,255,0.03)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 512; i += 32) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
    }
    const feltTex = new THREE.CanvasTexture(feltCanvas);
    feltTex.colorSpace = THREE.SRGBColorSpace;

    const felt = new THREE.Mesh(feltGeo,
        new THREE.MeshStandardMaterial({ map: feltTex, roughness: 0.9, metalness: 0.0 })
    );
    felt.rotation.x = -Math.PI / 2;
    felt.receiveShadow = true;
    scene.add(felt);

    // Table rim (dark border ring)
    const rimGeo = new THREE.RingGeometry(26, 27.5, 64);
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x1a0a05, roughness: 0.7, side: THREE.DoubleSide });
    const rimMesh = new THREE.Mesh(rimGeo, rimMat);
    rimMesh.rotation.x = -Math.PI / 2;
    rimMesh.position.y = 0.01;
    scene.add(rimMesh);

    // Board border (lighter green square outline)
    const borderGeo = new THREE.PlaneGeometry(26, 26);
    const borderCanvas = document.createElement('canvas');
    borderCanvas.width = 256; borderCanvas.height = 256;
    const bCtx = borderCanvas.getContext('2d');
    bCtx.fillStyle = 'transparent';
    bCtx.clearRect(0,0,256,256);
    bCtx.strokeStyle = 'rgba(255,255,255,0.08)';
    bCtx.lineWidth = 4;
    bCtx.strokeRect(2, 2, 252, 252);
    const borderTex = new THREE.CanvasTexture(borderCanvas);
    const border = new THREE.Mesh(borderGeo,
        new THREE.MeshStandardMaterial({ map: borderTex, transparent: true, roughness: 1 })
    );
    border.rotation.x = -Math.PI / 2;
    border.position.y = 0.015;
    scene.add(border);
}

// ============================================================
//  BOARD POSITION MAPPING
// ============================================================
// Board is 11x11 grid, cards in perimeter.
// We place cards on the XZ plane: board spans [-12.5, 12.5] on X and Z.
const SLOT_STEP = 2.5;  // distance between card centers
const HALF = 12.5;      // half board width

function getBoardPosition(id) {
    // Bottom row: 0-10 (right corner → left corner)
    if (id >= 0 && id <= 10) {
        return { x: HALF - id * SLOT_STEP, z: HALF, rot: 0 };
    }
    // Left col: 11-20 (bottom → top)
    if (id >= 11 && id <= 20) {
        return { x: -HALF, z: HALF - (id - 10) * SLOT_STEP, rot: Math.PI / 2 };
    }
    // Top row: 21-30 (left → right)
    if (id >= 21 && id <= 30) {
        return { x: -HALF + (id - 20) * SLOT_STEP, z: -HALF, rot: Math.PI };
    }
    // Right col: 31-39
    return { x: HALF, z: -HALF + (id - 30) * SLOT_STEP, rot: -Math.PI / 2 };
}

// ============================================================
//  CARD TEXTURE (Canvas)
// ============================================================
function createCardTexture(sq) {
    return new Promise(resolve => {
        // Daha yüksek DPI için 512x512 canvas
        const W = 512, H = 512;
        const canvas = document.createElement('canvas');
        canvas.width = W; canvas.height = H;
        const ctx = canvas.getContext('2d');

        const hex = sq.color || '#333';
        const r = parseInt(hex.slice(1,3),16);
        const g = parseInt(hex.slice(3,5),16);
        const b = parseInt(hex.slice(5,7),16);

        // Arka plan karanlık gradient
        const bgGrd = ctx.createLinearGradient(0,0,0,H);
        bgGrd.addColorStop(0, `rgba(${Math.min(255,r+20)},${Math.min(255,g+20)},${Math.min(255,b+20)},1)`);
        bgGrd.addColorStop(1, `rgba(${Math.max(0,r-80)},${Math.max(0,g-80)},${Math.max(0,b-80)},1)`);
        ctx.fillStyle = bgGrd;
        ctx.roundRect(0,0,W,H,32);
        ctx.fill();

        // Üst renk şeridi (görsel yüksekliğin %18'i)
        const stripeH = Math.round(H * 0.18);
        ctx.fillStyle = `rgba(${r},${g},${b},1)`;
        ctx.roundRect(0, 0, W, stripeH, {upperLeft:32, upperRight:32, lowerLeft:0, lowerRight:0});
        ctx.fill();

        // Görsel alanı: şeritten hemen sonra, yazı alanından önce
        const imgY  = stripeH + 6;
        const txtH  = Math.round(H * 0.26);   // alt yazı bölgesi yüksekliği
        const imgH  = H - imgY - txtH;

        const drawText = () => {
            // Alt yarı karanlık overlay — yazılar her zaman okunur
            const ovGrd = ctx.createLinearGradient(0, H - txtH - 40, 0, H);
            ovGrd.addColorStop(0, 'rgba(0,0,0,0)');
            ovGrd.addColorStop(0.35, 'rgba(0,0,0,0.82)');
            ovGrd.addColorStop(1,   'rgba(0,0,0,0.95)');
            ctx.fillStyle = ovGrd;
            ctx.fillRect(0, H - txtH - 40, W, txtH + 40);

            // İsim yazısı — büyük, kalın, gölgeli
            ctx.shadowColor = 'rgba(0,0,0,1)';
            ctx.shadowBlur  = 14;
            ctx.shadowOffsetX = 0;
            ctx.shadowOffsetY = 2;
            ctx.fillStyle = '#ffffff';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';

            const name = sq.name;
            const words = name.split(' ');
            if (name.length > 10 && words.length > 1) {
                // 2 satıra böl
                const half = Math.ceil(words.length / 2);
                const line1 = words.slice(0, half).join(' ');
                const line2 = words.slice(half).join(' ');
                ctx.font = 'bold 42px Outfit, Arial';
                ctx.fillText(line1, W/2, H - txtH + 10, W - 32);
                ctx.fillText(line2, W/2, H - txtH + 58, W - 32);
            } else {
                ctx.font = 'bold 46px Outfit, Arial';
                ctx.fillText(name, W/2, H - txtH + 34, W - 32);
            }

            // Fiyat
            if (sq.price) {
                ctx.shadowBlur = 8;
                ctx.fillStyle  = '#ffd700';
                ctx.font       = 'bold 36px Outfit, Arial';
                ctx.fillText(`${sq.price}₺`, W/2, H - 22, W - 32);
            }

            ctx.shadowBlur = 0;

            // Üst şeritte tip ikonu
            const iconMap = { start:'🏁', jail:'🔒', parking:'🅿️', gotojail:'🚔', tax:'💸', chest:'💰', chance:'🎲', transit:'🚉' };
            // sq.icon varsa onu kullan, yoksa type'tan bul
            const icon = sq.icon || iconMap[sq.type] || '';
            if (icon) {
                ctx.shadowBlur = 0;
                ctx.font = `${stripeH * 0.72}px serif`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(icon, W/2, stripeH / 2);
            }

            const tex = new THREE.CanvasTexture(canvas);
            tex.colorSpace = THREE.SRGBColorSpace;
            resolve(tex);
        };

        const drawImageArea = (imgEl) => {
            if (imgEl) {
                ctx.save();
                ctx.roundRect(8, imgY, W - 16, imgH, 12);
                ctx.clip();
                ctx.drawImage(imgEl, 8, imgY, W - 16, imgH);
                ctx.restore();
            } else {
                // Emoji fallback
                ctx.fillStyle = 'rgba(0,0,0,0.3)';
                ctx.roundRect(8, imgY, W - 16, imgH, 12);
                ctx.fill();
                const iconMap2 = { start:'🏁', jail:'🔒', parking:'🅿️', gotojail:'🚔', tax:'💸', chest:'💰', chance:'🎲', transit:'🚉', property:'🏠' };
                const fallbackIcon = sq.icon || iconMap2[sq.type] || '🏠';
                ctx.font = `${Math.min(imgH, W) * 0.55}px serif`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(fallbackIcon, W/2, imgY + imgH/2);
            }
            drawText();
        };

        // Görsel yükle
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload  = () => drawImageArea(img);
        img.onerror = () => drawImageArea(null);
        img.src = sq.landmark;
    });
}

// ============================================================
//  BUILD BOARD CARDS
// ============================================================
async function buildBoardCards() {
    const isCorner = id => [0, 10, 20, 30].includes(id);

    for (const sq of BOARD_SQUARES) {
        const corner = isCorner(sq.id);
        const W = corner ? 3.2 : 2.2;
        const H = corner ? 3.2 : 2.2;

        const geo = new THREE.BoxGeometry(W, 0.08, H);
        const texture = await createCardTexture(sq);

        // Side material (dark border)
        const sideMat = new THREE.MeshStandardMaterial({ color: 0x111118, roughness: 0.7 });
        // Top face (texture)
        const topMat = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.45, metalness: 0.05 });
        // Bottom face
        const botMat = new THREE.MeshStandardMaterial({ color: 0x1a1a2e, roughness: 1 });

        const materials = [sideMat, sideMat, topMat, botMat, sideMat, sideMat];
        const mesh = new THREE.Mesh(geo, materials);

        const pos = getBoardPosition(sq.id);
        mesh.position.set(pos.x, cardBaseY, pos.z);
        mesh.rotation.y = pos.rot;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData = { squareId: sq.id, baseY: cardBaseY, isHovered: false, targetY: cardBaseY };

        scene.add(mesh);
        cardMeshes[sq.id] = mesh;

        // Glow ring (hidden by default)
        const ringGeo = new THREE.RingGeometry(W * 0.55, W * 0.65, 32);
        const ringMat = new THREE.MeshBasicMaterial({ color: 0xffd700, transparent: true, opacity: 0, side: THREE.DoubleSide });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(pos.x, 0.12, pos.z);
        scene.add(ring);
        highlightRings[sq.id] = ring;
    }
}

// ============================================================
//  CENTER LOGO
// ============================================================
function buildCenterLogo() {
    const W = 10, H = 10;
    const canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Background
    const grd = ctx.createRadialGradient(256,256,50,256,256,300);
    grd.addColorStop(0,'rgba(108,99,255,0.15)');
    grd.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle = grd;
    ctx.fillRect(0,0,512,512);

    // Title
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.font = 'bold 80px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(108,99,255,0.8)';
    ctx.shadowBlur = 20;
    ctx.fillText('WEBPOLY', 256, 220);
    ctx.shadowBlur = 0;

    ctx.font = '36px Arial';
    ctx.fillStyle = 'rgba(108,99,255,0.9)';
    ctx.fillText('3D', 256, 300);

    ctx.font = '22px Arial';
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.fillText('İstanbul Emlak Oyunu', 256, 360);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const geo = new THREE.PlaneGeometry(W, H);
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true });
    const logo = new THREE.Mesh(geo, mat);
    logo.rotation.x = -Math.PI / 2;
    logo.position.set(0, 0.05, 0);
    scene.add(logo);
}

// ============================================================
//  PLAYER TOKENS
// ============================================================
export function createOrUpdateTokens(players) {
    players.forEach((p, idx) => {
        if (!tokenMeshes[p.id]) {
            const geo = new THREE.CylinderGeometry(0.22, 0.28, 0.55, 16);
            const mat = new THREE.MeshStandardMaterial({
                color: new THREE.Color(PLAYER_COLORS[idx % PLAYER_COLORS.length]),
                roughness: 0.3, metalness: 0.7,
                emissive: new THREE.Color(PLAYER_COLORS[idx % PLAYER_COLORS.length]),
                emissiveIntensity: 0.2
            });
            const mesh = new THREE.Mesh(geo, mat);
            mesh.castShadow = true;
            scene.add(mesh);
            tokenMeshes[p.id] = mesh;
        }
        if (!p.isBankrupt) {
            positionToken(p.id, p.position, idx, players.filter(x=>x.position===p.position).indexOf(p));
        } else {
            tokenMeshes[p.id].visible = false;
        }
    });
}

function positionToken(playerId, squareId, playerIdx, offset) {
    const mesh = tokenMeshes[playerId];
    if (!mesh) return;
    mesh.visible = true;
    const pos = getBoardPosition(squareId);
    // Offset tokens on same square
    const ox = (offset % 2) * 0.5 - 0.25;
    const oz = Math.floor(offset / 2) * 0.5 - 0.25;
    mesh.position.set(pos.x + ox, 0.55, pos.z + oz);
}

// ============================================================
//  TOKEN ANIMATION
// ============================================================
export function animateToken(playerId, oldPos, newPos, steps) {
    if (steps <= 0) return;
    animatingToken = true;
    let current = oldPos;
    let stepsDone = 0;

    const step = () => {
        current = (current + 1) % BOARD_SIZE;
        stepsDone++;
        const pos = getBoardPosition(current);
        const mesh = tokenMeshes[playerId];
        if (mesh) {
            // Arc jump
            const startPos = mesh.position.clone();
            const endX = pos.x, endZ = pos.z;
            const arcH = 1.5;
            let t = 0;
            const dur = 280;
            const start = performance.now();

            const tween = (now) => {
                t = Math.min((now - start) / dur, 1);
                mesh.position.x = THREE.MathUtils.lerp(startPos.x, endX, t);
                mesh.position.z = THREE.MathUtils.lerp(startPos.z, endZ, t);
                mesh.position.y = 0.55 + Math.sin(t * Math.PI) * arcH;
                if (t < 1) {
                    requestAnimationFrame(tween);
                } else {
                    mesh.position.y = 0.55;
                    // Pulse ring on landing
                    pulseHighlight(current);
                    if (stepsDone < steps) {
                        setTimeout(step, 60);
                    } else {
                        animatingToken = false;
                        highlightSquare(current, true);
                    }
                }
            };
            requestAnimationFrame(tween);
        }
    };
    setTimeout(step, 300);
}

// ============================================================
//  HIGHLIGHTS
// ============================================================
export function highlightSquare(squareId, on) {
    // Clear all
    Object.values(highlightRings).forEach(r => {
        r.material.opacity = 0;
    });
    if (on && highlightRings[squareId]) {
        highlightRings[squareId].material.opacity = 0.7;
    }
}

function pulseHighlight(squareId) {
    const ring = highlightRings[squareId];
    if (!ring) return;
    ring.material.opacity = 1;
    setTimeout(() => { if(ring) ring.material.opacity = 0; }, 400);
}

// ============================================================
//  OWNERSHIP INDICATORS
// ============================================================
export function updateOwnerStripes(properties, players) {
    BOARD_SQUARES.forEach(sq => {
        const mesh = cardMeshes[sq.id];
        if (!mesh) return;
        const prop = properties[sq.id];
        if (prop) {
            const ownerIdx = players.findIndex(p => p.id === prop.ownerId);
            const color = PLAYER_COLORS[ownerIdx % PLAYER_COLORS.length];
            // Emissive glow to show ownership
            mesh.material[2].emissive = new THREE.Color(color);
            mesh.material[2].emissiveIntensity = prop.level > 0 ? 0.15 + prop.level * 0.08 : 0.08;
        } else {
            mesh.material[2].emissive = new THREE.Color(0x000000);
            mesh.material[2].emissiveIntensity = 0;
        }
    });
}

// ============================================================
//  HOVER DETECTION
// ============================================================
function onMouseMove(event) {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObjects(cardMeshes.filter(Boolean));

    // Reset previous hover
    if (hoverTarget && (!hits.length || hits[0].object !== hoverTarget)) {
        hoverTarget.userData.targetY = hoverTarget.userData.baseY;
        hoverTarget = null;
    }
    if (hits.length) {
        const obj = hits[0].object;
        obj.userData.targetY = cardHoverY;
        hoverTarget = obj;
        document.body.style.cursor = 'pointer';
    } else {
        document.body.style.cursor = 'default';
    }
}

// ============================================================
//  ANIMATION LOOP
// ============================================================
function animate() {
    requestAnimationFrame(animate);

    // Smooth card hover lift
    cardMeshes.forEach(mesh => {
        if (!mesh) return;
        mesh.position.y = THREE.MathUtils.lerp(mesh.position.y, mesh.userData.targetY, 0.12);
    });

    // Pulse rings breathing
    const t = performance.now() * 0.001;
    Object.values(highlightRings).forEach(ring => {
        if (ring.material.opacity > 0.05) {
            ring.material.opacity = 0.5 + 0.3 * Math.sin(t * 3);
        }
    });

    controls.update();
    renderer.render(scene, camera);
}

// ============================================================
//  RESIZE
// ============================================================
function onResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}
