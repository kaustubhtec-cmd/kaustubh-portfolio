import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.174.0/build/three.module.js";

const API_URL = "https://nexvora-web.vercel.app/api/nexvora-ai";
const WELCOME_EN =
  "Hey! I'm NEXVORA AI. Welcome to Kaustubh's portfolio. I'm here to help you explore his work, skills, projects and Web NEXVORA. What would you like to know?";
const WELCOME_HI =
  "नमस्ते! मैं NEXVORA AI हूँ — Kaustubh के पोर्टफोलियो और NEXVORA.WEB का आधिकारिक AI असिस्टेंट। आप मुझसे उनके प्रोजेक्ट्स, स्किल्स, सेवाओं या नई वेबसाइट बनवाने के बारे में कुछ भी पूछ सकते हैं!";

const QUICK_EN = [
  "Who is Kaustubh?",
  "Show live websites",
  "What are his skills?",
  "How can I hire Kaustubh?",
];

const QUICK_HI = [
  "Kaustubh कौन हैं?",
  "लाइव प्रोजेक्ट्स दिखाओ",
  "NEXVORA.WEB क्या है?",
  "संपर्क कैसे करें?",
];

let robotState = "idle";

function mountThreeRobot(container, size) {
  try {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
    camera.position.set(0, 0.15, 4.15);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(size, size);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xdbeafe, 0.95));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.3);
    keyLight.position.set(3, 4.5, 4);
    scene.add(keyLight);

    const blueRim = new THREE.PointLight(0x0088ff, 4.5, 10);
    blueRim.position.set(-2.5, 1.2, 2.5);
    scene.add(blueRim);

    const cyanUnder = new THREE.PointLight(0x00e5ff, 3.2, 8);
    cyanUnder.position.set(2.2, -1.6, 2.2);
    scene.add(cyanUnder);

    const robotGroup = new THREE.Group();
    scene.add(robotGroup);

    const silverMetal = new THREE.MeshStandardMaterial({
      color: 0xe8eef8,
      metalness: 0.78,
      roughness: 0.2,
    });
    const darkTrim = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.85,
      roughness: 0.28,
    });
    const crestBlueMetal = new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      emissive: 0x0a2e8a,
      emissiveIntensity: 0.5,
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
      emissiveIntensity: 2.3,
      roughness: 0.1,
    });
    const earGlowMat = new THREE.MeshStandardMaterial({
      color: 0x00b4ff,
      emissive: 0x0099ff,
      emissiveIntensity: 2.0,
      roughness: 0.15,
    });
    const mouthMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x00d4ff,
      emissiveIntensity: 2.0,
      roughness: 0.15,
    });

    const headGroup = new THREE.Group();
    robotGroup.add(headGroup);

    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.95, 36, 36),
      silverMetal
    );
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

    const visor = new THREE.Mesh(
      new THREE.SphereGeometry(0.84, 32, 32),
      visorMat
    );
    visor.scale.set(0.96, 0.74, 0.44);
    visor.position.set(0, -0.02, 0.62);
    headGroup.add(visor);

    const visorRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.74, 0.032, 14, 42),
      darkTrim
    );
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
      const bar = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.028, 0.08, 8, 12),
        mouthMat
      );
      bar.position.set(i * 0.1, 0, 0);
      bar.rotation.z = Math.PI / 2;
      mouthGroup.add(bar);
      mouthBars.push(bar);
    }
    headGroup.add(mouthGroup);

    for (const side of [-1, 1]) {
      const earBase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.26, 0.3, 0.18, 24),
        darkTrim
      );
      earBase.rotation.z = Math.PI / 2;
      earBase.position.set(side * 1.0, -0.02, 0.02);
      headGroup.add(earBase);

      const earRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.18, 0.032, 12, 28),
        earGlowMat
      );
      earRing.rotation.y = Math.PI / 2;
      earRing.position.set(side * 1.09, -0.02, 0.02);
      headGroup.add(earRing);
    }

    const orbitGroup = new THREE.Group();
    orbitGroup.position.set(0, -0.18, 0);
    orbitGroup.rotation.x = 0.32;
    robotGroup.add(orbitGroup);

    const dotGeo = new THREE.SphereGeometry(0.028, 8, 8);
    for (let i = 0; i < 32; i++) {
      const angle = (i / 32) * Math.PI * 2;
      const dot = new THREE.Mesh(dotGeo, earGlowMat);
      dot.position.set(Math.cos(angle) * 1.48, 0, Math.sin(angle) * 1.48);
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
    let nextBlink = 2.6;

    function animate() {
      requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const mode = robotState;

      robotGroup.position.y =
        Math.sin(t * (mode === "happy" ? 4.2 : 2.1)) *
        (mode === "happy" ? 0.13 : 0.075);
      orbitGroup.rotation.y =
        t * (mode === "thinking" ? 2.4 : mode === "listening" ? 1.8 : 0.75);

      let ry = lookX;
      let rx = lookY;
      let rz = 0;
      if (mode === "listening") {
        rz = Math.sin(t * 2.5) * 0.12 + 0.08;
        rx = -0.06;
      } else if (mode === "thinking") {
        ry = Math.sin(t * 2.2) * 0.24;
      } else if (mode === "speaking") {
        ry = lookX * 0.6 + Math.sin(t * 5.2) * 0.08;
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
  let loading = false;
  let recognition = null;
  const history = [];

  const root = document.createElement("div");
  root.id = "nxai-root";
  root.className = "nxai-root";
  root.innerHTML = `
    <div class="nxai-panel" id="nxaiPanel" role="dialog" aria-label="NEXVORA AI Assistant">
      <div class="nxai-header">
        <div class="nxai-header-left">
          <div class="nxai-header-avatar" id="nxaiHeaderAvatar"></div>
          <div>
            <div class="nxai-name">NEXVORA AI</div>
            <div class="nxai-status" id="nxaiStatus">Online · Ready</div>
          </div>
        </div>
        <div class="nxai-header-actions">
          <button type="button" class="nxai-icon-btn" id="nxaiLangBtn" title="Switch English / Hindi">EN</button>
          <button type="button" class="nxai-icon-btn" id="nxaiVoiceBtn" title="Toggle AI Voice">🔊</button>
          <button type="button" class="nxai-icon-btn" id="nxaiMinBtn" title="Minimize">—</button>
          <button type="button" class="nxai-icon-btn" id="nxaiCloseBtn" title="Close">✕</button>
        </div>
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
        <span class="nxai-launcher-sub">Ask me anything</span>
      </div>
    </button>
  `;
  document.body.appendChild(root);

  const panel = document.getElementById("nxaiPanel");
  const messagesEl = document.getElementById("nxaiMessages");
  const statusEl = document.getElementById("nxaiStatus");
  const quickRow = document.getElementById("nxaiQuickRow");
  const inputEl = document.getElementById("nxaiInput");
  const formEl = document.getElementById("nxaiForm");
  const micBtn = document.getElementById("nxaiMicBtn");
  const langBtn = document.getElementById("nxaiLangBtn");
  const voiceBtn = document.getElementById("nxaiVoiceBtn");
  const speakBar = document.getElementById("nxaiSpeakBar");
  const stopSpeakBtn = document.getElementById("nxaiStopSpeakBtn");

  mountThreeRobot(document.getElementById("nxaiLauncherAvatar"), 62);
  mountThreeRobot(document.getElementById("nxaiHeaderAvatar"), 52);

  const statusLabels = {
    idle: "Online · Ready",
    listening: "Listening...",
    thinking: "Thinking...",
    speaking: "Speaking...",
    happy: "Happy to Help",
    error: "Connection Issue",
  };

  function setRobotState(next) {
    robotState = next;
    if (statusEl) statusEl.textContent = statusLabels[next] || "Online";
  }

  function stopSpeaking() {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    speakBar.classList.remove("nxai-active");
    setRobotState("idle");
  }

  function speakText(text) {
    if (!voiceOn || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const clean = text.replace(/[•↗*#`_]/g, " ").replace(/\s+/g, " ").trim();
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = lang === "hi" ? "hi-IN" : "en-IN";
      u.rate = 1.02;
      u.onstart = () => {
        speakBar.classList.add("nxai-active");
        setRobotState("speaking");
      };
      u.onend = () => {
        speakBar.classList.remove("nxai-active");
        setRobotState("happy");
        setTimeout(() => setRobotState("idle"), 1800);
      };
      u.onerror = () => {
        speakBar.classList.remove("nxai-active");
        setRobotState("idle");
      };
      window.speechSynthesis.speak(u);
    } catch {}
  }

  function appendMessage(role, text, actions = []) {
    const wrap = document.createElement("div");
    wrap.className = `nxai-msg-wrap ${role === "user" ? "nxai-user" : "nxai-bot"}`;
    const bubble = document.createElement("div");
    bubble.className = "nxai-bubble";
    bubble.textContent = text;
    wrap.appendChild(bubble);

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

  function renderQuickChips() {
    quickRow.innerHTML = "";
    (lang === "hi" ? QUICK_HI : QUICK_EN).forEach((q) => {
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
      appendMessage("assistant", reply, data.actions || []);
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
    panel.classList.toggle("nxai-open");
  });
  document.getElementById("nxaiMinBtn").addEventListener("click", () => {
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
        ? "Kaustubh या NEXVORA.WEB के बारे में पूछें..."
        : "Ask about Kaustubh, projects, or NEXVORA...";
    stopSpeaking();
    renderQuickChips();
    appendMessage("assistant", lang === "hi" ? WELCOME_HI : WELCOME_EN);
  });

  micBtn.addEventListener("click", () => {
    if (isListening && recognition) {
      try { recognition.stop(); } catch {}
      isListening = false;
      micBtn.classList.remove("nxai-listening");
      setRobotState("idle");
      return;
    }
    const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Rec) {
      appendMessage(
        "assistant",
        lang === "hi"
          ? "आपका ब्राउज़र वॉइस इनपुट सपोर्ट नहीं करता।"
          : "Voice recognition is not supported in this browser."
      );
      return;
    }
    stopSpeaking();
    recognition = new Rec();
    recognition.lang = lang === "hi" ? "hi-IN" : "en-IN";
    recognition.interimResults = false;
    recognition.onresult = (ev) => {
      const t = ev.results?.[0]?.[0]?.transcript || "";
      isListening = false;
      micBtn.classList.remove("nxai-listening");
      if (t.trim()) sendMessage(t.trim());
    };
    recognition.onerror = () => {
      isListening = false;
      micBtn.classList.remove("nxai-listening");
      setRobotState("error");
      setTimeout(() => setRobotState("idle"), 1600);
    };
    recognition.onend = () => {
      isListening = false;
      micBtn.classList.remove("nxai-listening");
    };
    isListening = true;
    micBtn.classList.add("nxai-listening");
    setRobotState("listening");
    try { recognition.start(); } catch {}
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
