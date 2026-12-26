import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.174.0/build/three.module.js";

const API_URL = "https://nexvora-web.vercel.app/api/nexvora-ai";
const VOICE_API_URL = "https://nexvora-web.vercel.app/api/nexvora-ai/voice";
const WELCOME_EN =
  "Hey! I'm NEXVORA AI. Welcome to Kaustubh's portfolio. I'm here to help you explore his work, skills, projects, and NEXVORA Web. What would you like to know?";
const WELCOME_HI =
  "नमस्ते! मैं नेक्सवोरा एआई हूँ — कौस्तुभ के पोर्टफोलियो और नेक्सवोरा वेब की आधिकारिक एआई असिस्टेंट। आप मुझसे उनके प्रोजेक्ट्स, स्किल्स, सेवाओं या नई वेबसाइट बनवाने के बारे में कुछ भी पूछ सकते हैं!";

const QUICK_EN = [
  "Who is Kaustubh?",
  "Show live websites",
  "What are his skills?",
  "How can I hire Kaustubh?",
];

const QUICK_HI = [
  "कौस्तुभ कौन हैं?",
  "लाइव प्रोजेक्ट्स दिखाओ",
  "नेक्सवोरा वेब क्या है?",
  "संपर्क कैसे करें?",
];

function cleanSpeechText(raw) {
  return String(raw || "")
    .replace(/NEXVORA\.WEB/gi, "Nex-vora Web")
    .replace(/NEXVORA\s+AI/gi, "Nex-vora A I")
    .replace(/\bNEXVORA\b/gi, "Nex-vora")
    .replace(/\bCEO\b/g, "C E O")
    .replace(/UI\s*\/\s*UX/gi, "U I and U X")
    .replace(/₹1,00,000/g, "1 lakh rupees")
    .replace(/₹([0-9,]+)/g, "$1 rupees")
    .replace(/[•↗*#`_]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

let robotState = "idle";
let robotFaceMood = "normal";
let robotTheme = "silver";
let robotAction = null;
let robotClockTime = 0;

const THEME_PALETTES = {
  silver: { body: 0xe8eef8, crest: 0x1d4ed8, glow: 0x00c8ff, ring: 0x00e5ff },
  gold: { body: 0xf5c542, crest: 0xb91c1c, glow: 0x38bdf8, ring: 0xfacc15 },
  dark: { body: 0x262f42, crest: 0x7c3aed, glow: 0xa855f7, ring: 0xc084fc },
  pink: { body: 0xf9d5e5, crest: 0xdb2777, glow: 0xf472b6, ring: 0xf472b6 },
  green: { body: 0xd1fae5, crest: 0x059669, glow: 0x10b981, ring: 0x34d399 },
};

function playEffectSound(kind) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    if (kind === "slap") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.14);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.28);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.35);
      setTimeout(() => ctx.close().catch(() => {}), 500);
    } else if (kind === "flip") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(1280, now + 0.36);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.85);
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.22);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.92);
      setTimeout(() => ctx.close().catch(() => {}), 1100);
    } else if (kind === "spin") {
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(980, now + 0.5);
      osc.frequency.exponentialRampToValueAtTime(280, now + 1.05);
      lfo.frequency.setValueAtTime(18, now);
      lfoGain.gain.setValueAtTime(65, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      lfo.start(now);
      osc.start(now);
      lfo.stop(now + 1.12);
      osc.stop(now + 1.12);
      setTimeout(() => ctx.close().catch(() => {}), 1300);
    } else if (kind === "dance") {
      const notes = [523.25, 659.25, 783.99, 659.25, 587.33, 739.99, 880, 783.99, 523.25, 659.25, 783.99, 1046.5];
      const bass = [130.81, 130.81, 146.83, 164.81, 130.81, 196.0];
      notes.forEach((freq, i) => {
        const t0 = now + i * 0.18;
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "triangle";
        o.frequency.setValueAtTime(freq, t0);
        g.gain.setValueAtTime(0.001, t0);
        g.gain.linearRampToValueAtTime(0.11, t0 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.16);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(t0);
        o.stop(t0 + 0.17);
      });
      bass.forEach((freq, i) => {
        const t0 = now + i * 0.36;
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(freq, t0);
        o.frequency.exponentialRampToValueAtTime(freq * 0.65, t0 + 0.22);
        g.gain.setValueAtTime(0.18, t0);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.25);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(t0);
        o.stop(t0 + 0.26);
      });
      setTimeout(() => ctx.close().catch(() => {}), 2600);
    } else if (kind === "punch") {
      const boom = ctx.createOscillator();
      const boomGain = ctx.createGain();
      boom.type = "sine";
      boom.frequency.setValueAtTime(160, now + 0.32);
      boom.frequency.exponentialRampToValueAtTime(36, now + 0.68);
      boomGain.gain.setValueAtTime(0.001, now);
      boomGain.gain.setValueAtTime(0.35, now + 0.32);
      boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
      boom.connect(boomGain);
      boomGain.connect(ctx.destination);
      boom.start(now + 0.31);
      boom.stop(now + 0.74);
      const bufferSize = Math.floor(ctx.sampleRate * 0.24);
      const noiseBuf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.22));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuf;
      const filter = ctx.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.setValueAtTime(2200, now + 0.33);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.24, now + 0.33);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.56);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now + 0.33);
      setTimeout(() => ctx.close().catch(() => {}), 1000);
    }
  } catch {}
}

function triggerRobotAction(type) {
  const duration =
    type === "dance"
      ? 2.4
      : type === "punch"
      ? 1.55
      : type === "slap-left" || type === "slap-right"
      ? 1.75
      : 1.15;
  robotAction = { type, startTime: robotClockTime, duration };
}

function playHologramChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const g = ctx.createGain();
    o1.type = "sine";
    o1.frequency.setValueAtTime(340, now);
    o1.frequency.exponentialRampToValueAtTime(880, now + 0.32);
    o2.type = "triangle";
    o2.frequency.setValueAtTime(510, now);
    o2.frequency.exponentialRampToValueAtTime(1320, now + 0.36);
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(0.08, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);
    o1.connect(g);
    o2.connect(g);
    g.connect(ctx.destination);
    o1.start(now);
    o2.start(now);
    o1.stop(now + 0.5);
    o2.stop(now + 0.5);
    setTimeout(() => ctx.close().catch(() => {}), 600);
  } catch {}
}

