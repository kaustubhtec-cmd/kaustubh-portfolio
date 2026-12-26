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

    const eyeGeo = new THREE.CapsuleGeometry(0.115, 0.16, 10, 18);
    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-0.27, 0.02, 0.96);
    headGroup.add(leftEye);

    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    rightEye.position.set(0.27, 0.02, 0.96);
    headGroup.add(rightEye);

    const mouthGroup = new THREE.Group();
    mouthGroup.position.set(0, -0.26, 0.95);
    const mouthBars = [];
    for (let i = -1; i <= 1; i++) {
      const bar = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.08, 8, 12), mouthMat);
      bar.position.set(i * 0.1, 0, 0);
      bar.rotation.z = Math.PI / 2;
      mouthGroup.add(bar);
      mouthBars.push(bar);
    }
    headGroup.add(mouthGroup);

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
        lookX = Math.max(-0.26, Math.min(0.26, ((e.clientX / window.innerWidth) * 2 - 1) * 0.24));
        lookY = Math.max(-0.16, Math.min(0.16, ((e.clientY / window.innerHeight) * 2 - 1) * 0.16));
      },
      { passive: true }
    );

    const clock = new THREE.Clock();
    let nextBlink = 2.4;

    function animate() {
      requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const mode = robotState;

      const baseY = hologramMode ? 0.38 : 0;
      robotGroup.position.y =
        baseY +
        Math.sin(t * (mode === "happy" ? 4.2 : 2.1)) *
          (mode === "happy" ? 0.13 : mode === "speaking" ? 0.1 : 0.075);
      orbitGroup.rotation.y =
        t * (mode === "thinking" ? 2.5 : mode === "listening" ? 1.8 : 0.8);

      if (holoRings) {
        holoRings.rotation.y = -t * (mode === "speaking" ? 1.8 : 0.9);
      }
      if (leftArm && rightArm) {
        const w =
          mode === "speaking"
            ? Math.sin(t * 7.5) * 0.22
            : mode === "happy"
            ? Math.sin(t * 5.5) * 0.28
            : Math.sin(t * 1.8) * 0.06;
        leftArm.rotation.z = -0.34 - w;
        rightArm.rotation.z = 0.34 + w;
      }
      if (chestCore) {
        const pulse =
          mode === "speaking"
            ? 1 + Math.abs(Math.sin(t * 11)) * 0.24
            : 1 + Math.sin(t * 2.5) * 0.06;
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
      if (mode === "listening") {
        rz = Math.sin(t * 2.5) * 0.12 + 0.08;
        rx = -0.06;
      } else if (mode === "thinking") {
        ry = Math.sin(t * 2.2) * 0.24;
      } else if (mode === "speaking") {
        ry = lookX * 0.6 + Math.sin(t * 5.2) * 0.09;
      } else if (mode === "happy") {
        rz = Math.sin(t * 6) * 0.1;
      } else if (mode === "error") {
        rz = -0.14;
      }
      headGroup.rotation.y += (ry - headGroup.rotation.y) * 0.08;
      headGroup.rotation.x += (rx - headGroup.rotation.x) * 0.08;
      headGroup.rotation.z += (rz - headGroup.rotation.z) * 0.08;

      if (mode === "error") {
        eyeMat.color.setHex(0xf97316);
        eyeMat.emissive.setHex(0xea580c);
      } else {
        eyeMat.color.setHex(0x00e5ff);
        eyeMat.emissive.setHex(0x00c8ff);
      }

      let blinkY = 1;
      if (t >= nextBlink) {
        const el = t - nextBlink;
        if (el < 0.16) blinkY = Math.max(0.08, Math.abs(Math.cos((el / 0.16) * Math.PI)));
        else nextBlink = t + 2.8 + Math.random() * 2.6;
      }
      leftEye.scale.set(1, blinkY, 1);
      rightEye.scale.set(1, blinkY, 1);

      if (mode === "speaking") {
        mouthGroup.visible = true;
        mouthBars.forEach((b, i) => {
          b.scale.set(0.55 + Math.abs(Math.sin(t * 14 + i * 1.4)) * 1.45, 1.15, 1);
        });
      } else if (mode === "happy") {
        mouthGroup.visible = true;
        mouthBars.forEach((b, i) => b.scale.set(i === 1 ? 1.25 : 0.75, 0.85, 1));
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
        <div class="nxai-holo-robot" id="nxaiHoloRobot"></div>
        <div class="nxai-holo-pad"></div>
      </div>

      <div class="nxai-messages" id="nxaiMessages"></div>
      <div class="nxai-speak-bar" id="nxaiSpeakBar">
        <span>Speaking response...</span>
        <button type="button" class="nxai-stop-btn" id="nxaiStopSpeakBtn">■ Stop</button>
      </div>
      <div class="nxai-quick-row" id="nxaiQuickRow"></div>
      <form class="nxai-form" id="nxaiForm">
        <button type="button" class="nxai-mic-btn" id="nxaiMicBtn" title="Voice Input">🎙️</button>
        <input type="text" class="nxai-input" id="nxaiInput" placeholder="Ask about Kaustubh, projects, or NEXVORA..." />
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
  mountThreeRobot(document.getElementById("nxaiHoloRobot"), 184, true);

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

    // 2. Fallback: Realistic Female ("Girl") Browser Neural Voice (EN / Hindi / Hinglish)
    if (!("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = lang === "hi" ? "hi-IN" : "en-IN";
      u.rate = lang === "hi" ? 0.95 : 0.99;
      u.pitch = lang === "hi" ? 1.05 : 1.08;
      const voices = cachedVoices.length
        ? cachedVoices
        : window.speechSynthesis.getVoices();
      const patterns =
        lang === "hi"
          ? [/swara.*natural/i, /swara/i, /google.*हिन्दी/i, /google.*hindi/i, /lekha/i, /kalpana/i, /female/i]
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
        chosen = voices.find((v) =>
          lang === "hi"
            ? v.lang.toLowerCase().startsWith("hi")
            : v.lang.toLowerCase().startsWith("en")
        );
      }
      if (chosen) u.voice = chosen;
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
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          lang,
          site: "portfolio",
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
  let capturedSpeech = "";
  let speechSent = false;

  function startVoiceListening(isHold = false) {
    if (isListening) return;
    const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Rec) {
      appendMessage(
        "assistant",
        lang === "hi"
          ? "आपका ब्राउज़र वॉइस इनपुट सपोर्ट नहीं करता। कृपया Chrome या Edge का उपयोग करें।"
          : "Voice recognition works best in Chrome or Edge. Please try Chrome/Edge or type below."
      );
      return;
    }
    stopSpeaking();
    holdMode = isHold;
    holdingMic = isHold;
    capturedSpeech = "";
    speechSent = false;

    recognition = new Rec();
    recognition.lang = lang === "hi" ? "hi-IN" : "en-IN";
    recognition.continuous = isHold;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      isListening = true;
      micBtn.classList.add("nxai-listening");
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
      capturedSpeech = full.trim();
      inputEl.value = capturedSpeech;

      if (!holdMode && isFinal && capturedSpeech && !speechSent) {
        speechSent = true;
        isListening = false;
        micBtn.classList.remove("nxai-listening");
        try { recognition.stop(); } catch {}
        sendMessage(capturedSpeech);
      }
    };

    recognition.onerror = (ev) => {
      isListening = false;
      holdingMic = false;
      micBtn.classList.remove("nxai-listening");
      const code = ev?.error || "";
      if (code === "not-allowed" || code === "service-not-allowed") {
        liveTalk = false;
        talkBtn.textContent = "🎙️ Talk";
        appendMessage(
          "assistant",
          lang === "hi"
            ? "माइक्रोफ़ोन की अनुमति बंद है। कृपया ब्राउज़र के एड्रेस बार में माइक Allow करें और दोबारा बोलें।"
            : "Microphone permission is blocked. Please allow Microphone access in your browser address bar and hold the mic button to speak."
        );
        setRobotState("error");
      } else if (code === "no-speech") {
        setRobotState("idle");
      } else if (code !== "aborted") {
        setRobotState("error");
        setTimeout(() => setRobotState("idle"), 1600);
      }
    };

    recognition.onend = () => {
      isListening = false;
      micBtn.classList.remove("nxai-listening");
      inputEl.placeholder =
        lang === "hi"
          ? "कौस्तुभ या नेक्सवोरा वेब के बारे में पूछें..."
          : "Ask about Kaustubh, projects, or NEXVORA...";
      if (capturedSpeech && !speechSent) {
        speechSent = true;
        const finalMsg = capturedSpeech;
        capturedSpeech = "";
        sendMessage(finalMsg);
      } else {
        setRobotState("idle");
      }
    };

    isListening = true;
    micBtn.classList.add("nxai-listening");
    setRobotState("listening");
    try { recognition.start(); } catch {
      isListening = false;
      holdingMic = false;
      micBtn.classList.remove("nxai-listening");
      setRobotState("idle");
    }
  }

  function stopHoldAndSend() {
    if (!holdingMic) return;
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
        micBtn.classList.remove("nxai-listening");
        sendMessage(finalMsg);
      }
    }, 280);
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
        micBtn.classList.remove("nxai-listening");
      }
      stopSpeaking();
    }
  });

  micBtn.style.touchAction = "none";
  micBtn.style.userSelect = "none";
  micBtn.title = "Hold to record voice, release to send";
  micBtn.addEventListener("contextmenu", (e) => e.preventDefault());
  micBtn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    try { micBtn.setPointerCapture(e.pointerId); } catch {}
    startVoiceListening(true);
  });
  micBtn.addEventListener("pointerup", (e) => {
    e.preventDefault();
    stopHoldAndSend();
  });
  micBtn.addEventListener("pointercancel", () => stopHoldAndSend());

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