function mountThreeRobot(container, size, hologramMode = false) {
  try {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(hologramMode ? 36 : 34, 1, 0.1, 50);
    camera.position.set(0, hologramMode ? -0.15 : 0.15, hologramMode ? 5.65 : 4.15);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(size, size);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xdbeafe, 1.0));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(3, 4.5, 4);
    scene.add(keyLight);

    const blueRim = new THREE.PointLight(0x00aaff, 5.2, 12);
    blueRim.position.set(-2.6, 1.2, 2.8);
    scene.add(blueRim);

    const violetUnder = new THREE.PointLight(hologramMode ? 0x8b5cf6 : 0x00e5ff, 4.0, 10);
    violetUnder.position.set(2.2, -2.2, 2.2);
    scene.add(violetUnder);

    const cyanUnder = new THREE.PointLight(0x00e5ff, 4.5, 10);
    cyanUnder.position.set(0, -2.6, 1.4);
    scene.add(cyanUnder);

    const robotGroup = new THREE.Group();
    scene.add(robotGroup);

    const silverMetal = new THREE.MeshStandardMaterial({
      color: 0xe8eef8,
      metalness: 0.8,
      roughness: 0.18,
    });
    const darkTrim = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.85,
      roughness: 0.28,
    });
    const crestBlueMetal = new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      emissive: 0x0a2e8a,
      emissiveIntensity: 0.55,
      metalness: 0.82,
      roughness: 0.22,
    });
    const visorMat = new THREE.MeshStandardMaterial({
      color: 0x04070f,
      metalness: 0.92,
      roughness: 0.08,
    });
    const eyeMat = new THREE.MeshStandardMaterial({
      color: 0x00e5ff,
      emissive: 0x00c8ff,
      emissiveIntensity: 2.5,
      roughness: 0.1,
    });
    const earGlowMat = new THREE.MeshStandardMaterial({
      color: 0x00c8ff,
      emissive: 0x00aaff,
      emissiveIntensity: 2.2,
      roughness: 0.15,
    });
    const mouthMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x00d4ff,
      emissiveIntensity: 2.2,
      roughness: 0.15,
    });
    const holoRingMat = new THREE.MeshBasicMaterial({
      color: 0x00e5ff,
      transparent: true,
      opacity: 0.55,
    });

    const headGroup = new THREE.Group();
    robotGroup.add(headGroup);

    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.95, 36, 36), silverMetal);
    helmet.scale.set(1.06, 0.96, 0.96);
    headGroup.add(helmet);

    const crest = new THREE.Mesh(
      new THREE.TorusGeometry(0.56, 0.11, 14, 28, Math.PI * 0.72),
      crestBlueMetal
    );
    crest.rotation.y = Math.PI / 2;
    crest.rotation.z = Math.PI * 0.14;
    crest.position.set(0, 0.56, -0.02);
    headGroup.add(crest);

    const visor = new THREE.Mesh(new THREE.SphereGeometry(0.84, 32, 32), visorMat);
    visor.scale.set(0.96, 0.74, 0.44);
    visor.position.set(0, -0.02, 0.62);
    headGroup.add(visor);

    const visorRim = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.032, 14, 42), darkTrim);
    visorRim.scale.set(1.06, 0.84, 1);
    visorRim.position.set(0, -0.02, 0.84);
    headGroup.add(visorRim);

    // LED Pixel-Art Emoji Face Display inside the robot's obsidian visor!
    const faceCanvas = document.createElement("canvas");
    faceCanvas.width = 256;
    faceCanvas.height = 192;
    const faceCtx = faceCanvas.getContext("2d");
    const faceTexture = new THREE.CanvasTexture(faceCanvas);
    faceTexture.magFilter = THREE.NearestFilter;
    faceTexture.minFilter = THREE.NearestFilter;

    const faceScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.16, 0.86),
      new THREE.MeshBasicMaterial({ map: faceTexture, transparent: true, toneMapped: false })
    );
    faceScreen.position.set(0, -0.02, 0.99);
    headGroup.add(faceScreen);

    function drawPixelGrid(rows, palette, glowColor) {
      if (!faceCtx) return;
      faceCtx.clearRect(0, 0, 256, 192);
      const pxW = 256 / 16;
      const pxH = 192 / 12;
      faceCtx.shadowColor = glowColor;
      faceCtx.shadowBlur = 10;
      for (let r = 0; r < Math.min(12, rows.length); r++) {
        const line = rows[r];
        for (let c = 0; c < Math.min(16, line.length); c++) {
          const color = palette[line[c]];
          if (!color) continue;
          faceCtx.fillStyle = color;
          faceCtx.fillRect(Math.floor(c * pxW) + 2, Math.floor(r * pxH) + 2, Math.ceil(pxW) - 4, Math.ceil(pxH) - 4);
        }
      }
      faceTexture.needsUpdate = true;
    }

    function renderPixelFace(mood, mode, isBlinking, isSlapped, isPunching, t) {
      const speakOpen = mode === "speaking" && Math.sin(t * 16) > 0;
      const tearTick = Math.floor(t * 4) % 2;
      if (isSlapped) {
        drawPixelGrid([
          "................","..YY........YY..",".Y..Y......Y..Y.","..YY........YY..",
          "................","......OOOO......",".....O....O.....",".....O....O.....",
          "......OOOO......","................","................","................"
        ], { Y: "#FACC15", O: "#FF6B35" }, "#FACC15");
        return;
      }
      if (isPunching || mood === "angry") {
        drawPixelGrid([
          "................","..RR........RR..","...RR......RR...","..RRR......RRR..",
          "..RRR......RRR..","................","................",".....RRRRRR.....",
          "....RR....RR....","....R......R....","................","................"
        ], { R: "#FF3B30" }, "#FF3B30");
        return;
      }
      if (mood === "happy") {
        drawPixelGrid([
          "................","................","...CC......CC...","..C..C....C..C..",
          "................",".PP..........PP.",".PP..........PP.","....CC....CC....",
          ".....CCCCCC.....", speakOpen ? "......WWWW......" : "................",
          "................","................"
        ], { C: "#00E5FF", P: "#FF66B2", W: "#FFFFFF" }, "#00E5FF");
        return;
      }
      if (mood === "sad") {
        drawPixelGrid([
          "................","................","...BB......BB...","..BBB......BBB..",
          "..BBB......BBB..", tearTick ? "..TT........TT.." : "................",
          tearTick ? "..TT........TT.." : "..TT........TT..",".....BBBBBB.....",
          "....BB....BB....","...B........B...","................","................"
        ], { B: "#60A5FA", T: "#00E5FF" }, "#3B82F6");
        return;
      }
      if (mood === "cool") {
        drawPixelGrid([
          "................","................",".CCCCCCCCCCCCCC.",".CGGGGC..CGGGGC.",
          ".CGGGGC..CGGGGC.","..CCCC....CCCC..","................",".........CCC....",
          ".....CCCCC......", speakOpen ? "......CCC......." : "................",
          "................","................"
        ], { C: "#00E5FF", G: "#0F172A" }, "#00E5FF");
        return;
      }
      if (mood === "wink") {
        drawPixelGrid([
          "................","................","...CC...........","..CCCC....CCCC..",
          "..CCCC..........","................","....CCCCCCCC....",".....CCPPCC.....",
          "......PPPP......","......PPPP......","................","................"
        ], { C: "#00E5FF", P: "#FF5C8A" }, "#00E5FF");
        return;
      }
      if (mood === "laugh") {
        drawPixelGrid([
          "................","..CC........CC..","...CC......CC...","..CC........CC..",
          "................",".TT..WWWWWW..TT.",".TT.WWRRRRWW.TT.","....WWRRRRWW....",
          ".....WWWWWW.....","................","................","................"
        ], { C: "#00E5FF", T: "#38BDF8", W: "#FFFFFF", R: "#FF5C8A" }, "#00E5FF");
        return;
      }
      if (isBlinking) {
        drawPixelGrid([
          "................","................","................","..CCCC....CCCC..",
          "................","................","................",
          speakOpen ? ".....CCCCCC....." : ".....CC..CC.....",
          speakOpen ? ".....CCCCCC....." : "......CCCC......",
          "................","................","................"
        ], { C: "#00E5FF" }, "#00E5FF");
      } else {
        drawPixelGrid([
          "................","................","...CC......CC...","..CCCC....CCCC..",
          "..CCCC....CCCC..","...CC......CC...","................",
          speakOpen ? "....CCCCCCCC...." : "................",
          speakOpen ? ".....CCCCCC....." : "......CCCC......",
          "................","................","................"
        ], { C: "#00E5FF" }, "#00E5FF");
      }
    }

    const eyeGeo = new THREE.BoxGeometry(0.001, 0.001, 0.001);
    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.visible = false;
    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    rightEye.visible = false;
    const leftBrow = new THREE.Mesh(eyeGeo, eyeMat);
    leftBrow.visible = false;
    const rightBrow = new THREE.Mesh(eyeGeo, eyeMat);
    rightBrow.visible = false;
    const coolShades = new THREE.Mesh(eyeGeo, eyeMat);
    coolShades.visible = false;

    const dizzyStars = new THREE.Group();
    dizzyStars.position.set(0, 1.08, 0);
    dizzyStars.visible = false;
    const starMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfacc15,
      emissiveIntensity: 2.6,
    });
    const starGeo = new THREE.OctahedronGeometry(0.1, 0);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const st = new THREE.Mesh(starGeo, starMat);
      st.position.set(Math.cos(a) * 0.72, 0, Math.sin(a) * 0.72);
      dizzyStars.add(st);
    }
    headGroup.add(dizzyStars);

    const mouthGroup = new THREE.Group();
    mouthGroup.visible = false;
    const mouthBars = [];

    for (const side of [-1, 1]) {
      const earBase = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.18, 24), darkTrim);
      earBase.rotation.z = Math.PI / 2;
      earBase.position.set(side * 1.0, -0.02, 0.02);
      headGroup.add(earBase);

      const earRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.032, 12, 28), earGlowMat);
      earRing.rotation.y = Math.PI / 2;
      earRing.position.set(side * 1.09, -0.02, 0.02);
      headGroup.add(earRing);
    }

    let leftArm = null;
    let rightArm = null;
    let chestCore = null;
    let holoRings = null;
    const holoParticles = [];

    if (hologramMode) {
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.24, 24), darkTrim);
      neck.position.set(0, -0.96, 0);
      robotGroup.add(neck);

      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.34, 1.02, 32), silverMetal);
      torso.position.set(0, -1.52, 0);
      robotGroup.add(torso);

      const torsoBottom = new THREE.Mesh(new THREE.SphereGeometry(0.34, 20, 16), darkTrim);
      torsoBottom.position.set(0, -2.02, 0);
      robotGroup.add(torsoBottom);

      const chestTrim = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.032, 12, 28), darkTrim);
      chestTrim.position.set(0, -1.46, 0.56);
      robotGroup.add(chestTrim);

      chestCore = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 20), eyeMat);
      chestCore.scale.set(1, 1, 0.5);
      chestCore.position.set(0, -1.46, 0.55);
      robotGroup.add(chestCore);

      const armGeo = new THREE.CapsuleGeometry(0.13, 0.56, 10, 18);
      leftArm = new THREE.Mesh(armGeo, silverMetal);
      leftArm.position.set(-0.92, -1.54, 0.06);
      leftArm.rotation.z = -0.34;
      robotGroup.add(leftArm);

      rightArm = new THREE.Mesh(armGeo, silverMetal);
      rightArm.position.set(0.92, -1.54, 0.06);
      rightArm.rotation.z = 0.34;
      robotGroup.add(rightArm);

      holoRings = new THREE.Group();
      holoRings.position.set(0, -1.35, 0);
      holoRings.rotation.x = 0.28;
      robotGroup.add(holoRings);

      const r1 = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.018, 12, 56), holoRingMat);
      r1.rotation.x = Math.PI / 2;
      holoRings.add(r1);

      const r2 = new THREE.Mesh(
        new THREE.TorusGeometry(1.88, 0.014, 12, 56, Math.PI * 1.45),
        holoRingMat
      );
      r2.rotation.x = Math.PI / 2;
      r2.position.y = -0.18;
      holoRings.add(r2);

      const pGeo = new THREE.SphereGeometry(0.032, 8, 8);
      for (let i = 0; i < 16; i++) {
        const p = new THREE.Mesh(pGeo, earGlowMat);
        const angle = (i / 16) * Math.PI * 2;
        const radius = 1.15 + (i % 3) * 0.36;
        p.position.set(Math.cos(angle) * radius, -2.1 + (i % 5) * 0.65, Math.sin(angle) * radius);
        p.userData = { angle, radius, speed: 0.45 + (i % 4) * 0.18 };
        robotGroup.add(p);
        holoParticles.push(p);
      }
    }

    const orbitGroup = new THREE.Group();
    orbitGroup.position.set(0, hologramMode ? -1.4 : -0.18, 0);
    orbitGroup.rotation.x = 0.32;
    robotGroup.add(orbitGroup);

    const dotGeo = new THREE.SphereGeometry(0.028, 8, 8);
    for (let i = 0; i < 32; i++) {
      const angle = (i / 32) * Math.PI * 2;
      const radius = hologramMode ? 1.65 : 1.48;
      const dot = new THREE.Mesh(dotGeo, earGlowMat);
      dot.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
      orbitGroup.add(dot);
    }

    let lookX = 0;
    let lookY = 0;
    window.addEventListener(
      "pointermove",
      (e) => {
        lookX = Math.max(-0.55, Math.min(0.55, ((e.clientX / window.innerWidth) * 2 - 1) * 0.52));
        lookY = Math.max(-0.32, Math.min(0.32, ((e.clientY / window.innerHeight) * 2 - 1) * 0.32));
      },
      { passive: true }
    );

    const clock = new THREE.Clock();
    let nextBlink = 2.4;

    function animate() {
      requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      if (hologramMode) robotClockTime = t;
      const mode = robotState;
      const mood = robotFaceMood;
      const pal = THEME_PALETTES[robotTheme] || THEME_PALETTES.silver;
      silverMetal.color.setHex(pal.body);
      crestBlueMetal.color.setHex(pal.crest);
      earGlowMat.color.setHex(pal.glow);
      earGlowMat.emissive.setHex(pal.glow);
      holoRingMat.color.setHex(pal.ring);

      let actP = -1;
      let actType = null;
      if (hologramMode && robotAction) {
        const el = t - robotAction.startTime;
        if (el <= robotAction.duration) {
          actP = el / robotAction.duration;
          actType = robotAction.type;
        } else {
          robotAction = null;
        }
      }
      const isSlapped = actType === "slap-left" || actType === "slap-right";
      const isPunching = actType === "punch";

      const baseY = hologramMode ? 0.38 : 0;
      let by =
        baseY +
        Math.sin(t * (mode === "happy" || mood === "happy" ? 4.0 : 2.1)) *
          (mood === "sad" ? 0.04 : 0.085);
      let bx = 0;
      let bz = 0;
      let brx = 0;
      let bry = 0;
      let brz = 0;

      if (actType === "flip") {
        brx = -actP * Math.PI * 2;
        by = baseY + Math.sin(actP * Math.PI) * 0.62;
      } else if (actType === "spin") {
        bry = actP * Math.PI * 4;
        by = baseY + Math.sin(actP * Math.PI) * 0.35;
      } else if (actType === "dance") {
        bx = Math.sin(actP * Math.PI * 6) * 0.28;
        by = baseY + Math.abs(Math.sin(actP * Math.PI * 6)) * 0.24;
        brz = Math.sin(actP * Math.PI * 6) * 0.16;
        bry = Math.sin(actP * Math.PI * 3) * 0.35;
        if (actP >= 0.42 && actP <= 0.78) {
          const fp = (actP - 0.42) / 0.36;
          brx = -fp * Math.PI * 2;
          by = baseY + Math.sin(fp * Math.PI) * 0.65;
        }
      } else if (isPunching) {
        if (actP < 0.25) {
          const k = actP / 0.25;
          bz = -0.75 * k;
          bry = -0.35 * k;
        } else if (actP < 0.45) {
          const k = (actP - 0.25) / 0.2;
          bz = -0.75 + 3.1 * k;
          bry = -0.35 + 0.72 * k;
          by = baseY + 0.25 * k;
        } else {
          const k = (actP - 0.45) / 0.55;
          bz = 2.35 * (1 - k);
          bry = 0.37 * (1 - k);
          by = baseY + 0.25 * (1 - k);
        }
      } else if (isSlapped) {
        const dir = actType === "slap-left" ? 1 : -1;
        const dec = 1 - actP;
        bx = dir * Math.sin(actP * Math.PI * 4) * 0.36 * dec;
        brz = -dir * Math.sin(actP * Math.PI * 5) * 0.42 * dec;
        bry = dir * Math.sin(actP * Math.PI * 3) * 0.7 * dec;
      }

      robotGroup.position.set(bx, by, bz);
      robotGroup.rotation.set(brx, bry, brz);

      dizzyStars.visible = isSlapped;
      if (isSlapped) dizzyStars.rotation.y = t * 7.5;

      orbitGroup.rotation.y =
        t * (actType === "spin" ? 6.0 : mode === "thinking" ? 2.5 : mode === "listening" ? 1.8 : 0.8);

      if (holoRings) {
        holoRings.rotation.y = -t * (actType === "spin" ? 5.5 : mode === "speaking" ? 1.8 : 0.9);
      }
      if (leftArm && rightArm) {
        if (actType === "spin" || actType === "flip") {
          leftArm.rotation.z = -1.25;
          rightArm.rotation.z = 1.25;
        } else if (actType === "dance") {
          const d = Math.sin(t * 14) * 0.65;
          leftArm.rotation.z = -0.75 + d;
          rightArm.rotation.z = 0.75 + d;
        } else if (isSlapped) {
          leftArm.rotation.z = -1.1 + Math.sin(t * 22) * 0.3;
          rightArm.rotation.z = 1.1 - Math.sin(t * 22) * 0.3;
        } else {
          const w =
            mode === "speaking"
              ? Math.sin(t * 7.5) * 0.24
              : mode === "happy" || mood === "happy"
              ? Math.sin(t * 5.5) * 0.28
              : Math.sin(t * 1.8) * 0.06;
          leftArm.rotation.z = -0.34 - w;
          rightArm.rotation.z = 0.34 + w;
        }
      }
      if (chestCore) {
        const pulse =
          mode === "speaking" || isSlapped
            ? 1 + Math.abs(Math.sin(t * 12)) * 0.28
            : 1 + Math.sin(t * 2.5) * 0.07;
        chestCore.scale.set(pulse, pulse, 0.5);
      }
      for (const p of holoParticles) {
        const { angle, radius, speed } = p.userData;
        p.position.y += 0.012 * speed * (mode === "speaking" ? 1.8 : 1);
        if (p.position.y > 1.4) p.position.y = -2.2;
        const a = angle + t * 0.45 * speed;
        p.position.x = Math.cos(a) * radius;
        p.position.z = Math.sin(a) * radius;
      }

      let ry = lookX;
      let rx = lookY;
      let rz = 0;
      if (mood === "sad") {
        rx = lookY * 0.5 + 0.18;
        rz = -0.1;
      } else if (mood === "angry") {
        rx = lookY * 0.7 - 0.08;
        rz = Math.sin(t * 24) * 0.025;
      } else if (mood === "cool") {
        rz = 0.09;
      }
      if (mode === "listening") {
        rz = Math.sin(t * 2.5) * 0.12 + 0.08;
      } else if (mode === "thinking") {
        ry = Math.sin(t * 2.2) * 0.28;
      } else if (mode === "speaking") {
        ry = lookX * 0.75 + Math.sin(t * 5.2) * 0.08;
      }
      headGroup.rotation.y += (ry - headGroup.rotation.y) * 0.12;
      headGroup.rotation.x += (rx - headGroup.rotation.x) * 0.12;
      headGroup.rotation.z += (rz - headGroup.rotation.z) * 0.12;

      coolShades.visible = mood === "cool" && !isSlapped;

      if (isSlapped || mode === "error") {
        eyeMat.color.setHex(0xf97316);
        eyeMat.emissive.setHex(0xef4444);
        leftBrow.rotation.z = Math.PI / 2 + 0.35;
        rightBrow.rotation.z = Math.PI / 2 - 0.35;
      } else if (mood === "angry") {
        eyeMat.color.setHex(0xff3b30);
        eyeMat.emissive.setHex(0xdc2626);
        leftBrow.rotation.z = Math.PI / 2 - 0.42;
        rightBrow.rotation.z = Math.PI / 2 + 0.42;
      } else if (mood === "sad") {
        eyeMat.color.setHex(0x60a5fa);
        eyeMat.emissive.setHex(0x3b82f6);
        leftBrow.rotation.z = Math.PI / 2 + 0.38;
        rightBrow.rotation.z = Math.PI / 2 - 0.38;
      } else {
        eyeMat.color.setHex(0x00e5ff);
        eyeMat.emissive.setHex(0x00c8ff);
        leftBrow.rotation.z = Math.PI / 2 + 0.12;
        rightBrow.rotation.z = Math.PI / 2 - 0.12;
      }

      let blinkY = 1;
      let isBlinking = false;
      if (t >= nextBlink) {
        const el = t - nextBlink;
        if (el < 0.16) {
          isBlinking = true;
          blinkY = Math.max(0.08, Math.abs(Math.cos((el / 0.16) * Math.PI)));
        } else nextBlink = t + 2.8 + Math.random() * 2.6;
      }
      renderPixelFace(mood, mode, isBlinking, isSlapped, isPunching, t);
      if (isSlapped) {
        leftEye.scale.set(1.25, 0.38, 1);
        rightEye.scale.set(0.85, 1.15, 1);
      } else if (mood === "happy" || mode === "happy") {
        leftEye.scale.set(1.18, 0.65 * blinkY, 1);
        rightEye.scale.set(1.18, 0.65 * blinkY, 1);
      } else {
        leftEye.scale.set(1, blinkY, 1);
        rightEye.scale.set(1, blinkY, 1);
      }

      if (mode === "speaking") {
        mouthGroup.visible = true;
        mouthBars.forEach((b, i) => {
          b.scale.set(0.55 + Math.abs(Math.sin(t * 14 + i * 1.4)) * 1.45, 1.15, 1);
        });
      } else if (mood === "happy" || mode === "happy") {
        mouthGroup.visible = true;
        mouthBars.forEach((b, i) => b.scale.set(i === 1 ? 1.35 : 0.8, 0.85, 1));
      } else if (mood === "angry" || isSlapped) {
        mouthGroup.visible = true;
        mouthBars.forEach((b) => b.scale.set(0.9, 1.25, 1));
      } else if (mood === "sad") {
        mouthGroup.visible = true;
        mouthBars.forEach((b, i) => b.scale.set(i === 1 ? 0.55 : 0.4, 0.7, 1));
      } else {
        mouthGroup.visible = false;
      }

      renderer.render(scene, camera);
    }
    animate();
  } catch (err) {
    console.warn("NEXVORA 3D robot fallback:", err);
  }
}

function initNexvoraWidget() {
  if (document.getElementById("nxai-root")) return;

  let lang = "en";
  let voiceOn = true;
  let isListening = false;
  let liveTalk = false;
  let loading = false;
  let hasGreeted = false;
  let recognition = null;
  const history = [];

  const waveBarsHtml = Array.from({ length: 24 })
    .map(
      (_, i) =>
        `<span class="nxai-holo-bar" style="animation-delay:${((i % 7) * 0.09).toFixed(2)}s"></span>`
    )
    .join("");

  const root = document.createElement("div");
  root.id = "nxai-root";
  root.className = "nxai-root";
  root.innerHTML = `
    <div class="nxai-panel" id="nxaiPanel" role="dialog" aria-label="NEXVORA AI Assistant">
      <div class="nxai-crack-overlay" id="nxaiCrackOverlay">
        <svg viewBox="0 0 300 300" style="width:100%;height:100%;opacity:0.92;filter:drop-shadow(0 0 12px rgba(0,229,255,0.95))">
          <g stroke="#E0F7FF" stroke-width="2" fill="none" stroke-linecap="round">
            <circle cx="150" cy="120" r="14" stroke="#FF4D4F" stroke-width="2.5"></circle>
            <path d="M150 120 L85 45 L40 20 M150 120 L225 38 L275 18 M150 120 L268 128 L295 145 M150 120 L232 225 L268 278 M150 120 L135 235 L118 290 M150 120 L55 182 L12 215 M150 120 L35 105 L8 88"></path>
            <path d="M112 78 L155 62 L196 76 M195 124 L182 170 L142 184 L95 156 L92 112" stroke-width="1.2" opacity="0.8"></path>
          </g>
        </svg>
      </div>
      <div class="nxai-header">
        <div class="nxai-header-left">
          <div>
            <div class="nxai-name">NEXVORA AI</div>
            <div class="nxai-status" id="nxaiStatus">Online · Ready</div>
          </div>
        </div>
        <div class="nxai-header-actions">
          <button type="button" class="nxai-icon-btn" id="nxaiTalkBtn" title="Hands-free continuous conversation">🎙️ Talk</button>
          <button type="button" class="nxai-icon-btn" id="nxaiLangBtn" title="Switch English / Hindi">EN</button>
          <button type="button" class="nxai-icon-btn" id="nxaiVoiceBtn" title="Toggle AI Voice">🔊</button>
          <button type="button" class="nxai-icon-btn" id="nxaiMinBtn" title="Minimize">—</button>
          <button type="button" class="nxai-icon-btn" id="nxaiCloseBtn" title="Close">✕</button>
        </div>
      </div>

      <div class="nxai-holo-stage">
        <div class="nxai-holo-scanlines"></div>
        <div class="nxai-holo-cone"></div>
        <div class="nxai-holo-burst" id="nxaiBurst"></div>
        <div class="nxai-holo-wave" id="nxaiWave">${waveBarsHtml}</div>
        <div class="nxai-float-bubble nxai-float-left"><span></span><span></span><span></span></div>
        <div class="nxai-float-bubble nxai-float-right">&lt;/&gt;</div>
        <div class="nxai-slap-bubble" id="nxaiSlapBubble"></div>
        <div class="nxai-holo-robot" id="nxaiHoloRobot" title="Click or tap the robot to slap / poke!"></div>
        <div class="nxai-holo-pad"></div>
      </div>

      <div class="nxai-mood-bar">
        <div class="nxai-mood-group" id="nxaiMoodGroup">
          <button type="button" class="nxai-mood-btn nxai-selected" data-mood="normal" title="Normal">🤖</button>
          <button type="button" class="nxai-mood-btn" data-mood="happy" title="Happy">😊</button>
          <button type="button" class="nxai-mood-btn" data-mood="angry" title="Angry">😠</button>
          <button type="button" class="nxai-mood-btn" data-mood="sad" title="Sad">😢</button>
          <button type="button" class="nxai-mood-btn" data-mood="cool" title="Cool">😎</button>
          <button type="button" class="nxai-mood-btn" data-mood="wink" title="Wink">😜</button>
          <button type="button" class="nxai-mood-btn" data-mood="laugh" title="Laugh">😂</button>
        </div>
        <div class="nxai-mood-group">
          <button type="button" class="nxai-stunt-btn" data-stunt="flip">⚡ Flip</button>
          <button type="button" class="nxai-stunt-btn" data-stunt="spin">🌀 Spin</button>
          <button type="button" class="nxai-stunt-btn" data-stunt="dance">💃 Dance</button>
        </div>
      </div>

      <div class="nxai-skin-row">
        <span class="nxai-skin-label">Robot Skin:</span>
        <div class="nxai-skin-dots">
          <button type="button" class="nxai-skin-dot nxai-selected" data-skin="silver" style="background:#E8EEF8" title="Silver Cyber"></button>
          <button type="button" class="nxai-skin-dot" data-skin="gold" style="background:#F5C542" title="Iron Gold"></button>
          <button type="button" class="nxai-skin-dot" data-skin="dark" style="background:#1E293B" title="Stealth Purple"></button>
          <button type="button" class="nxai-skin-dot" data-skin="pink" style="background:#F9A8D4" title="Rose Cyber"></button>
          <button type="button" class="nxai-skin-dot" data-skin="green" style="background:#6EE7B7" title="Emerald Matrix"></button>
        </div>
      </div>

      <div class="nxai-messages" id="nxaiMessages"></div>
      <div class="nxai-speak-bar" id="nxaiSpeakBar">
        <span>Speaking response...</span>
        <button type="button" class="nxai-stop-btn" id="nxaiStopSpeakBtn">■ Stop</button>
      </div>
      <div class="nxai-quick-row" id="nxaiQuickRow"></div>
      <form class="nxai-form" id="nxaiForm">
        <button type="button" class="nxai-mic-btn" id="nxaiMicBtn" title="Click and speak — analyzes automatically">🎙️</button>
        <input type="text" class="nxai-input" id="nxaiInput" placeholder="Ask about Kaustubh, time, GK, or NEXVORA..." />
        <button type="submit" class="nxai-send-btn" id="nxaiSendBtn" title="Send">➤</button>
      </form>
    </div>
    <button type="button" class="nxai-launcher" id="nxaiLauncher" aria-label="Open NEXVORA AI">
      <div class="nxai-launcher-avatar" id="nxaiLauncherAvatar"></div>
      <div class="nxai-launcher-label">
        <span class="nxai-launcher-title">NEXVORA AI <span class="nxai-dot-pulse"></span></span>
        <span class="nxai-launcher-sub">Click to project hologram</span>
      </div>
    </button>
  `;
  document.body.appendChild(root);

  const panel = document.getElementById("nxaiPanel");
  const burstEl = document.getElementById("nxaiBurst");
  const waveEl = document.getElementById("nxaiWave");
  const messagesEl = document.getElementById("nxaiMessages");
  const statusEl = document.getElementById("nxaiStatus");
  const quickRow = document.getElementById("nxaiQuickRow");
  const inputEl = document.getElementById("nxaiInput");
  const formEl = document.getElementById("nxaiForm");
  const micBtn = document.getElementById("nxaiMicBtn");
  const talkBtn = document.getElementById("nxaiTalkBtn");
  const langBtn = document.getElementById("nxaiLangBtn");
  const voiceBtn = document.getElementById("nxaiVoiceBtn");
  const speakBar = document.getElementById("nxaiSpeakBar");
  const stopSpeakBtn = document.getElementById("nxaiStopSpeakBtn");

  mountThreeRobot(document.getElementById("nxaiLauncherAvatar"), 62, false);
  const holoRobotEl = document.getElementById("nxaiHoloRobot");
  const slapBubbleEl = document.getElementById("nxaiSlapBubble");
  mountThreeRobot(holoRobotEl, 184, true);

  let slapTimer = null;
  let slapIdx = 0;
  function showBubble(msg, ms = 2000) {
    if (!slapBubbleEl) return;
    slapBubbleEl.textContent = msg;
    slapBubbleEl.classList.add("nxai-show");
    clearTimeout(slapTimer);
    slapTimer = setTimeout(() => slapBubbleEl.classList.remove("nxai-show"), ms);
  }

  // Face emoji customizer buttons
  root.querySelectorAll(".nxai-mood-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      robotFaceMood = btn.getAttribute("data-mood") || "normal";
      root.querySelectorAll(".nxai-mood-btn").forEach((b) => b.classList.remove("nxai-selected"));
      btn.classList.add("nxai-selected");
    });
  });

  // Robot skin customizer
  root.querySelectorAll(".nxai-skin-dot").forEach((dot) => {
    dot.addEventListener("click", () => {
      robotTheme = dot.getAttribute("data-skin") || "silver";
      root.querySelectorAll(".nxai-skin-dot").forEach((d) => d.classList.remove("nxai-selected"));
      dot.classList.add("nxai-selected");
    });
  });

  // Stunt buttons (with custom SFX + Dance Music + Auto Happy & Backflip on Dance!)
  root.querySelectorAll(".nxai-stunt-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const stunt = btn.getAttribute("data-stunt") || "flip";
      if (stunt === "dance") {
        robotFaceMood = "happy";
        root.querySelectorAll(".nxai-mood-btn").forEach((b) =>
          b.classList.toggle("nxai-selected", b.getAttribute("data-mood") === "happy")
        );
      }
      playEffectSound(stunt);
      triggerRobotAction(stunt);
      const map = { flip: "⚡ 360° Backflip!", spin: "🌀 Tornado Spin!", dance: "🎵 Happy Dance + Backflip!" };
      showBubble(map[stunt] || "⚡ Stunt!", stunt === "dance" ? 2400 : 1600);
    });
  });

  // Talking Tom Slap -> 3rd slap triggers ANGRY SCREEN PUNCH!
  let slapStreak = 0;
  let lastSlapMs = 0;
  const crackOverlay = document.getElementById("nxaiCrackOverlay");
  holoRobotEl.addEventListener("click", (e) => {
    const now = Date.now();
    if (now - lastSlapMs < 4500) slapStreak += 1;
    else slapStreak = 1;
    lastSlapMs = now;

    if (slapStreak >= 3) {
      slapStreak = 0;
      robotFaceMood = "angry";
      root.querySelectorAll(".nxai-mood-btn").forEach((b) =>
        b.classList.toggle("nxai-selected", b.getAttribute("data-mood") === "angry")
      );
      playEffectSound("punch");
      triggerRobotAction("punch");
      setTimeout(() => {
        panel.classList.remove("nxai-shake");
        void panel.offsetWidth;
        panel.classList.add("nxai-shake");
        if (crackOverlay) crackOverlay.classList.add("nxai-show");
        setTimeout(() => panel.classList.remove("nxai-shake"), 520);
        setTimeout(() => crackOverlay && crackOverlay.classList.remove("nxai-show"), 2400);
      }, 330);
      const angryLine =
        lang === "hi"
          ? "बस करो! अब बहुत हो गया, नेक्सवोरा एआई से पंगा मत लो!"
          : "That's enough! Don't mess with NEXVORA AI!";
      showBubble(`💢 ${angryLine}`, 2600);
      if (voiceOn && !isListening) speakText(angryLine);
      return;
    }

    const rect = holoRobotEl.getBoundingClientRect();
    const hitLeft = e.clientX - rect.left < rect.width / 2;
    playEffectSound("slap");
    triggerRobotAction(hitLeft ? "slap-left" : "slap-right");
    const pool =
      lang === "hi"
        ? ["अरे! धीरे मारो, मेरे सर्किट हिल गए!", "आउच! फिर मारा तो स्क्रीन पर पंच मारूँगी!", "हे! मेरा होलोग्राम हिल गया!"]
        : ["Ouch! Hey, watch the titanium!", "Whoa! Do that again and I'll punch the screen!", "Hey! That tickled my sensors!"];
    const line = pool[slapIdx % pool.length];
    slapIdx += 1;
    showBubble(`💥 ${line}`, 2200);
    if (voiceOn && !isListening) speakText(line);
  });

  const statusLabels = {
    idle: "Hologram Active · Ready",
    listening: "Listening...",
    thinking: "Thinking...",
    speaking: "Speaking...",
    happy: "Happy to Help",
    error: "Connection Issue",
  };

  function setRobotState(next) {
    robotState = next;
    if (statusEl) statusEl.textContent = statusLabels[next] || "Online";
    if (next === "speaking" || next === "listening") {
      waveEl.classList.add("nxai-active");
    } else {
      waveEl.classList.remove("nxai-active");
    }
  }

  let activeAudio = null;
  let activeAudioUrl = null;
  let cachedVoices = [];
  if ("speechSynthesis" in window) {
    const loadV = () => {
      const list = window.speechSynthesis.getVoices();
      if (list.length) cachedVoices = list;
    };
    loadV();
    window.speechSynthesis.onvoiceschanged = loadV;
  }

  function stopSpeaking() {
    if (activeAudio) {
      try {
        activeAudio.pause();
        activeAudio.currentTime = 0;
      } catch {}
      activeAudio = null;
    }
    if (activeAudioUrl) {
      URL.revokeObjectURL(activeAudioUrl);
      activeAudioUrl = null;
    }
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    speakBar.classList.remove("nxai-active");
    setRobotState("idle");
  }

  async function speakText(text) {
    if (!voiceOn) return;
    const clean = cleanSpeechText(text);
    if (!clean) return;
    stopSpeaking();

    // 1. Try ElevenLabs Neural Voice Pack (EN / Hindi / Hinglish)
    try {
      const res = await fetch(VOICE_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: clean.slice(0, 1800) }),
      });
      if (res.ok && (res.headers.get("content-type") || "").includes("audio")) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        activeAudio = audio;
        activeAudioUrl = url;
        audio.onplay = () => {
          speakBar.classList.add("nxai-active");
          setRobotState("speaking");
        };
        audio.onended = () => {
          speakBar.classList.remove("nxai-active");
          setRobotState("happy");
          if (activeAudioUrl === url) {
            URL.revokeObjectURL(url);
            activeAudioUrl = null;
          }
          activeAudio = null;
          if (liveTalk) {
            setTimeout(() => startVoiceListening(), 420);
          } else {
            setTimeout(() => setRobotState("idle"), 1800);
          }
        };
        audio.onerror = () => {
          speakBar.classList.remove("nxai-active");
          setRobotState("idle");
        };
        await audio.play();
        return;
      }
    } catch {}

    // 2. Fallback: Realistic Female Browser Neural Voice (Never drops in Hindi or English!)
    if (!("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      await new Promise((r) => setTimeout(r, 60));
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = lang === "hi" ? "hi-IN" : "en-IN";
      u.rate = lang === "hi" ? 0.96 : 0.99;
      u.pitch = lang === "hi" ? 1.06 : 1.08;
      const voices = cachedVoices.length
        ? cachedVoices
        : window.speechSynthesis.getVoices();
      const patterns =
        lang === "hi"
          ? [/swara.*natural/i, /swara/i, /google.*हिन्दी/i, /google.*hindi/i, /lekha/i, /kalpana/i, /heera/i, /neerja/i, /female/i]
          : [
              /aria.*natural/i,
              /jenny.*natural/i,
              /neerja.*natural/i,
              /sonia.*natural/i,
              /google uk english female/i,
              /google us english/i,
              /samantha/i,
              /zira/i,
              /heera/i,
              /victoria/i,
              /karen/i,
              /female/i,
            ];
      let chosen = null;
      for (const p of patterns) {
        chosen = voices.find((v) => p.test(v.name));
        if (chosen) break;
      }
      if (!chosen) {
        chosen =
          lang === "hi"
            ? voices.find((v) => v.lang.toLowerCase().startsWith("hi")) ||
              voices.find((v) => v.lang.toLowerCase() === "en-in") ||
              voices[0]
            : voices.find((v) => v.lang.toLowerCase().startsWith("en")) || voices[0];
      }
      if (chosen) u.voice = chosen;
      window.__nxaiUtterance = u;
      u.onstart = () => {
        speakBar.classList.add("nxai-active");
        setRobotState("speaking");
      };
      u.onend = () => {
        speakBar.classList.remove("nxai-active");
        setRobotState("happy");
        if (liveTalk) {
          setTimeout(() => startVoiceListening(), 420);
        } else {
          setTimeout(() => setRobotState("idle"), 1800);
        }
      };
      u.onerror = () => {
        speakBar.classList.remove("nxai-active");
        setRobotState("idle");
      };
      window.speechSynthesis.speak(u);
    } catch {}
  }

  function appendMessage(role, text, actions = [], previews = []) {
    const wrap = document.createElement("div");
    wrap.className = `nxai-msg-wrap ${role === "user" ? "nxai-user" : "nxai-bot"}`;
    const bubble = document.createElement("div");
    bubble.className = "nxai-bubble";
    bubble.textContent = text;
    wrap.appendChild(bubble);

    if (previews && previews.length) {
      const pRow = document.createElement("div");
      pRow.className = "nxai-previews-row";
      previews.forEach((site) => {
        const card = document.createElement("a");
        card.className = "nxai-preview-card";
        card.href = site.url;
        card.target = "_blank";
        card.rel = "noopener noreferrer";
        card.innerHTML = `
          <div class="nxai-preview-img-wrap">
            <img class="nxai-preview-img" src="${site.image}" alt="${site.name}" loading="lazy" />
            <span class="nxai-preview-badge">LIVE ↗</span>
          </div>
          <div class="nxai-preview-meta">
            <div class="nxai-preview-title">${site.name}</div>
            <div class="nxai-preview-cat">${site.category}</div>
          </div>
        `;
        pRow.appendChild(card);
      });
      wrap.appendChild(pRow);
    }

    if (actions && actions.length) {
      const row = document.createElement("div");
      row.className = "nxai-actions-row";
      actions.forEach((a) => {
        const el = document.createElement("a");
        el.className = "nxai-action-chip";
        el.href = a.href;
        if (a.external) {
          el.target = "_blank";
          el.rel = "noopener noreferrer";
        }
        el.textContent = a.label;
        row.appendChild(el);
      });
      wrap.appendChild(row);
    }

    messagesEl.appendChild(wrap);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function getWelcomeForLang(mode) {
    return mode === "hi" ? WELCOME_HI : WELCOME_EN;
  }

  function renderQuickChips() {
    quickRow.innerHTML = "";
    const list = lang === "hi" ? QUICK_HI : QUICK_EN;
    list.forEach((q) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "nxai-quick-chip";
      btn.textContent = q;
      btn.addEventListener("click", () => sendMessage(q));
      quickRow.appendChild(btn);
    });
  }

  async function sendMessage(text) {
    const trimmed = String(text || "").trim();
    if (!trimmed || loading) return;
    stopSpeaking();
    appendMessage("user", trimmed);
    history.push({ role: "user", text: trimmed });
    inputEl.value = "";
    loading = true;
    setRobotState("thinking");

    try {
      const now = new Date();
      const clientTimezone =
        Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Kolkata";
      const clientTime = now.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
      const clientDate = now.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      });
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          lang,
          site: "portfolio",
          clientTime,
          clientDate,
          clientTimezone,
          history: history.slice(-6),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to respond right now.");
      const reply = String(data.reply || "");
      appendMessage("assistant", reply, data.actions || [], data.previews || []);
      history.push({ role: "assistant", text: reply });
      setRobotState(data.mood === "happy" ? "happy" : "idle");
      if (voiceOn && reply) speakText(reply);
    } catch (err) {
      appendMessage(
        "assistant",
        err instanceof Error ? err.message : "Temporary connection error."
      );
      setRobotState("error");
      setTimeout(() => setRobotState("idle"), 2400);
    } finally {
      loading = false;
    }
  }

  document.getElementById("nxaiLauncher").addEventListener("click", () => {
    const willOpen = !panel.classList.contains("nxai-open");
    if (willOpen) {
      playHologramChime();
      panel.classList.add("nxai-open");
      burstEl.classList.remove("nxai-fire");
      void burstEl.offsetWidth;
      burstEl.classList.add("nxai-fire");
      if (!hasGreeted && voiceOn) {
        hasGreeted = true;
        setTimeout(() => speakText(getWelcomeForLang(lang)), 340);
      }
    } else {
      stopSpeaking();
      panel.classList.remove("nxai-open");
    }
  });
  document.getElementById("nxaiMinBtn").addEventListener("click", () => {
    stopSpeaking();
    panel.classList.remove("nxai-open");
  });
  document.getElementById("nxaiCloseBtn").addEventListener("click", () => {
    stopSpeaking();
    panel.classList.remove("nxai-open");
  });
  stopSpeakBtn.addEventListener("click", stopSpeaking);

  voiceBtn.addEventListener("click", () => {
    voiceOn = !voiceOn;
    if (!voiceOn) stopSpeaking();
    voiceBtn.textContent = voiceOn ? "🔊" : "🔇";
  });

  langBtn.addEventListener("click", () => {
    lang = lang === "en" ? "hi" : "en";
    langBtn.textContent = lang === "en" ? "EN" : "हिंदी";
    inputEl.placeholder =
      lang === "hi"
        ? "कौस्तुभ या नेक्सवोरा वेब के बारे में पूछें..."
        : "Ask about Kaustubh, projects, or NEXVORA...";
    stopSpeaking();
    renderQuickChips();
    const greeting = getWelcomeForLang(lang);
    appendMessage("assistant", greeting);
    if (voiceOn) speakText(greeting);
  });

  let holdMode = false;
  let holdingMic = false;
  let holdStartMs = 0;
  let capturedSpeech = "";
  let speechSent = false;

  function setMicUi(active) {
    if (active) {
      micBtn.classList.add("nxai-listening");
      micBtn.textContent = "🔴";
    } else {
      micBtn.classList.remove("nxai-listening");
      micBtn.textContent = "🎙️";
    }
  }

  function startVoiceListening(isHold = false) {
    if (isListening) return;
    const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Rec) {
      appendMessage(
        "assistant",
        lang === "hi"
          ? "माइक्रोफ़ोन के लिए कृपया Google Chrome या Microsoft Edge का उपयोग करें।"
          : "Microphone voice input requires Google Chrome or Microsoft Edge. Please open in Chrome/Edge or type below."
      );
      return;
    }
    stopSpeaking();
    holdMode = isHold;
    holdingMic = isHold;
    holdStartMs = Date.now();
    capturedSpeech = "";
    speechSent = false;

    recognition = new Rec();
    recognition.lang = lang === "hi" ? "hi-IN" : "en-US";
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      isListening = true;
      setMicUi(true);
      inputEl.placeholder = isHold
        ? lang === "hi"
          ? "🔴 रिकॉर्ड हो रहा है... भेजने के लिए छोड़ें!"
          : "🔴 Recording... Release mic to send!"
        : lang === "hi"
        ? "🎙️ सुन रही हूँ... अब बोलिए!"
        : "🎙️ Listening... Speak now!";
      setRobotState("listening");
    };

    recognition.onresult = (ev) => {
      let full = "";
      let isFinal = false;
      for (let i = 0; i < ev.results.length; i++) {
        const item = ev.results[i];
        full += item?.[0]?.transcript || "";
        if (item?.isFinal) isFinal = true;
      }
      const trimmed = full.trim();
      if (trimmed) {
        capturedSpeech = trimmed;
        inputEl.value = capturedSpeech;
      }

      if (!holdingMic && isFinal && trimmed && !speechSent) {
        speechSent = true;
        isListening = false;
        setMicUi(false);
        try { recognition.stop(); } catch {}
        sendMessage(trimmed);
      }
    };

    recognition.onerror = (ev) => {
      isListening = false;
      holdingMic = false;
      setMicUi(false);
      const code = ev?.error || "";
      if (code === "not-allowed" || code === "service-not-allowed") {
        liveTalk = false;
        talkBtn.textContent = "🎙️ Talk";
        appendMessage(
          "assistant",
          lang === "hi"
            ? "माइक्रोफ़ोन की अनुमति बंद है। कृपया ब्राउज़र के एड्रेस बार में माइक Allow करें और दोबारा बोलें।"
            : "Microphone permission is blocked. Click the lock/mic icon in your browser address bar, allow Microphone, and hold the mic button again."
        );
        setRobotState("error");
      } else if (code === "no-speech") {
        showBubble(lang === "hi" ? "आवाज़ नहीं सुनाई दी — दोबारा बोलें" : "Didn't hear you — hold & speak clearly", 2000);
        setRobotState("idle");
      } else if (code !== "aborted") {
        setRobotState("idle");
      }
    };

    recognition.onend = () => {
      isListening = false;
      setMicUi(false);
      inputEl.placeholder =
        lang === "hi"
          ? "कौस्तुभ या नेक्सवोरा वेब के बारे में पूछें..."
          : "Ask about Kaustubh, projects, or NEXVORA...";
      if (capturedSpeech && !speechSent) {
        speechSent = true;
        const finalMsg = capturedSpeech;
        capturedSpeech = "";
        holdingMic = false;
        sendMessage(finalMsg);
      } else {
        holdingMic = false;
        setRobotState("idle");
      }
    };

    isListening = true;
    setMicUi(true);
    setRobotState("listening");
    try { recognition.start(); } catch {
      isListening = false;
      holdingMic = false;
      setMicUi(false);
      setRobotState("idle");
    }
  }

  function stopHoldAndSend() {
    if (!holdingMic) return;
    const heldMs = Date.now() - holdStartMs;
    if (heldMs < 350) {
      holdingMic = false;
      holdMode = false;
      return;
    }
    holdingMic = false;
    if (recognition) {
      try { recognition.stop(); } catch {}
    }
    setTimeout(() => {
      if (capturedSpeech && !speechSent) {
        speechSent = true;
        const finalMsg = capturedSpeech;
        capturedSpeech = "";
        isListening = false;
        setMicUi(false);
        sendMessage(finalMsg);
      }
    }, 320);
  }

  talkBtn.addEventListener("click", () => {
    liveTalk = !liveTalk;
    talkBtn.textContent = liveTalk ? "🎙️ Live On" : "🎙️ Talk";
    if (liveTalk) {
      voiceOn = true;
      voiceBtn.textContent = "🔊";
      startVoiceListening(false);
    } else {
      holdingMic = false;
      if (isListening && recognition) {
        try { recognition.stop(); } catch {}
        isListening = false;
        setMicUi(false);
      }
      stopSpeaking();
    }
  });

  micBtn.addEventListener("click", () => {
    if (isListening) {
      holdingMic = false;
      try { recognition && recognition.stop(); } catch {}
      isListening = false;
      setMicUi(false);
      setRobotState("idle");
    } else {
      startVoiceListening(false);
    }
  });

  formEl.addEventListener("submit", (e) => {
    e.preventDefault();
    sendMessage(inputEl.value);
  });

  renderQuickChips();
  appendMessage("assistant", WELCOME_EN, [
    {
      label: "Visit NEXVORA.WEB ↗",
      href: "https://nexvora-web.vercel.app/",
      external: true,
    },
    {
      label: "Start a Project ↗",
      href: "https://nexvora-web.vercel.app/#contact",
      external: true,
    },
  ]);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initNexvoraWidget);
} else {
  initNexvoraWidget();
}
