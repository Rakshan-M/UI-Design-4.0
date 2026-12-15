/* ==========================================================================
   UNIFIED LUMI WEBGL LIQUID GLASS AGENT & REAL-TIME TEXT REFRACTION LENS
   - Single living WebGL orb across the entire website (no duplicate static bot)
   - Compact zero-waste speech bubble + zero-overlap Ask AI pill
   - Seamless Chapter XI Takeover: hops out of sidebar chair, scales to 122px,
     and refracts/magnifies live DOM words pixel-by-pixel via Snell's Law GLSL!
   ========================================================================== */

(function () {
  const VERT_SRC = `
    attribute vec2 a_pos;
    varying vec2 v_uv;
    void main() {
      v_uv = a_pos * 0.5 + 0.5;
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  // Authentic Optical Liquid Glass GLSL Fragment Shader:
  // 3D Spherical Normal + Snell Chromatic RGB Refraction + Magnifying Center + Warm Iridescent Rim
  const FRAG_SRC = `
    precision highp float;
    varying vec2 v_uv;
    uniform sampler2D u_back;
    uniform float u_time;
    uniform float u_wave;
    uniform vec2 u_squish;
    uniform float u_wobble;
    uniform float u_lensMode; // 0.0 = compact companion, 1.0 = 122px transparent text-magnifying lens

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }
    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }
    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.5;
      for (int i = 0; i < 4; i++) {
        v += a * noise(p);
        p *= 2.03;
        a *= 0.5;
      }
      return v;
    }

    vec3 sampleFrost(vec2 uv, float radiusBlur) {
      if (radiusBlur < 0.0015) {
        return texture2D(u_back, clamp(uv, 0.01, 0.99)).rgb;
      }
      vec3 acc = vec3(0.0);
      for (int i = 0; i < 8; i++) {
        float fi = float(i);
        float rad = sqrt((fi + 0.5) / 8.0) * radiusBlur;
        float th = fi * 2.39996323;
        acc += texture2D(u_back, clamp(uv + vec2(cos(th), sin(th)) * rad, 0.01, 0.99)).rgb;
      }
      return acc / 8.0;
    }

    void main() {
      // 160x160 canvas overscans 120x120 sphere (0.75 NDC radius)
      vec2 p = (v_uv - 0.5) * 2.0;
      p.y = -p.y;

      p.x /= (1.0 + u_squish.x);
      p.y /= (1.0 + u_squish.y);

      float ang = atan(p.y, p.x);
      float wob = sin(ang * 3.0 + u_time * 4.0) * 0.015 * u_wobble
                + cos(ang * 5.0 - u_time * 5.4) * 0.009 * u_wobble;

      float sphereRad = 0.75 + wob;
      vec2 d = p / sphereRad;
      float r = length(d);

      float alpha = 1.0 - smoothstep(0.984, 1.012, r);
      if (alpha <= 0.002) {
        gl_FragColor = vec4(0.0);
        return;
      }

      float rc = min(r, 0.999);
      float z = sqrt(max(0.001, 1.0 - rc * rc));
      vec3 N = normalize(vec3(d.x, d.y, z));
      vec3 I = vec3(0.0, 0.0, -1.0);

      // True Spherical Snell's Law Liquid-Glass Magnification + RGB Chromatic Dispersion!
      // Magnifies center (~1.42x) and bends text strongly around the curved glass meniscus!
      vec3 refR = refract(I, N, 0.66);
      vec3 refG = refract(I, N, 0.635);
      vec3 refB = refract(I, N, 0.61);

      // Sphere radius in CSS px is 60 * scale; backdrop window is 220x220 CSS px centered on sphere
      // In lensMode (scale ~1.02), sphere radius is ~61px -> 61 / 110 = 0.555 of half-window!
      float winScale = mix(0.29, 0.54, u_lensMode);

      // Project refracted ray through glass thickness onto background plane
      float thickness = mix(0.52, 0.62, u_lensMode);
      vec2 uvR = vec2(0.5) + (d * 0.58 + refR.xy * thickness) * winScale;
      vec2 uvG = vec2(0.5) + (d * 0.58 + refG.xy * thickness) * winScale;
      vec2 uvB = vec2(0.5) + (d * 0.58 + refB.xy * thickness) * winScale;

      // Crystal clear in center so live underlying characters warp sharply, soft frost only near rim
      float edge = smoothstep(0.58, 1.0, rc);
      float frostAmt = mix(0.012, 0.0025, u_lensMode) + edge * mix(0.020, 0.011, u_lensMode);

      float colR = sampleFrost(uvR, frostAmt).r;
      float colG = sampleFrost(uvG, frostAmt).g;
      float colB = sampleFrost(uvB, frostAmt).b;
      vec3 backCol = vec3(colR, colG, colB);

      // Warm Peach-Gold-Lilac-Coral Iridescent Glass Palette (matches Irakkkl & lolashvili.design)
      vec3 tangeloRim = vec3(0.918, 0.337, 0.180);   // #ea562e
      vec3 butterCore = vec3(1.0, 0.92, 0.54);       // warm butter-gold
      vec3 lilacTop   = vec3(0.95, 0.65, 0.87);      // iridescent pink-lilac crown

      vec3 glassBody = mix(butterCore, tangeloRim, smoothstep(0.10, 0.92, rc));
      glassBody = mix(glassBody, lilacTop, smoothstep(0.20, -0.88, d.y) * 0.48);

      // In Lens Mode, make center glass much more transparent (72% real refracted text!)
      // while preserving rich warm golden/lilac/coral glass tint & dark ink legibility!
      float tintStrength = mix(
        0.54 + 0.36 * smoothstep(0.15, 0.98, rc),
        0.24 + 0.52 * smoothstep(0.30, 0.99, rc),
        u_lensMode
      );

      // Multiply dark refracted ink so text beneath the liquid glass pops with high optical contrast!
      float backLuma = dot(backCol, vec3(0.299, 0.587, 0.114));
      vec3 tintedGlass = mix(backCol, glassBody, tintStrength);
      vec3 inkPreserved = tintedGlass * mix(0.38, 1.0, smoothstep(0.15, 0.78, backLuma));
      vec3 col = mix(tintedGlass, inkPreserved, mix(0.65, 0.92, u_lensMode));

      // Animated FBM Iridescent Caustic Sweep (#6600ff -> #e1ff00)
      if (u_wave > 0.001) {
        float n = fbm(d * 2.4 + vec2(u_time * 0.7, -u_time * 0.5));
        float sweepPos = mix(-1.35, 1.45, u_wave);
        float band = 1.0 - smoothstep(0.0, 0.50, abs((d.x * 0.7 + d.y * 0.5 + n * 0.45) - sweepPos));
        vec3 waveCol = mix(vec3(0.40, 0.0, 1.0), vec3(0.88, 1.0, 0.0), smoothstep(-0.2, 0.35, d.x - sweepPos));
        col += waveCol * band * 0.30 * sin(u_wave * 3.14159);
      }

      // Inner Rim Meniscus Depth & Specular Glass Highlights
      float rim = smoothstep(0.74, 1.0, rc);
      float diag = clamp((-d.x * 0.65 - d.y * 0.75) * 0.5 + 0.5, 0.0, 1.0);
      col = mix(col, vec3(0.76, 0.22, 0.07), rim * (1.0 - diag) * 0.46);
      col += vec3(1.0, 0.52, 0.34) * pow(rim, 2.4) * 0.34;

      // Crisp 1.5px Outer Glass Bevel Ring
      float crispRim = smoothstep(0.925, 0.985, rc) * (1.0 - smoothstep(0.985, 1.01, rc));
      col += vec3(1.0, 0.97, 0.92) * crispRim * (0.4 + 0.6 * diag);

      // Top-Left Specular Glint + Warm Bottom Bounce
      float glintTL = exp(-dot(d - vec2(-0.35, -0.46), d - vec2(-0.35, -0.46)) * 20.0);
      float glintBR = exp(-dot(d - vec2(0.22, 0.68), d - vec2(0.22, 0.68)) * 12.0);
      col += vec3(1.0, 0.99, 0.96) * glintTL * mix(0.55, 0.42, u_lensMode);
      col += vec3(1.0, 0.76, 0.40) * glintBR * 0.28;

      gl_FragColor = vec4(clamp(col, 0.0, 1.0), alpha);
    }
  `;

  // ------------------------------------------------------------------------
  // AGENT STATE
  // ------------------------------------------------------------------------
  const agent = {
    mode: "home",           // "home" | "lens" | "escort" | "roaming"
    inLensSection: false,   // True when Chapter XI (#section-ai-orb) is in viewport
    searchingBar: false,    // True when user focuses/types in top white search bar!
    searchOrbitT: 0,        // Continuous perimeter parameter [0..2π] around search bar
    draggingLens: false,
    draggingAnywhere: false,// True when dragging Lumi anywhere on screen to drop & explain!
    circleSearchActive: false,
    semiMode: "hero",       // "hero" | "footer" | null (footer is a full orb)
    semiAmount: 1.0,        // 0..1 hero dome blend (shifts eyes up & clips the hero floor)
    lensRelX: 0.52,         // Relative [0..1] position inside #manuscriptSurface
    lensRelY: 0.52,
    x: 88,
    y: 520,
    vx: 0,
    vy: 0,
    targetX: 88,
    targetY: 520,
    scale: 0.54,            // 0.54 (~65px) in sidebar chair -> 1.02 (~122px) in Manuscript Lens!
    targetScale: 0.54,
    lensBlend: 0,           // Smooth 0..1 shader uniform for crystal-clear text magnification
    squishX: 0,
    squishY: 0,
    wobble: 0.22,
    waveProgress: 0,
    waveActive: false,
    pointerX: window.innerWidth * 0.5,
    pointerY: window.innerHeight * 0.4,
    lastPointerMove: performance.now(),
    idleCueAt: 0,
    idleParticleAt: 0,
    idleMessageShown: false,
    lastAbsorbAt: 0,
    glideFrame: 0,
    catchUntil: 0,
    catchDX: 0,
    catchDY: 0,
    happySquintUntil: 0,
    blinkUntil: 0,
    nextBlinkAt: performance.now() + 2600,
    petDistance: 0,
    lastPetHeartAt: 0,
    greetIndex: 0,
    chatOpen: false,
    typingTimer: null,
    bubbleHideTimer: null,
    particles: [],
    markerRings: []
  };

  const CLICK_GREETINGS = [
    "Hi, I’m Lumi. What are you working on?",
    "Need a hand with your next lab?",
    "Catch me if you like — I’ll stay close.",
    "I can help with engineering, code, and lab slots."
  ];

  // Expose helper hooks so Top Omnibox, Hero Semicircle & Manuscript Scan button drive this single living orb!
  window.lumiAgentAPI = {
    escortTo: escortAgentToElement,
    speak: speakInBubble,
    scanManuscript: glideLensAcrossManuscript,
    runCommand: handleAssistantCommand,
    openChat: () => toggleLiquidGlassChat(true),
    circleToSearch: () => triggerFullScreenRippleAndCircleSearch(),
    toggleHeroCards: (forceState = null) => toggleHeroEmergingCards(forceState)
  };

  // Compatibility bridge for "✦ Glide Liquid Glass Lens" button in Chapter XI
  window.triggerOrbScanAnimation = glideLensAcrossManuscript;

  // ------------------------------------------------------------------------
  // MOUNT DOM
  // ------------------------------------------------------------------------
  function mountAgentDOM() {
    const toysCanvas = document.createElement("canvas");
    toysCanvas.id = "lgToysCanvas";
    toysCanvas.className = "lg-toys-canvas";
    toysCanvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(toysCanvas);

    const sidebarFooter = document.querySelector(".sidebar-footer");
    if (sidebarFooter) {
      const roomWrap = document.createElement("div");
      roomWrap.className = "lg-agent-room";
      roomWrap.id = "lgAgentRoom";
      roomWrap.setAttribute("data-home", "false");
      roomWrap.title = "Lumi's Cozy Study Corner (Click to call Lumi home)";
      roomWrap.innerHTML = `
        <svg class="lg-room-svg" viewBox="0 0 192 124" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <circle class="lg-lamp-halo" cx="148" cy="46" r="36" fill="#FFD66E" opacity="0.26" />
          <rect x="14" y="16" width="28" height="21" rx="2.5" stroke="#8C8C84" stroke-width="1.3" fill="#FAF9F4"/>
          <path d="M18 33 L25 24 L30 30 L34 26 L39 33 Z" stroke="#8C8C84" stroke-width="1.1" fill="rgba(232,93,42,0.14)"/>
          <circle cx="33" cy="21.5" r="2" fill="#E85D2A" opacity="0.65"/>
          <ellipse cx="83" cy="108" rx="58" ry="8.5" fill="rgba(20,20,19,0.045)" stroke="rgba(140,140,132,0.35)" stroke-width="1" stroke-dasharray="3 3"/>
          <g class="lg-room-plant">
            <path d="M20 94 H32 L30 108 H22 Z" stroke="#7A7972" stroke-width="1.3" fill="#EFECE3"/>
            <path d="M26 94 V80" stroke="#5A7D5A" stroke-width="1.4" stroke-linecap="round"/>
            <path d="M26 86 C20 84 18 79 22 77 C25 76 26 82 26 86 Z" fill="rgba(14,159,110,0.28)" stroke="#4E7A52" stroke-width="1.1"/>
            <path d="M26 83 C32 81 34 76 30 74 C27 73 26 79 26 83 Z" fill="rgba(14,159,110,0.28)" stroke="#4E7A52" stroke-width="1.1"/>
          </g>
          <rect x="52" y="42" width="60" height="48" rx="18" fill="#F4F2EA" stroke="#7D7C74" stroke-width="1.4"/>
          <rect x="44" y="64" width="16" height="32" rx="8" fill="#FAF8F2" stroke="#7D7C74" stroke-width="1.4"/>
          <rect x="104" y="64" width="16" height="32" rx="8" fill="#FAF8F2" stroke="#7D7C74" stroke-width="1.4"/>
          <rect x="54" y="78" width="56" height="17" rx="7.5" fill="#FFFFFF" stroke="#7D7C74" stroke-width="1.4"/>
          <line x1="56" y1="96" x2="53" y2="107" stroke="#6E6D66" stroke-width="1.8" stroke-linecap="round"/>
          <line x1="108" y1="96" x2="111" y2="107" stroke="#6E6D66" stroke-width="1.8" stroke-linecap="round"/>
          <line x1="148" y1="54" x2="148" y2="107" stroke="#7D7C74" stroke-width="1.6"/>
          <path d="M138 107 H158" stroke="#7D7C74" stroke-width="2" stroke-linecap="round"/>
          <circle class="lg-lamp-bulb" cx="148" cy="53" r="4.5" fill="#FFC93C"/>
          <path class="lg-lamp-shade" d="M136 53 L141 36 H155 L160 53 Z" fill="#FFF3CF" stroke="#7D7C74" stroke-width="1.4" stroke-linejoin="round"/>
        </svg>
        <div class="lg-room-seat" id="lgRoomSeat" data-agent-seat="true"></div>
        <span class="lg-room-recall">Call Lumi Home</span>
      `;
      roomWrap.addEventListener("click", () => {
        if (agent.mode !== "home") {
          agent.inLensSection = false;
          returnAgentHome("Back in my armchair! Lamp warm ✨");
        } else {
          onOrbClicked();
        }
      });
      sidebarFooter.parentNode.insertBefore(roomWrap, sidebarFooter);
    }

    const svgFilterWrap = document.createElement("div");
    svgFilterWrap.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none;";
    svgFilterWrap.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg">
        <defs>
          <filter id="liquid-glass-refract" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.012 0.016" numOctaves="2" seed="11" result="liquidNoise"/>
            <feGaussianBlur in="liquidNoise" stdDeviation="1.8" result="smoothLiquid"/>
            <feDisplacementMap in="SourceGraphic" in2="smoothLiquid" scale="9" xChannelSelector="R" yChannelSelector="G" result="refracted"/>
          </filter>
        </defs>
      </svg>
    `;
    document.body.appendChild(svgFilterWrap);

    // Compact Zero-Whitespace HTML inside .lg-bubble so there is ZERO stray padding!
    const greeter = document.createElement("div");
    greeter.id = "lgGreeter";
    greeter.className = "lg-greeter";
    greeter.setAttribute("data-side", "right");
    greeter.innerHTML =
      `<div class="lg-bubble" id="lgSpeechBubble" role="status" aria-live="polite">` +
        `<div class="lg-dots" id="lgTypingDots" hidden><span></span><span></span><span></span></div>` +
        `<div class="lg-bubble-text-wrap" id="lgBubbleTextWrap"><span id="lgBubbleText"></span><span class="lg-caret" id="lgBubbleCaret"></span></div>` +
      `</div>` +
      `<button type="button" class="lg-orb-btn" id="lgOrbBtn" aria-label="Lumi Study Companion" title="Click: Reveal / Chat · Hold Left-Click (0.5s): Circle to Search · Drag onto anything: Explain!">` +
        `<div class="lg-ball" id="lgBall">` +
          `<canvas class="lg-glass-canvas" id="lgGlassCanvas" width="420" height="420"></canvas>` +
          `<div class="lg-inside">` +
            `<span class="lg-glow lg-glow-core" aria-hidden="true"></span>` +
            `<span class="lg-glow lg-glow-sheen" aria-hidden="true"></span>` +
            `<svg class="lg-face" id="lgFaceSvg" viewBox="-36 -36 72 72" aria-hidden="true">` +
              `<g id="lgEyesNormal"><rect x="-15.5" y="-10.5" width="10" height="21" rx="5" fill="#FFFFFF"/><rect x="5.5" y="-10.5" width="10" height="21" rx="5" fill="#FFFFFF"/></g>` +
              `<g id="lgEyesHappy" style="display:none"><path d="M-18 -1 Q-11 -11 -4 -1" stroke="#FFFFFF" stroke-width="4.6" stroke-linecap="round" fill="none"/><path d="M4 -1 Q11 -11 18 -1" stroke="#FFFFFF" stroke-width="4.6" stroke-linecap="round" fill="none"/></g>` +
            `</svg>` +
          `</div>` +
        `</div>` +
      `</button>` +
      `<button type="button" class="lg-ask-trigger" id="lgAskTrigger" title="Chat with Lumi (Shortcut: /)"><span class="lg-ask-spark">✦</span><span>Ask Lumi</span></button>` +
      `<div class="lg-chat-capsule" id="lgChatCapsule" hidden>` +
        `<div class="lg-capsule-refract-bg"></div>` +
        `<div class="lg-capsule-sheen" id="lgCapsuleSheen"></div>` +
        `<div class="lg-capsule-content">` +
          `<div class="lg-cap-header">` +
          `<div class="lg-cap-title"><span class="lg-cap-live-dot"></span><div><strong>Lumi · Engineering Companion</strong><small>Lab slots · Engineering · Study notes</small></div></div>` +
            `<div class="lg-cap-header-btns"><button type="button" class="lg-cap-mini-btn" id="lgHomeBtn">🏠 Chair</button><button type="button" class="lg-cap-close" id="lgCapClose">✕</button></div>` +
          `</div>` +
          `<div class="lg-cap-messages" id="lgCapMessages"><div class="lg-msg ai">Hi, I’m <strong>Lumi</strong>. I can find an open lab, help with engineering work, and summarize your study notes.</div></div>` +
          `<div class="lg-cap-chips">` +
            `<button type="button" data-cmd="c-cpp">💻 C / C++ / Java</button>` +
            `<button type="button" data-cmd="engineering">Engineering</button>` +
            `<button type="button" data-cmd="phys-chem">⚗️ Phys &amp; Chem</button>` +
            `<button type="button" data-cmd="summarizer">Study notes</button>` +
          `</div>` +
          `<form class="lg-cap-form" id="lgCapForm"><input type="text" id="lgCapInput" placeholder="Ask about labs, code, or exam topics..." autocomplete="off" /><button type="submit">↑</button></form>` +
        `</div>` +
      `</div>`;

    document.body.appendChild(greeter);
    bindAgentEvents();
    observeManuscriptTakeover();
  }

  // ------------------------------------------------------------------------
  // OBSERVE CHAPTER XI (#section-ai-orb) SO LUMI TAKES OVER OLD BOT'S PLACE!
  // ------------------------------------------------------------------------
  function observeManuscriptTakeover() {
    const section = document.getElementById("section-ai-orb");
    const surface = document.getElementById("manuscriptSurface");
    if (!section || !surface) return;

    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.32) {
          agent.inLensSection = true;
          agent.mode = "lens";
          agent.targetScale = 1.02; // Full 122px Manuscript Lens size!
          document.getElementById("lgAgentRoom")?.setAttribute("data-home", "false");
          document.getElementById("lgGreeter")?.setAttribute("data-lens-mode", "true");
          document.getElementById("lgSpeechBubble")?.classList.remove("open");
          surface.setAttribute("data-lumi-active", "true");
          triggerCausticWave();
        } else if (agent.inLensSection && !entry.isIntersecting) {
          agent.inLensSection = false;
          surface.removeAttribute("data-lumi-active");
          document.querySelector(".lumi-current-sentence")?.classList.remove("lumi-current-sentence");
          document.getElementById("lgGreeter")?.removeAttribute("data-lens-mode");
          returnAgentHome();
        }
      });
    }, { threshold: [0, 0.32, 0.6] });

    io.observe(section);

    // Moving or dragging inside #manuscriptSurface steers the 122px Liquid Glass Lens directly over words!
    surface.addEventListener("pointermove", (e) => {
      if (!agent.inLensSection) return;
      const r = surface.getBoundingClientRect();
      agent.lensRelX = Math.max(0.12, Math.min(0.88, (e.clientX - r.left) / r.width));
      agent.lensRelY = Math.max(0.16, Math.min(0.86, (e.clientY - r.top) / r.height));
      agent.wobble = Math.min(0.62, agent.wobble + 0.016);
    });
  }

  function glideLensAcrossManuscript() {
    const stops = [
      { rx: 0.22, ry: 0.34 },
      { rx: 0.67, ry: 0.40 },
      { rx: 0.38, ry: 0.67 },
      { rx: 0.72, ry: 0.70 },
      { rx: 0.51, ry: 0.53 }
    ];
    if (!agent.inLensSection) {
      document.getElementById("section-ai-orb")?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    cancelAnimationFrame(agent.glideFrame);
    const begin = () => {
      if (!agent.inLensSection) return;
      triggerCausticWave();
      const path = [{ rx: agent.lensRelX, ry: agent.lensRelY }, ...stops];
      let segment = 0;
      let startAt = performance.now();
      const step = (now) => {
        const from = path[segment];
        const to = path[segment + 1];
        if (!to) return;
        const t = Math.min(1, (now - startAt) / 1120);
        const eased = t * t * (3 - 2 * t);
        agent.lensRelX = from.rx + (to.rx - from.rx) * eased;
        agent.lensRelY = from.ry + (to.ry - from.ry) * eased;
        if (t >= 1) { segment++; startAt = now; }
        agent.glideFrame = requestAnimationFrame(step);
      };
      agent.glideFrame = requestAnimationFrame(step);
    };
    if (agent.inLensSection) begin();
    else setTimeout(begin, 720);
  }

  // ------------------------------------------------------------------------
  // WEBGL + PIXEL-EXACT WORD-LEVEL DOM TEXT RASTERIZER (440x440 Retina 2x!)
  // ------------------------------------------------------------------------
  let gl = null;
  let glProg = null;
  let glBackTex = null;
  let glUniforms = {};

  const WIN_CSS = 220;    // 220x220 CSS px capture window centered on orb
  const TEX_RES = 440;    // 2x Retina resolution for razor-sharp refracted characters
  const DPR_SNAP = TEX_RES / WIN_CSS;

  const backSnapCanvas = document.createElement("canvas");
  backSnapCanvas.width = TEX_RES;
  backSnapCanvas.height = TEX_RES;
  const backSnapCtx = backSnapCanvas.getContext("2d");
  const wordRange = document.createRange();

  function initWebGLGlass() {
    const canvas = document.getElementById("lgGlassCanvas");
    if (!canvas) return;
    gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: false, antialias: true });
    if (!gl) {
      canvas.setAttribute("data-fallback", "true");
      return;
    }

    function compile(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) return null;
      return s;
    }

    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) {
      canvas.setAttribute("data-fallback", "true");
      gl = null;
      return;
    }

    glProg = gl.createProgram();
    gl.attachShader(glProg, vs);
    gl.attachShader(glProg, fs);
    gl.linkProgram(glProg);
    gl.useProgram(glProg);

    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(glProg, "a_pos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    glBackTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, glBackTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    glUniforms = {
      u_back: gl.getUniformLocation(glProg, "u_back"),
      u_time: gl.getUniformLocation(glProg, "u_time"),
      u_wave: gl.getUniformLocation(glProg, "u_wave"),
      u_squish: gl.getUniformLocation(glProg, "u_squish"),
      u_wobble: gl.getUniformLocation(glProg, "u_wobble"),
      u_lensMode: gl.getUniformLocation(glProg, "u_lensMode")
    };
  }

  // Real-time Word-Level DOM Text & Highlight Capture behind (orbCenterX, orbCenterY)!
  function updateBackdropSnapshot() {
    const ctx = backSnapCtx;
    const radiusPx = 60 * agent.scale;
    const cx = agent.x + radiusPx;
    const cy = agent.y + radiusPx;
    const winLeft = cx - WIN_CSS * 0.5;
    const winTop = cy - WIN_CSS * 0.5;
    const winRight = winLeft + WIN_CSS;
    const winBottom = winTop + WIN_CSS;

    ctx.save();
    ctx.scale(DPR_SNAP, DPR_SNAP);

    const compilerOpen = !document.getElementById("compilerPage")?.hasAttribute("hidden");
    const msSurf = document.getElementById("manuscriptSurface");
    const msRect = msSurf?.getBoundingClientRect();
    const overManuscript = msRect && cx >= msRect.left && cx <= msRect.right && cy >= msRect.top && cy <= msRect.bottom;

    // 1. Exact Underlying Surface Background (Warm terracotta in Final Footer, Alabaster in Hero/Hub!)
    const inFooter = agent.semiMode === "footer";
    ctx.fillStyle = compilerOpen ? "#111622" : (inFooter ? "#CE734F" : (overManuscript ? "#FCFBF7" : "#F5F4EE"));
    ctx.fillRect(0, 0, WIN_CSS, WIN_CSS);

    // Subtle micro-grid dots when outside manuscript & footer
    if (!overManuscript && !inFooter) {
      ctx.fillStyle = compilerOpen ? "rgba(130, 175, 255, 0.22)" : "rgba(20, 20, 19, 0.10)";
      const ox = -((winLeft % 26) + 26) % 26;
      const oy = -((winTop % 26) + 26) % 26;
      for (let gx = ox; gx < WIN_CSS; gx += 26) {
        for (let gy = oy; gy < WIN_CSS; gy += 26) {
          ctx.fillRect(gx, gy, 1.8, 1.8);
        }
      }
    }

    // 2. If resting in the armchair away from the hero and footer, draw the warm lamp and chair.
    if (agent.mode === "home" && !agent.semiMode && !compilerOpen) {
      const grad = ctx.createRadialGradient(148, 84, 5, 148, 84, 95);
      grad.addColorStop(0, "rgba(255, 205, 75, 0.55)");
      grad.addColorStop(1, "rgba(255, 205, 75, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, WIN_CSS, WIN_CSS);
      ctx.strokeStyle = "#6E6D65";
      ctx.lineWidth = 2;
    }

    // 3. Draw Coral Highlight Spans (.lumi-hl) & Orange Indicator Triangles (.lumi-tri) at exact screen rects!
    const highlights = document.querySelectorAll(".lumi-hl");
    for (let i = 0; i < highlights.length; i++) {
      const rects = highlights[i].getClientRects();
      for (let j = 0; j < rects.length; j++) {
        const r = rects[j];
        if (r.right < winLeft || r.left > winRight || r.bottom < winTop || r.top > winBottom) continue;
        ctx.fillStyle = "rgba(242, 144, 110, 0.42)";
        ctx.fillRect(r.left - winLeft, r.top - winTop, r.width, r.height);
      }
    }

    const tris = document.querySelectorAll(".lumi-tri");
    for (let i = 0; i < tris.length; i++) {
      const r = tris[i].getBoundingClientRect();
      if (r.right < winLeft || r.left > winRight || r.bottom < winTop || r.top > winBottom) continue;
      const tx = r.left - winLeft;
      const ty = r.top - winTop;
      ctx.fillStyle = "#E66232";
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(tx + 9, ty + 5);
      ctx.lineTo(tx, ty + 11);
      ctx.closePath();
      ctx.fill();
    }

    // 4. PIXEL-EXACT WORD-BY-WORD DOM TEXT RASTERIZATION!
    // Every word intersecting the 220x220 window around Lumi is measured via Range & drawn at its true pixel position!
    const textBlocks = overManuscript
      ? document.querySelectorAll("#manuscriptParagraphs p, #lensTakeoverBadge")
      : document.querySelectorAll("#manuscriptParagraphs p, h1, h2, h3, .hero-lead, .chapter-desc, .nav-label, .clc-name, .lumi-digest-strip p");

    ctx.textBaseline = "top";
    for (let b = 0; b < textBlocks.length; b++) {
      const block = textBlocks[b];
      const br = block.getBoundingClientRect();
      if (br.right < winLeft || br.left > winRight || br.bottom < winTop || br.top > winBottom) continue;

      const cs = window.getComputedStyle(block);
      ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const blockColor = cs.color || "#181816";

      // Walk all descendant text nodes inside this block
      const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT, null);
      let tNode;
      while ((tNode = walker.nextNode())) {
        const str = tNode.nodeValue;
        if (!str || !str.trim()) continue;

        // Match non-whitespace word runs and measure each word's exact live DOM bounding rect
        const re = /\S+/g;
        let match;
        while ((match = re.exec(str)) !== null) {
          wordRange.setStart(tNode, match.index);
          wordRange.setEnd(tNode, match.index + match[0].length);
          const wr = wordRange.getBoundingClientRect();
          if (wr.right < winLeft - 10 || wr.left > winRight + 10 || wr.bottom < winTop - 10 || wr.top > winBottom + 10) {
            continue;
          }
          ctx.fillStyle = blockColor;
          ctx.fillText(match[0], wr.left - winLeft, wr.top - winTop + 1);
        }
      }
    }

    ctx.restore();
  }

  // ------------------------------------------------------------------------
  // SPEECH BUBBLE TYPEWRITER
  // ------------------------------------------------------------------------
  function speakInBubble(message, holdMs = null) {
    if (agent.inLensSection) return; // Keep view unobstructed while acting as Manuscript Lens
    const bubble = document.getElementById("lgSpeechBubble");
    const dots = document.getElementById("lgTypingDots");
    const textWrap = document.getElementById("lgBubbleTextWrap");
    const textEl = document.getElementById("lgBubbleText");
    const caret = document.getElementById("lgBubbleCaret");
    if (!bubble) return;

    clearTimeout(agent.typingTimer);
    clearTimeout(agent.bubbleHideTimer);

    const greeter = document.getElementById("lgGreeter");
    const side = agent.x > window.innerWidth * 0.56 ? "left" : "right";
    greeter.setAttribute("data-side", side);

    bubble.classList.add("open");
    dots.removeAttribute("hidden");
    textWrap.setAttribute("hidden", "");
    textEl.textContent = "";
    caret.style.opacity = "1";

    triggerCausticWave();

    agent.typingTimer = setTimeout(() => {
      dots.setAttribute("hidden", "");
      textWrap.removeAttribute("hidden");
      let idx = 0;

      function stepChar() {
        if (idx < message.length) {
          const ch = message[idx++];
          textEl.textContent += ch;
          agent.typingTimer = setTimeout(stepChar, ch === "\n" ? 200 : 24);
        } else {
          caret.style.opacity = "0";
          const duration = holdMs || Math.min(6200, 2000 + message.length * 56);
          agent.bubbleHideTimer = setTimeout(() => {
            if (!agent.chatOpen) bubble.classList.remove("open");
          }, duration);
        }
      }
      stepChar();
    }, 300);
  }

  function triggerCausticWave() {
    agent.waveActive = true;
    agent.waveProgress = 0;
  }

  // ------------------------------------------------------------------------
  // CELEBRATORY FLOWERS, HEARTS & MARKER RINGS
  // ------------------------------------------------------------------------
  function spawnCelebrationBurst(cx, cy, countFlowers = 8, countSparks = 12) {
    const flowerColors = ["#FF8A4D", "#8B5CF6", "#FFD23F", "#FF6BB5", "#34D399"];
    for (let i = 0; i < countFlowers; i++) {
      const ang = (i / countFlowers) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      const spd = 2.4 + Math.random() * 3.4;
      agent.particles.push({
        kind: i % 3 === 0 ? "heart" : "flower",
        x: cx, y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 2.2,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.12,
        size: 8.5 + Math.random() * 5,
        color: flowerColors[i % flowerColors.length],
        life: 1.0,
        decay: 0.012 + Math.random() * 0.006
      });
    }
    for (let j = 0; j < countSparks; j++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 3.0 + Math.random() * 4.4;
      agent.particles.push({
        kind: "spark",
        x: cx, y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.5,
        size: 2.4 + Math.random() * 2.2,
        color: j % 2 === 0 ? "#EA562E" : "#FFD23F",
        life: 1.0,
        decay: 0.024
      });
    }
  }

  function spawnSingleHeart(cx, cy) {
    agent.particles.push({
      kind: "heart",
      x: cx + (Math.random() - 0.5) * 26,
      y: cy - 8,
      vx: (Math.random() - 0.5) * 1.3,
      vy: -1.7 - Math.random() * 1.2,
      rot: (Math.random() - 0.5) * 0.3,
      vrot: 0.02,
      size: 7.5 + Math.random() * 3.5,
      color: Math.random() > 0.5 ? "#FF6B8B" : "#FF8A4D",
      life: 1.0,
      decay: 0.017
    });
  }

  function spawnAbsorbSpark(x, y) {
    if (agent.particles.length > 70) return;
    agent.particles.push({
      kind: "absorb", x: x + (Math.random() - 0.5) * 7, y: y + (Math.random() - 0.5) * 7,
      vx: (Math.random() - 0.5) * 0.9, vy: (Math.random() - 0.5) * 0.9,
      size: 1.3 + Math.random() * 1.6, color: Math.random() > 0.5 ? "#FF9D69" : "#FFF1D4",
      life: 1, decay: 0.014, seekOrb: true, trailX: x, trailY: y
    });
  }

  function spawnCursorTrace(fromX, fromY, toX, toY) {
    for (let i = 0; i < 7; i++) {
      const t = i / 6;
      agent.particles.push({
        kind: "spark", x: fromX, y: fromY,
        vx: (toX - fromX) * (0.012 + t * 0.008) + (Math.random() - 0.5) * 1.2,
        vy: (toY - fromY) * (0.012 + t * 0.008) + (Math.random() - 0.5) * 1.2,
        size: 1.4 + Math.random() * 1.2, color: i % 2 ? "#FFB179" : "#FFF0D0",
        life: 1, decay: 0.023, seekPoint: { x: toX, y: toY }
      });
    }
  }

  function drawMarkerRingAround(x, y) {
    agent.markerRings.push({ x, y, progress: 0, alpha: 1.0 });
  }

  function renderToysCanvas() {
    const canvas = document.getElementById("lgToysCanvas");
    if (!canvas) return;
    if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = agent.markerRings.length - 1; i >= 0; i--) {
      const mr = agent.markerRings[i];
      mr.progress = Math.min(1, mr.progress + 0.048);
      if (mr.progress >= 1) mr.alpha -= 0.009;
      if (mr.alpha <= 0) { agent.markerRings.splice(i, 1); continue; }

      ctx.save();
      ctx.strokeStyle = `rgba(234, 86, 46, ${mr.alpha * 0.85})`;
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      ctx.beginPath();
      const maxAng = mr.progress * Math.PI * 2.15;
      for (let a = 0; a <= maxAng; a += 0.15) {
        const rad = 26 + Math.sin(a * 3.0) * 2.5 + Math.cos(a * 5.0) * 1.8;
        const px = mr.x + Math.cos(a) * rad;
        const py = mr.y + Math.sin(a) * rad * 0.88;
        a === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
    }

    for (let i = agent.particles.length - 1; i >= 0; i--) {
      const pt = agent.particles[i];
      if (pt.seekOrb) {
        pt.trailX = pt.x;
        pt.trailY = pt.y;
        const tx = agent.x + 60 * agent.scale, ty = agent.y + 60 * agent.scale;
        const dx = tx - pt.x, dy = ty - pt.y;
        if (Math.hypot(dx, dy) < 14 * agent.scale) { agent.particles.splice(i, 1); continue; }
        pt.vx = (pt.vx + dx * 0.012) * 0.91;
        pt.vy = (pt.vy + dy * 0.012) * 0.91;
      } else if (pt.seekPoint) {
        const dx = pt.seekPoint.x - pt.x, dy = pt.seekPoint.y - pt.y;
        pt.vx = (pt.vx + dx * 0.006) * 0.965;
        pt.vy = (pt.vy + dy * 0.006) * 0.965;
      } else if (pt.kind === "absorb") {
        ctx.globalAlpha *= 0.54;
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = Math.max(0.8, pt.size * 0.8);
        ctx.lineCap = "round";
        ctx.shadowBlur = 8;
        ctx.shadowColor = pt.color;
        ctx.beginPath();
        ctx.moveTo((pt.trailX - pt.x) * 2.7, (pt.trailY - pt.y) * 2.7);
        ctx.lineTo(0, 0);
        ctx.stroke();
        ctx.globalAlpha *= 1.7;
        ctx.fillStyle = pt.color;
        ctx.beginPath(); ctx.arc(0, 0, pt.size, 0, Math.PI * 2); ctx.fill();
      } else {
        pt.vy += 0.09;
        pt.vx *= 0.985;
      }
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.life -= pt.decay;
      if (pt.rot !== undefined) pt.rot += pt.vrot;
      if (pt.life <= 0) { agent.particles.splice(i, 1); continue; }

      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life);
      ctx.translate(pt.x, pt.y);
      if (pt.rot) ctx.rotate(pt.rot);

      if (pt.kind === "flower") {
        ctx.fillStyle = pt.color;
        for (let p = 0; p < 5; p++) {
          const pa = (p / 5) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(Math.cos(pa) * pt.size * 0.55, Math.sin(pa) * pt.size * 0.55, pt.size * 0.42, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = "#FFF7CC";
        ctx.beginPath(); ctx.arc(0, 0, pt.size * 0.3, 0, Math.PI * 2); ctx.fill();
      } else if (pt.kind === "heart") {
        const s = pt.size * 0.55;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.moveTo(0, s * 0.8);
        ctx.bezierCurveTo(-s * 1.4, -s * 0.2, -s * 0.7, -s * 1.3, 0, -s * 0.4);
        ctx.bezierCurveTo(s * 0.7, -s * 1.3, s * 1.4, -s * 0.2, 0, s * 0.8);
        ctx.fill();
      } else {
        ctx.fillStyle = pt.color;
        ctx.beginPath(); ctx.arc(0, 0, pt.size, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
  }

  // ------------------------------------------------------------------------
  // INTERACTIONS, ESCORT & AI COMMANDS
  // ------------------------------------------------------------------------
  function toggleHeroEmergingCards(forceState = null) {
    const wrap = document.getElementById("heroEmergingCards");
    const pill = document.getElementById("heroClickLumiPill");
    if (!wrap) return;
    const nextOpen = forceState !== null ? forceState : !wrap.classList.contains("open");
    wrap.classList.toggle("open", nextOpen);
    if (pill) {
      pill.textContent = nextOpen ? "✕ Hide workspace modules" : "Click Lumi to reveal workspace";
    }
    if (nextOpen) {
      const rPx = 60 * agent.scale;
      spawnCelebrationBurst(agent.x + rPx, agent.y + rPx * 0.45, 3, 5);
      triggerCausticWave();
      agent.happySquintUntil = performance.now() + 1000;
      agent.wobble = 0.46;
    }
  }

  function onOrbClicked() {
    if (agent.draggingLens) return;
    const rPx = 60 * agent.scale;

    // 1. In Giant Top Hero Semicircle Mode -> Emerge floating overview cards from inside Lumi!
    if (agent.semiMode === "hero") {
      toggleHeroEmergingCards();
      return;
    }

    // 2. In the footer seat, open conversational Lumi chat!
    if (agent.semiMode === "footer") {
      spawnCelebrationBurst(agent.x + rPx, agent.y + rPx * 0.45, 3, 5);
      agent.happySquintUntil = performance.now() + 1000;
      triggerCausticWave();
      toggleLiquidGlassChat(true);
      return;
    }

    spawnCelebrationBurst(agent.x + rPx, agent.y + rPx, 3, 5);
    agent.vy -= 4.8;
    agent.squishX = 0.14;
    agent.squishY = -0.12;
    agent.wobble = 0.55;
    agent.happySquintUntil = performance.now() + 1000;

    if (!agent.inLensSection) {
      const msg = CLICK_GREETINGS[agent.greetIndex % CLICK_GREETINGS.length];
      agent.greetIndex++;
      speakInBubble(msg);
      if (msg.toLowerCase().includes("catch me")) {
        agent.catchUntil = performance.now() + 1300;
        agent.catchDX = (Math.random() - 0.5) * 25;
        agent.catchDY = (Math.random() - 0.5) * 17;
      }
    } else {
      triggerCausticWave();
    }
  }

  function returnAgentHome(customMessage = null) {
    agent.mode = "home";
    agent.targetScale = 0.54;
    document.getElementById("lgAgentRoom")?.setAttribute("data-home", "true");
    document.getElementById("lgGreeter")?.removeAttribute("data-lens-mode");
    if (customMessage) speakInBubble(customMessage);
  }

  function escortAgentToElement(selectorOrEl, speechText, markSpot = true) {
    const el = typeof selectorOrEl === "string" ? document.querySelector(selectorOrEl) : selectorOrEl;
    if (!el) {
      if (speechText) speakInBubble(speechText);
      return;
    }
    agent.inLensSection = false;
    document.getElementById("lgGreeter")?.removeAttribute("data-lens-mode");
    el.scrollIntoView({ behavior: "smooth", block: "center" });

    setTimeout(() => {
      const r = el.getBoundingClientRect();
      agent.mode = "escort";
      agent.targetScale = 0.60;
      document.getElementById("lgAgentRoom")?.setAttribute("data-home", "false");

      agent.targetX = Math.max(32, Math.min(window.innerWidth - 130, r.left - 80));
      agent.targetY = Math.max(84, Math.min(window.innerHeight - 130, r.top + r.height * 0.2));
      agent.wobble = 1.05;

      if (markSpot) {
        drawMarkerRingAround(r.left + Math.min(80, r.width * 0.5), r.top + Math.min(30, r.height * 0.5));
      }
      spawnCelebrationBurst(agent.targetX + 36, agent.targetY + 36, 5, 8);
      if (speechText) speakInBubble(speechText, 5200);
    }, 520);
  }

  function toggleLiquidGlassChat(forceOpen = null) {
    const cap = document.getElementById("lgChatCapsule");
    if (!cap) return;
    agent.chatOpen = forceOpen !== null ? forceOpen : cap.hasAttribute("hidden");
    if (agent.chatOpen) {
      cap.removeAttribute("hidden");
      triggerCausticWave();
      setTimeout(() => document.getElementById("lgCapInput")?.focus(), 80);
    } else {
      cap.setAttribute("hidden", "");
    }
  }

  function appendCapsuleMessage(role, html) {
    const box = document.getElementById("lgCapMessages");
    if (!box) return null;
    const div = document.createElement("div");
    div.className = `lg-msg ${role}`;
    div.innerHTML = html;
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
    return div;
  }

  async function handleAssistantCommand(rawQuery) {
    const q = rawQuery.trim();
    if (!q) return;
    appendCapsuleMessage("user", q.replace(/</g, "&lt;"));
    const low = q.toLowerCase();

    if (/\b(available|availability|free seats?|open labs?|any lab free)\b/.test(low)) {
      const answer = await window.handleLumiLabIntent?.(q);
      appendCapsuleMessage("ai", answer || "I can check the sample lab timetable from the Lab Slots section.");
      return;
    }

    const isExplicitNav = /^(open|launch|go to|take me|show|book|reserve|run)\b/i.test(low);

    if (isExplicitNav) {
      if (low.includes("c++") || low.includes("cpp")) {
        appendCapsuleMessage("ai", "Opening the live <strong>C++23 Compiler</strong>!");
        window.openCompilerPage?.("cpp");
        return;
      }
      if (low.includes("java")) {
        appendCapsuleMessage("ai", "Launching the live <strong>Java 25 Compiler</strong>!");
        window.openCompilerPage?.("java");
        return;
      }
      if (low.includes("python")) {
        appendCapsuleMessage("ai", "Launching the live <strong>Python 3.12 Compiler</strong>!");
        window.openCompilerPage?.("python");
        return;
      }
      if (low.includes("sql") || low.includes("dbms")) {
        appendCapsuleMessage("ai", "Opening the live <strong>SQL Relational Engine</strong>!");
        window.openCompilerPage?.("sql");
        return;
      }
      if (low.includes("html") || low.includes("css") || low.includes("web")) {
        appendCapsuleMessage("ai", "Opening the live <strong>HTML5 / CSS3 / JS Preview Sandbox</strong>!");
        window.openCompilerPage?.("html");
        return;
      }
      if (/\bc\b/.test(low) || low.includes("gcc")) {
        appendCapsuleMessage("ai", "Opening the live <strong>C (GCC 14) Compiler</strong>!");
        window.openCompilerPage?.("c");
        return;
      }
      if (low.includes("caed") || low.includes("solidworks") || low.includes("draw")) {
        appendCapsuleMessage("ai", "Flying you to the <strong>CAED 2D XY Drafting Sheet</strong>!");
        escortAgentToElement("#section-solidworks", "Draw 1st-angle lines & polygons live—or launch Chili3D!");
        return;
      }
      if (low.includes("summarizer") || low.includes("study notes") || low.includes("liquid glass")) {
        appendCapsuleMessage("ai", "Opening your <strong>Lumi Liquid Glass study notes</strong>.");
        escortAgentToElement("#section-ai-orb", "Add a file and I’ll help turn it into a study guide.");
        return;
      }
      if (low.includes("engineering")) {
        appendCapsuleMessage("ai", "Taking you to the <strong>Engineering workspace</strong>.");
        escortAgentToElement("#section-matlab", "Choose a compiler, MATLAB or a CAED workspace.");
        return;
      }
      if (low.includes("phys") || low.includes("optics") || low.includes("chem") || low.includes("titration")) {
        appendCapsuleMessage("ai", "Gliding to <strong>1st-Year Physics &amp; Chemistry Virtual Labs</strong>!");
        escortAgentToElement("#section-sci-labs", "Record trial readings or launch full PhET / vlab.co.in simulators!");
        return;
      }
      if (low.includes("book") || low.includes("reserve") || low.includes("slot") || low.includes("pc")) {
        const answer = await window.handleLumiLabIntent?.(q);
        appendCapsuleMessage("ai", answer || "I can help you book from the Lab Slots section.");
        return;
      }
    }

    // Natural Conversational + Study Q&A (Handles "hi", casual chat, math, code & viva effortlessly!)
    const thinking = appendCapsuleMessage("ai", "<em>Typing...</em>");
    const ansHtml = typeof window.askLumiConversationalBrain === "function"
      ? await window.askLumiConversationalBrain(q)
      : (typeof window.generateSmartExamAnswer === "function" ? window.generateSmartExamAnswer(q) : "Hey! I'm Lumi—how can I help?");
    thinking.innerHTML = ansHtml;
  }

  // ------------------------------------------------------------------------
  // CIRCLE-TO-SEARCH (0.5S FULL-SCREEN RIPPLE + LIGHTEST LUMI SHADE)
  // & DRAG-LUMI-ONTO-ANYTHING VISUAL INSPECTOR
  // ------------------------------------------------------------------------
  let ctsOverlayEl = null;
  let ctsCanvasEl = null;
  let ctsCtx = null;
  let ctsDrawing = false;
  let ctsPoints = [];
  let explainPopoverEl = null;
  let lastHoveredDropEl = null;
  let lastAnalyzedContext = "";

  function ensureCircleSearchDOM() {
    if (!ctsOverlayEl) {
      ctsOverlayEl = document.createElement("div");
      ctsOverlayEl.id = "lumiCtsOverlay";
      ctsOverlayEl.className = "lumi-cts-overlay";
      ctsOverlayEl.setAttribute("hidden", "");
      ctsOverlayEl.innerHTML = `
        <div class="lumi-cts-banner">
          <span class="cts-orb-dot"></span>
          <span><strong>Lumi Circle to Search</strong> — Draw a circle around anything (or click any spot)</span>
          <button type="button" class="cts-exit-btn" id="lumiCtsExitBtn">✕ Exit</button>
        </div>
        <canvas class="lumi-cts-canvas" id="lumiCtsCanvas"></canvas>
      `;
      document.body.appendChild(ctsOverlayEl);

      ctsCanvasEl = document.getElementById("lumiCtsCanvas");
      ctsCtx = ctsCanvasEl.getContext("2d");

      document.getElementById("lumiCtsExitBtn")?.addEventListener("click", exitCircleToSearch);
      bindCtsCanvasDrawing();
    }

    if (!explainPopoverEl) {
      explainPopoverEl = document.createElement("div");
      explainPopoverEl.id = "lumiExplainPopover";
      explainPopoverEl.className = "lumi-explain-popover";
      explainPopoverEl.setAttribute("hidden", "");
      explainPopoverEl.innerHTML = `
        <div class="lep-header">
          <span class="lep-kicker"><span class="cts-orb-dot"></span> <span id="lepModeTitle">LUMI VISUAL SEARCH</span></span>
          <button type="button" class="lep-close" id="lepCloseBtn" aria-label="Close">✕</button>
        </div>
        <div class="lep-target-chip" id="lepTargetChip">Selected Topic</div>
        <div class="lep-body" id="lepBody"></div>
        <div class="lep-actions" id="lepActions"></div>
        <form class="lep-followup-form" id="lepFollowupForm">
          <input type="text" id="lepFollowupInput" placeholder="Ask Lumi more about this..." autocomplete="off" />
          <button type="submit" aria-label="Ask follow-up">↑</button>
        </form>
      `;
      document.body.appendChild(explainPopoverEl);

      document.getElementById("lepCloseBtn")?.addEventListener("click", () => {
        explainPopoverEl.setAttribute("hidden", "");
      });

      document.getElementById("lepFollowupForm")?.addEventListener("submit", (e) => {
        e.preventDefault();
        const inp = document.getElementById("lepFollowupInput");
        const q = (inp?.value || "").trim();
        if (!q) return;
        inp.value = "";
        const combined = lastAnalyzedContext ? `${q} (Context: ${lastAnalyzedContext})` : q;
        const bodyEl = document.getElementById("lepBody");
        if (bodyEl) {
          bodyEl.innerHTML = typeof window.generateSmartExamAnswer === "function"
            ? window.generateSmartExamAnswer(combined)
            : `<strong>Lumi:</strong> Here is a breakdown for <em>${q.replace(/</g, "&lt;")}</em> related to <strong>${lastAnalyzedContext}</strong>.`;
        }
        triggerCausticWave();
      });
    }
  }

  // Fires the 0.5-second full-screen expanding ripple from Lumi, then bathes screen in lightest Lumi shade!
  function triggerFullScreenRippleAndCircleSearch(originX = null, originY = null) {
    ensureCircleSearchDOM();
    explainPopoverEl?.setAttribute("hidden", "");
    document.getElementById("lgSpeechBubble")?.classList.remove("open");

    const rPx = 60 * agent.scale;
    const ox = originX !== null ? originX : (agent.x + rPx);
    const oy = originY !== null ? originY : (agent.y + rPx);

    // 1. 0.5s Full-Screen Expanding Lumi Ripple Wave
    const rippleWrap = document.createElement("div");
    rippleWrap.className = "lumi-fullscreen-ripple";
    rippleWrap.style.setProperty("--rx", `${ox.toFixed(1)}px`);
    rippleWrap.style.setProperty("--ry", `${oy.toFixed(1)}px`);
    rippleWrap.innerHTML = `<div class="lumi-ripple-ring"></div>`;
    document.body.appendChild(rippleWrap);

    spawnCelebrationBurst(ox, oy, 10, 16);
    triggerCausticWave();
    agent.happySquintUntil = performance.now() + 900;
    agent.wobble = 1.45;

    // Activate Lightest-Lumi-Shade Circle-to-Search Overlay as the 0.5s ripple washes across screen
    setTimeout(() => {
      agent.circleSearchActive = true;
      document.getElementById("lgGreeter")?.setAttribute("data-cts-active", "true");
      ctsCanvasEl.width = window.innerWidth;
      ctsCanvasEl.height = window.innerHeight;
      ctsCtx.clearRect(0, 0, ctsCanvasEl.width, ctsCanvasEl.height);
      ctsOverlayEl.removeAttribute("hidden");
    }, 180);

    setTimeout(() => {
      rippleWrap.remove();
    }, 540);
  }

  function exitCircleToSearch() {
    agent.circleSearchActive = false;
    ctsDrawing = false;
    ctsPoints = [];
    document.getElementById("lgGreeter")?.removeAttribute("data-cts-active");
    ctsOverlayEl?.setAttribute("hidden", "");
  }

  function bindCtsCanvasDrawing() {
    if (!ctsCanvasEl) return;

    ctsCanvasEl.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      explainPopoverEl?.setAttribute("hidden", "");
      ctsDrawing = true;
      ctsPoints = [{ x: e.clientX, y: e.clientY }];
      ctsCanvasEl.width = window.innerWidth;
      ctsCanvasEl.height = window.innerHeight;
      ctsCtx.clearRect(0, 0, ctsCanvasEl.width, ctsCanvasEl.height);
      ctsCanvasEl.setPointerCapture?.(e.pointerId);
    });

    ctsCanvasEl.addEventListener("pointermove", (e) => {
      if (!ctsDrawing) return;
      const pt = { x: e.clientX, y: e.clientY };
      ctsPoints.push(pt);

      // Trail tiny warm Lumi sparkles along the drawn circle!
      if (ctsPoints.length % 2 === 0) {
        agent.particles.push({
          kind: "spark",
          x: pt.x + (Math.random() - 0.5) * 8,
          y: pt.y + (Math.random() - 0.5) * 8,
          vx: (Math.random() - 0.5) * 1.4,
          vy: (Math.random() - 0.5) * 1.4 - 0.5,
          size: 2.2 + Math.random() * 2,
          color: ctsPoints.length % 4 === 0 ? "#FFD23F" : "#EA562E",
          life: 0.9,
          decay: 0.032
        });
      }

      redrawLassoStroke(false);
    });

    ctsCanvasEl.addEventListener("pointerup", (e) => {
      if (!ctsDrawing) return;
      ctsDrawing = false;

      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      let pathLen = 0;
      for (let i = 0; i < ctsPoints.length; i++) {
        const p = ctsPoints[i];
        minX = Math.min(minX, p.x); minY = Math.min(minY, p.y);
        maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y);
        if (i > 0) pathLen += Math.hypot(p.x - ctsPoints[i - 1].x, p.y - ctsPoints[i - 1].y);
      }

      // If user simply clicked a spot instead of drawing a large loop, synthesize a neat 54px circle!
      if (pathLen < 24) {
        const cx = e.clientX, cy = e.clientY, rad = 54;
        ctsPoints = [];
        for (let a = 0; a <= Math.PI * 2.08; a += 0.16) {
          ctsPoints.push({ x: cx + Math.cos(a) * rad, y: cy + Math.sin(a) * rad * 0.86 });
        }
        minX = cx - rad; maxX = cx + rad;
        minY = cy - rad * 0.86; maxY = cy + rad * 0.86;
      }

      redrawLassoStroke(true, { minX, minY, maxX, maxY });

      const bbox = {
        minX: Math.max(0, minX - 8),
        minY: Math.max(0, minY - 8),
        maxX: Math.min(window.innerWidth, maxX + 8),
        maxY: Math.min(window.innerHeight, maxY + 8),
        cx: (minX + maxX) * 0.5,
        cy: (minY + maxY) * 0.5
      };

      // Fly Lumi over to the circled region & analyze what's inside!
      agent.inLensSection = false;
      agent.searchingBar = false;
      agent.mode = "escort";
      agent.targetScale = 0.62;
      document.getElementById("lgAgentRoom")?.setAttribute("data-home", "false");
      agent.targetX = Math.max(20, Math.min(window.innerWidth - 110, bbox.minX - 76));
      agent.targetY = Math.max(68, Math.min(window.innerHeight - 110, bbox.cy - 36));
      spawnCelebrationBurst(bbox.cx, bbox.cy, 7, 12);

      analyzeScreenRegionAndExplain(bbox, "circle");
    });
  }

  function redrawLassoStroke(completed, box = null) {
    if (!ctsCtx || !ctsCanvasEl || ctsPoints.length === 0) return;
    ctsCtx.clearRect(0, 0, ctsCanvasEl.width, ctsCanvasEl.height);

    const grad = ctsCtx.createLinearGradient(0, 0, ctsCanvasEl.width, ctsCanvasEl.height);
    grad.addColorStop(0, "#EA562E");
    grad.addColorStop(0.5, "#FFB347");
    grad.addColorStop(1, "#EC79B8");

    ctsCtx.save();
    ctsCtx.lineJoin = "round";
    ctsCtx.lineCap = "round";
    ctsCtx.shadowColor = "rgba(234, 86, 46, 0.65)";
    ctsCtx.shadowBlur = 16;
    ctsCtx.strokeStyle = grad;
    ctsCtx.lineWidth = 4.5;

    ctsCtx.beginPath();
    ctsPoints.forEach((p, idx) => idx === 0 ? ctsCtx.moveTo(p.x, p.y) : ctsCtx.lineTo(p.x, p.y));
    ctsCtx.stroke();

    // Inner bright white-gold core line for Liquid Glass glow
    ctsCtx.shadowBlur = 0;
    ctsCtx.strokeStyle = "rgba(255, 250, 235, 0.85)";
    ctsCtx.lineWidth = 1.6;
    ctsCtx.stroke();

    if (completed && box) {
      const pad = 8;
      const rx = box.minX - pad, ry = box.minY - pad;
      const rw = Math.max(36, (box.maxX - box.minX) + pad * 2);
      const rh = Math.max(28, (box.maxY - box.minY) + pad * 2);
      ctsCtx.fillStyle = "rgba(255, 255, 255, 0.22)";
      ctsCtx.strokeStyle = "rgba(234, 86, 46, 0.55)";
      ctsCtx.lineWidth = 1.5;
      ctsCtx.setLineDash([6, 5]);
      ctsCtx.beginPath();
      if (ctsCtx.roundRect) ctsCtx.roundRect(rx, ry, rw, rh, 16);
      else ctsCtx.rect(rx, ry, rw, rh);
      ctsCtx.fill();
      ctsCtx.stroke();
    }
    ctsCtx.restore();
  }

  // Deep DOM + 3D/Science Canvas Visual Region Analyzer!
  function probeUnderlyingElement(x, y) {
    const prevO = ctsOverlayEl ? ctsOverlayEl.style.pointerEvents : "";
    const prevG = document.getElementById("lgGreeter");
    const prevP = explainPopoverEl ? explainPopoverEl.style.pointerEvents : "";
    if (ctsOverlayEl) ctsOverlayEl.style.pointerEvents = "none";
    if (explainPopoverEl) explainPopoverEl.style.pointerEvents = "none";
    if (prevG) prevG.style.visibility = "hidden";

    const el = document.elementFromPoint(x, y);

    if (ctsOverlayEl) ctsOverlayEl.style.pointerEvents = prevO;
    if (explainPopoverEl) explainPopoverEl.style.pointerEvents = prevP;
    if (prevG) prevG.style.visibility = "";
    return el;
  }

  function collectTextInBoundingBox(bbox) {
    const snippets = [];
    const seen = new Set();
    const candidates = document.querySelectorAll("h1, h2, h3, h4, p, strong, em, code, button, option, .clc-name, .clc-sw, .nav-label, .resource-card, .recipe-card, .cad-drill-item");
    for (let i = 0; i < candidates.length; i++) {
      const el = candidates[i];
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const overlapX = Math.max(0, Math.min(r.right, bbox.maxX) - Math.max(r.left, bbox.minX));
      const overlapY = Math.max(0, Math.min(r.bottom, bbox.maxY) - Math.max(r.top, bbox.minY));
      if (overlapX * overlapY > 30) {
        const txt = (el.textContent || "").replace(/\s+/g, " ").trim();
        if (txt && txt.length >= 2 && txt.length <= 180 && !seen.has(txt)) {
          seen.add(txt);
          snippets.push(txt);
        }
      }
    }
    return snippets;
  }

  function analyzeScreenRegionAndExplain(bbox, sourceMode = "circle") {
    ensureCircleSearchDOM();
    const centerEl = probeUnderlyingElement(bbox.cx, bbox.cy);

    let title = "Visual Selection";
    let explanationHtml = "";
    let actionBtn = null;

    // 1. Check specialized interactive canvases first!
    const hitCanvas = centerEl?.closest?.("canvas") || (centerEl?.tagName === "CANVAS" ? centerEl : null);

    if (hitCanvas?.id === "matlabSurfaceCanvas") {
      const om = typeof matlabState === "object" ? matlabState.freq.toFixed(1) : "2.4";
      const ze = typeof matlabState === "object" ? matlabState.damp.toFixed(2) : "0.18";
      title = `MATLAB 3D Radial Wave Mesh (ω = ${om}, ζ = ${ze})`;
      explanationHtml = `<strong>3D Surface Equation:</strong> Plots <code>Z = cos(ω·R) .* exp(-ζ·R)</code> across a 2D <code>meshgrid(X, Y)</code> where <code>R = sqrt(X.^2 + Y.^2)</code>.<br/>• Increasing <strong>ω (${om})</strong> packs more concentric wave crests; increasing <strong>ζ (${ze})</strong> damps outer amplitude exponentially.<br/>• <strong>Exam Viva Tip:</strong> Use <code>surf(X,Y,Z); shading interp; colorbar;</code> for smooth interpolated surface plots!`;
      actionBtn = { label: "▶ Run in Free MATLAB Compiler", fn: () => { exitCircleToSearch(); explainPopoverEl.setAttribute("hidden", ""); window.openCompilerPage?.("matlab"); } };
    } else if (hitCanvas?.id === "caedDraftingCanvas") {
      title = "CAED 2D Orthographic XY Projection Sheet";
      explanationHtml = `<strong>BIS 1st-Angle Projection Sheet:</strong><br/>• <strong>Front View (VP)</strong> sits above the horizontal <code>X — Y</code> reference line; <strong>Top View (HP)</strong> sits below <code>X — Y</code>.<br/>• True inclination with HP (<code>θ</code>) projects above XY; true inclination with VP (<code>φ</code>) projects below XY.<br/>• Use the toolbar to draw visible thick edges, thin projectors, polygons, or open <strong>Chili3D</strong> for 3D modeling!`;
      actionBtn = { label: "📐 Launch Chili3D 3D CAD ↗", fn: () => { exitCircleToSearch(); explainPopoverEl.setAttribute("hidden", ""); window.open("https://chili3d.com/", "_blank", "noopener"); } };
    } else if (hitCanvas?.id === "livePassQrCanvas") {
      title = "Verified Campus Lab QR Unlock Pass";
      explanationHtml = `<strong>ISO/IEC 18004 Scannable Desk Pass:</strong><br/>• Point your smartphone camera directly at this QR code to open the live mobile verification &amp; desk check-in pass!<br/>• Need extra time? Click <strong>+ Extend +1 Hr</strong> right above the pass.`;
      actionBtn = { label: "📱 Preview Mobile Pass", fn: () => { exitCircleToSearch(); explainPopoverEl.setAttribute("hidden", ""); window.previewMobilePassInModal?.(); } };
    } else if (hitCanvas?.id === "solidworksCanvas") {
      const ex = typeof cadState === "object" ? Math.round(cadState.explode * 100) : 22;
      const rad = typeof cadState === "object" ? cadState.outerR * 2 : 120;
      title = `SolidWorks 3D Flange Coupling (Ø${rad} mm · ${ex}% Exploded)`;
      explanationHtml = `<strong>CAED Parametric Assembly:</strong> Combines a stepped shaft hub, outer bolt flange (4×M10 pitch circle), and mating retaining ring.<br/>• <strong>1st-Angle Projection Rule:</strong> Front View sits above XY (VP), Top View sits below XY (HP).<br/>• <strong>Isometric Exam Rule:</strong> True lengths along 30° isometric axes foreshorten by <code>cos(30°)/cos(45°) ≈ 0.8165×</code>.`;
      actionBtn = { label: "📐 Open SolidWorks Cloud CAD", fn: () => { exitCircleToSearch(); explainPopoverEl.setAttribute("hidden", ""); window.openCompilerPage?.("solidworks"); } };
    } else if (hitCanvas?.id === "physicsLabCanvas") {
      const pMode = typeof physState === "object" ? physState.mode : "optics";
      title = pMode === "optics" ? "Physics Ray-Optics Convex Lens Bench" : (pMode === "cro" ? "CRO X-Y Lissajous Oscilloscope" : "Projectile Kinematics Trajectory");
      explanationHtml = pMode === "optics"
        ? `<strong>Thin Lens Formula:</strong> <code>1/f = 1/v - 1/u</code> (Cartesian sign convention: object distance <code>u &lt; 0</code>, convex focal length <code>f &gt; 0</code>).<br/>• Ray 1 (parallel to principal axis) refracts through focus <code>F'</code>; Ray 2 passes undeviated through optical center <code>O</code>.`
        : (pMode === "cro"
          ? `<strong>CRO Lissajous Figures:</strong> Formed by applying perpendicular sinusoidal voltages <code>Vx = A sin(ωx t)</code> and <code>Vy = B sin(ωy t + δ)</code>. Frequency ratio equals horizontal-to-vertical tangent touches!`
          : `<strong>Projectile Motion:</strong> Horizontal velocity <code>ux = u cos θ</code> remains constant; vertical motion follows <code>y(t) = (u sin θ)t - ½gt²</code>. Max range occurs at <code>θ = 45°</code>.`);
    } else if (hitCanvas?.id === "chemistryLabCanvas") {
      const vol = typeof chemState === "object" ? chemState.volAdded.toFixed(1) : "0.0";
      const ph = typeof computeStrongAcidBasePH === "function" && typeof chemState === "object" ? computeStrongAcidBasePH(chemState.volAdded).toFixed(2) : "1.00";
      title = `Volumetric Acid-Base Titration (${vol} mL NaOH · pH ${ph})`;
      explanationHtml = `<strong>0.10 M HCl vs 0.10 M NaOH Titration:</strong> Equivalence point occurs at <strong>25.0 mL</strong> (<code>N₁V₁ = N₂V₂</code>, stoichiometric <code>pH = 7.00</code>).<br/>• Near 25 mL, a single 0.2 mL drop triggers a steep vertical pH jump from ~4.3 to ~9.7, shifting Phenolphthalein from colorless to quinonoid pink (<code>pH &gt; 8.2</code>)!`;
    } else {
      // 2. Extract overlapping DOM text / cards / buttons inside the user's circle or drop spot!
      const texts = collectTextInBoundingBox(bbox);
      const cardEl = centerEl?.closest?.(".resource-card, .recipe-card, .cad-drill-item, .campus-lab-card, .floating-cartridge, .seat-btn, .manuscript-lens-card, .quick-launcher-card, .nav-group");
      const fallbackText = (cardEl?.textContent || centerEl?.textContent || "ShiftLab Study Module").replace(/\s+/g, " ").trim();
      const extracted = (texts.length > 0 ? texts.slice(0, 3).join(" · ") : fallbackText).slice(0, 140);

      title = extracted.slice(0, 68) + (extracted.length > 68 ? "…" : "");
      explanationHtml = buildContextualVisualSearchAnswer(extracted, centerEl);

      // Attach smart contextual shortcut button if relevant
      const low = extracted.toLowerCase();
      if (low.includes("c++") || low.includes("dijkstra") || low.includes("stl")) {
        actionBtn = { label: "▶ Open C++23 Compiler", fn: () => { exitCircleToSearch(); explainPopoverEl.setAttribute("hidden", ""); window.openCompilerPage?.("cpp"); } };
      } else if (low.includes("java") || low.includes("thread")) {
        actionBtn = { label: "▶ Open Java 25 Compiler", fn: () => { exitCircleToSearch(); explainPopoverEl.setAttribute("hidden", ""); window.openCompilerPage?.("java"); } };
      } else if (low.includes("html") || low.includes("web")) {
        actionBtn = { label: "▶ Open Live HTML Sandbox", fn: () => { exitCircleToSearch(); explainPopoverEl.setAttribute("hidden", ""); window.openCompilerPage?.("html"); } };
      } else if (low.includes("linked list") || low.includes("gcc") || /\bc\b/.test(low)) {
        actionBtn = { label: "▶ Open C (GCC) Compiler", fn: () => { exitCircleToSearch(); explainPopoverEl.setAttribute("hidden", ""); window.openCompilerPage?.("c"); } };
      } else if (low.includes("matlab") || low.includes("eigen") || low.includes("ode45")) {
        actionBtn = { label: "▶ Open MATLAB Compiler", fn: () => { exitCircleToSearch(); explainPopoverEl.setAttribute("hidden", ""); window.openCompilerPage?.("matlab"); } };
      } else if (low.includes("solidworks") || low.includes("caed") || low.includes("isometric")) {
        actionBtn = { label: "📐 Open SolidWorks Sandbox", fn: () => { exitCircleToSearch(); explainPopoverEl.setAttribute("hidden", ""); window.openCompilerPage?.("solidworks"); } };
      } else if (low.includes("lab 304") || low.includes("pc-") || low.includes("slot") || low.includes("2:00")) {
        actionBtn = { label: "🪑 Reserve 2–3 PM Campus PC", fn: () => { exitCircleToSearch(); explainPopoverEl.setAttribute("hidden", ""); window.scrollToSection?.("section-slots"); } };
      }
    }

    lastAnalyzedContext = title;

    document.getElementById("lepModeTitle").textContent =
      sourceMode === "drop" ? "LUMI DROP-TO-EXPLAIN" : "LUMI CIRCLE TO SEARCH";
    document.getElementById("lepTargetChip").textContent = title;
    document.getElementById("lepBody").innerHTML = explanationHtml;

    const actionsWrap = document.getElementById("lepActions");
    actionsWrap.innerHTML = "";
    if (actionBtn) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "lep-btn primary";
      b.textContent = actionBtn.label;
      b.addEventListener("click", actionBtn.fn);
      actionsWrap.appendChild(b);
    }

    const circleAgainBtn = document.createElement("button");
    circleAgainBtn.type = "button";
    circleAgainBtn.className = "lep-btn";
    circleAgainBtn.textContent = agent.circleSearchActive ? "◎ Circle Something Else" : "◎ Launch Circle to Search";
    circleAgainBtn.addEventListener("click", () => {
      explainPopoverEl.setAttribute("hidden", "");
      if (agent.circleSearchActive && ctsCtx && ctsCanvasEl) {
        ctsCtx.clearRect(0, 0, ctsCanvasEl.width, ctsCanvasEl.height);
      } else {
        triggerFullScreenRippleAndCircleSearch();
      }
    });
    actionsWrap.appendChild(circleAgainBtn);

    if (agent.circleSearchActive) {
      const doneBtn = document.createElement("button");
      doneBtn.type = "button";
      doneBtn.className = "lep-btn";
      doneBtn.textContent = "✓ Done";
      doneBtn.addEventListener("click", () => {
        explainPopoverEl.setAttribute("hidden", "");
        exitCircleToSearch();
      });
      actionsWrap.appendChild(doneBtn);
    }

    // Position the Floating Result Card cleanly beside the circled/dropped region without going off-screen
    explainPopoverEl.removeAttribute("hidden");
    const popW = 390, popH = 275;
    let leftPos = bbox.maxX + 16;
    if (leftPos + popW > window.innerWidth - 16) {
      leftPos = Math.max(16, bbox.minX - popW - 16);
    }
    if (leftPos < 16 || leftPos + popW > window.innerWidth - 16) {
      leftPos = Math.max(16, Math.min(window.innerWidth - popW - 16, bbox.cx - popW * 0.5));
    }
    const topPos = Math.max(72, Math.min(window.innerHeight - popH - 20, bbox.cy - 90));
    explainPopoverEl.style.left = `${leftPos}px`;
    explainPopoverEl.style.top = `${topPos}px`;
  }

  function buildContextualVisualSearchAnswer(text, hitEl) {
    const low = text.toLowerCase();
    // Delegate known engineering and code topics to our rich smart answer engine first!
    if (
      low.includes("eigen") || low.includes("ode45") || low.includes("matlab") ||
      low.includes("pointer") || low.includes("malloc") || low.includes("dijkstra") || low.includes("c++") ||
      low.includes("java") || low.includes("thread") ||
      low.includes("titration") || low.includes("phenolphthalein") || low.includes("ph") ||
      low.includes("heart") || low.includes("lung") || low.includes("liver") || low.includes("kidney") ||
      low.includes("brain") || low.includes("femur") || low.includes("sciatic") || low.includes("brachial") ||
      low.includes("artery") || low.includes("vein") || low.includes("muscle") || low.includes("bone")
    ) {
      if (typeof window.generateSmartExamAnswer === "function") {
        return window.generateSmartExamAnswer(text);
      }
    }

    if (low.includes("pc-") || low.includes("workstation") || low.includes("lab 304") || low.includes("studio 108") || low.includes("reserved for lecture")) {
      return `<strong>Lumi · Campus 1-Hour Slot Guide:</strong><br/>• Green workstations have your verified exam software pre-installed and are <strong>lecture-free during 2:00 – 3:00 PM</strong>.<br/>• Striped grey cards indicate rooms blocked by ongoing lectures so you don’t waste your break walking to a busy hall.<br/>• Click any green seat (e.g. <code>PC-07</code>) and tap <strong>Reserve 1-Hr Slot →</strong> for an instant unlock PIN!`;
    }

    if (low.includes("solidworks") || low.includes("caed") || low.includes("orthographic") || low.includes("pyramid") || low.includes("isometric")) {
      return `<strong>Lumi · CAED &amp; SolidWorks Guide:</strong><br/>• <strong>First-Angle Projection:</strong> Front View (VP) sits above the XY line; Top View (HP) sits below XY.<br/>• <strong>Inclination Cross-Rule:</strong> True angle with HP (θ) is always visible in Front View; true angle with VP (φ) appears in Top View.<br/>• Launch the SolidWorks Cloud Sandbox to verify hidden dashed lines in 3D!`;
    }

    if (low.includes("html") || low.includes("css") || low.includes("web")) {
      return `<strong>Lumi · Live HTML5 / CSS3 / JS Guide:</strong><br/>• Our built-in Web Sandbox renders your HTML, Flexbox/Grid CSS, and DOM JavaScript <strong>live inside a split-screen preview</strong> as you type—zero local setup needed before your Web Tech practical!`;
    }

    if (low.includes("quantum") || low.includes("photon")) {
      return `<strong>Lumi · Quantum Key Distribution (BB84):</strong><br/>• Security comes directly from Heisenberg’s Uncertainty Principle: measuring polarized single photons irreversibly alters their quantum state, exposing any eavesdropper via elevated bit-error rates.`;
    }

    return `<strong>Lumi Search Result for "${text.slice(0, 56)}${text.length > 56 ? '…' : ''}":</strong><br/>• <strong>What this does:</strong> Part of ShiftLab’s zero-install practical exam hub—designed so you can practise paid lab tools or book an open 1-hour campus workstation.<br/>• <strong>Next Step:</strong> Type any specific Viva doubt or formula in the follow-up bar below and I’ll break it down step-by-step!`;
  }

  function clearDropHoverHighlight() {
    if (lastHoveredDropEl) {
      lastHoveredDropEl.removeAttribute("data-lumi-drop-hover");
      lastHoveredDropEl = null;
    }
  }

  function bindAgentEvents() {
    const orbBtn = document.getElementById("lgOrbBtn");
    const askTrigger = document.getElementById("lgAskTrigger");
    const capClose = document.getElementById("lgCapClose");
    const homeBtn = document.getElementById("lgHomeBtn");
    const form = document.getElementById("lgCapForm");
    const capsule = document.getElementById("lgChatCapsule");

    // 3-IN-1 GESTURE ENGINE ON LUMI:
    // 1) Quick Click (< 460ms, < 12px move) -> Cheerful Greeting & Flowers
    // 2) Hold Left-Click (~480ms stationary) -> 0.5s Full-Screen Ripple + Lightest-Lumi Circle-to-Search!
    // 3) Drag Lumi (> 12px move) anywhere on page -> Drop onto any element/canvas/text to Explain it!
    let pointerIsDown = false;
    let downX = 0, downY = 0;
    let holdTimer = null;
    let holdFired = false;
    let dragMoved = false;

    orbBtn?.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      pointerIsDown = true;
      downX = e.clientX;
      downY = e.clientY;
      holdFired = false;
      dragMoved = false;
      orbBtn.setPointerCapture?.(e.pointerId);
      orbBtn.classList.add("holding-charge");

      clearTimeout(holdTimer);
      holdTimer = setTimeout(() => {
        if (pointerIsDown && !dragMoved) {
          holdFired = true;
          pointerIsDown = false;
          orbBtn.classList.remove("holding-charge");
          const rPx = 60 * agent.scale;
          triggerFullScreenRippleAndCircleSearch(agent.x + rPx, agent.y + rPx);
        }
      }, 480);
    });

    orbBtn?.addEventListener("pointermove", (e) => {
      if (pointerIsDown && !holdFired) {
        const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
        if (dist > 11) {
          dragMoved = true;
          clearTimeout(holdTimer);
          orbBtn.classList.remove("holding-charge");

          // Inside Chapter XI Manuscript Surface: steer the 122px magnifying lens
          const surf = document.getElementById("manuscriptSurface");
          const sr = surf?.getBoundingClientRect();
          const insideManuscript = agent.inLensSection && sr &&
            e.clientX >= sr.left && e.clientX <= sr.right && e.clientY >= sr.top && e.clientY <= sr.bottom;

          if (insideManuscript) {
            agent.draggingLens = true;
            agent.lensRelX = Math.max(0.08, Math.min(0.92, (e.clientX - sr.left) / sr.width));
            agent.lensRelY = Math.max(0.10, Math.min(0.90, (e.clientY - sr.top) / sr.height));
          } else {
            // DRAG LUMI ANYWHERE ON SCREEN TO DROP & EXPLAIN!
            agent.draggingAnywhere = true;
            agent.inLensSection = false;
            agent.searchingBar = false;
            agent.mode = "escort";
            agent.targetScale = 0.64;
            document.getElementById("lgAgentRoom")?.setAttribute("data-home", "false");
            document.getElementById("lgSpeechBubble")?.classList.remove("open");

            const rPx = 60 * agent.scale;
            agent.x = agent.targetX = e.clientX - rPx;
            agent.y = agent.targetY = e.clientY - rPx;
            agent.vx = 0;
            agent.vy = 0;

            // Highlight underlying drop target element live!
            const under = probeUnderlyingElement(e.clientX, e.clientY);
            const highlightTarget = under?.closest?.("canvas, .resource-card, .recipe-card, .cad-drill-item, .campus-lab-card, .floating-cartridge, .seat-btn, .quick-launcher-card, p, h1, h2, h3") || under;
            if (highlightTarget !== lastHoveredDropEl) {
              clearDropHoverHighlight();
              if (highlightTarget && highlightTarget !== document.body && highlightTarget !== document.documentElement) {
                highlightTarget.setAttribute("data-lumi-drop-hover", "true");
                lastHoveredDropEl = highlightTarget;
              }
            }
          }
        }
        return;
      }

      // Hover petting / rubbing interaction when not dragging
      agent.petDistance += Math.hypot(e.movementX || 2, e.movementY || 2);
      agent.wobble = Math.min(0.78, agent.wobble + 0.025);
      if (agent.petDistance > 85) {
        agent.petDistance = 0;
        agent.happySquintUntil = performance.now() + 900;
        const now = performance.now();
        if (now - agent.lastPetHeartAt > 230) {
          agent.lastPetHeartAt = now;
          spawnSingleHeart(agent.x + 60 * agent.scale, agent.y + 18);
        }
      }
    });

    const finishOrbPointer = (e) => {
      clearTimeout(holdTimer);
      orbBtn?.classList.remove("holding-charge");
      if (!pointerIsDown) return;
      pointerIsDown = false;

      if (agent.draggingAnywhere) {
        agent.draggingAnywhere = false;
        clearDropHoverHighlight();
        const dropX = e.clientX;
        const dropY = e.clientY;
        // Park Lumi neatly right beside where user dropped it & explain!
        agent.targetX = Math.max(18, Math.min(window.innerWidth - 100, dropX - 78));
        agent.targetY = Math.max(68, Math.min(window.innerHeight - 100, dropY - 38));
        spawnCelebrationBurst(dropX, dropY, 6, 10);
        analyzeScreenRegionAndExplain({
          minX: dropX - 42, minY: dropY - 32,
          maxX: dropX + 42, maxY: dropY + 32,
          cx: dropX, cy: dropY
        }, "drop");
        return;
      }

      if (agent.draggingLens) {
        agent.draggingLens = false;
        return;
      }

      if (!holdFired && !dragMoved) {
        onOrbClicked();
      }
    };

    orbBtn?.addEventListener("pointerup", finishOrbPointer);
    orbBtn?.addEventListener("pointercancel", () => {
      clearTimeout(holdTimer);
      pointerIsDown = false;
      agent.draggingAnywhere = false;
      agent.draggingLens = false;
      orbBtn?.classList.remove("holding-charge");
      clearDropHoverHighlight();
    });

    askTrigger?.addEventListener("click", () => toggleLiquidGlassChat());
    capClose?.addEventListener("click", () => toggleLiquidGlassChat(false));
    homeBtn?.addEventListener("click", () => {
      agent.inLensSection = false;
      returnAgentHome("Back in my cozy chair! 🛋️");
    });

    capsule?.addEventListener("pointermove", (e) => {
      const r = capsule.getBoundingClientRect();
      capsule.style.setProperty("--mx", `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
      capsule.style.setProperty("--my", `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
    });

    document.querySelectorAll(".lg-cap-chips button").forEach(btn => {
      btn.addEventListener("click", () => {
        const cmd = btn.getAttribute("data-cmd");
        if (cmd === "c-cpp") handleAssistantCommand("Open C++ compiler");
        if (cmd === "engineering") handleAssistantCommand("Open engineering workspace");
        if (cmd === "phys-chem") handleAssistantCommand("Open physics and chemistry virtual lab");
        if (cmd === "book-pc") handleAssistantCommand("Book a campus lab PC");
        if (cmd === "summarizer") handleAssistantCommand("Open Lumi Liquid Glass study notes");
      });
    });

    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      const inp = document.getElementById("lgCapInput");
      const val = inp.value;
      inp.value = "";
      handleAssistantCommand(val);
    });

    // Orbit around the top white search bar whenever the user focuses or types in it!
    const topSearchInp = document.getElementById("topAiPromptInput");
    let searchBlurTimer = null;
    if (topSearchInp) {
      topSearchInp.addEventListener("focus", () => {
        clearTimeout(searchBlurTimer);
        agent.searchingBar = true;
        document.getElementById("lgAgentRoom")?.setAttribute("data-home", "false");
        document.getElementById("lgGreeter")?.setAttribute("data-lens-mode", "true");
        document.getElementById("lgSpeechBubble")?.classList.remove("open");
        triggerCausticWave();
      });
      topSearchInp.addEventListener("input", () => {
        clearTimeout(searchBlurTimer);
        agent.searchingBar = true;
        agent.searchOrbitT += 0.035;
        agent.wobble = Math.min(0.72, agent.wobble + 0.035);
      });
      topSearchInp.addEventListener("blur", () => {
        searchBlurTimer = setTimeout(() => {
          agent.searchingBar = false;
          if (!agent.inLensSection && agent.mode === "home") {
            document.getElementById("lgGreeter")?.removeAttribute("data-lens-mode");
            document.getElementById("lgAgentRoom")?.setAttribute("data-home", "true");
          }
        }, 700);
      });
    }

    window.addEventListener("pointermove", (e) => {
      agent.pointerX = e.clientX;
      agent.pointerY = e.clientY;
      agent.lastPointerMove = performance.now();
      agent.idleCueAt = 0;
      agent.idleParticleAt = 0;
      agent.idleMessageShown = false;
      const now = performance.now();
      const text = e.target?.closest?.("#manuscriptParagraphs p");
      if (agent.inLensSection) {
        document.querySelector(".lumi-current-sentence")?.classList.remove("lumi-current-sentence");
        text?.classList.add("lumi-current-sentence");
      }
      if (agent.inLensSection && text && now - agent.lastAbsorbAt > 105) {
        agent.lastAbsorbAt = now;
        const range = document.caretRangeFromPoint?.(e.clientX, e.clientY);
        const wordRect = range?.getBoundingClientRect?.();
        const wordX = wordRect?.width ? wordRect.left + wordRect.width / 2 : e.clientX;
        const wordY = wordRect?.height ? wordRect.top + wordRect.height / 2 : e.clientY;
        spawnAbsorbSpark(wordX, wordY);
        if (wordRect?.width > 26) {
          spawnAbsorbSpark(wordRect.left + wordRect.width * 0.22, wordY + 2);
          spawnAbsorbSpark(wordRect.left + wordRect.width * 0.78, wordY - 2);
        }
      }
    }, { passive: true });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (agent.circleSearchActive) {
          exitCircleToSearch();
          explainPopoverEl?.setAttribute("hidden", "");
          return;
        }
        if (explainPopoverEl && !explainPopoverEl.hasAttribute("hidden")) {
          explainPopoverEl.setAttribute("hidden", "");
          return;
        }
        if (agent.chatOpen) {
          toggleLiquidGlassChat(false);
        }
      } else if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) {
        e.preventDefault();
        toggleLiquidGlassChat(true);
      }
    });
  }

  // ------------------------------------------------------------------------
  // MAIN 60FPS LOOP (ONE LIVING WEBGL LUMI ACROSS HERO SEMICIRCLE, SIDEBAR
  // ARMCHAIR, 122PX MANUSCRIPT LENS, AND FULL TERRACOTTA FOOTER ORB!)
  // ------------------------------------------------------------------------
  function tickAgent(now) {
    const seat = document.getElementById("lgRoomSeat");
    const roomWrap = document.getElementById("lgAgentRoom");
    const compilerOpen = !document.getElementById("compilerPage")?.hasAttribute("hidden");
    const msSurface = document.getElementById("manuscriptSurface");
    const searchBox = document.getElementById("topAiOmniboxForm");
    const heroSection = document.getElementById("section-hero");
    const footerSection = document.getElementById("shiftlabFinalFooter");
    const heroPill = document.getElementById("heroClickLumiPill");

    const idleFor = now - agent.lastPointerMove;
    if (!compilerOpen && agent.mode === "home" && !agent.inLensSection && !agent.semiMode && idleFor > 14000) {
      if (!agent.idleCueAt) agent.idleCueAt = now;
      if (!agent.idleMessageShown && now - agent.idleCueAt > 400) {
        agent.idleMessageShown = true;
        speakInBubble("I’ve marked your last spot. Ready when you are.", 4300);
      }
      if (idleFor > 19000 && (!agent.idleParticleAt || now - agent.idleParticleAt > 16000)) {
        agent.idleParticleAt = now;
        spawnCursorTrace(agent.x + 60 * agent.scale, agent.y + 60 * agent.scale, agent.pointerX, agent.pointerY);
      }
    }

    // Compute Cozy Sidebar Armchair Home Target
    let homeScale = 0.54;
    let homeX = window.innerWidth - 88;
    let homeY = window.innerHeight - 98;
    const seatRect = seat?.getBoundingClientRect();
    if (seatRect && seatRect.width > 10 && window.innerWidth > 780) {
      const rHome = 60 * homeScale;
      homeX = seatRect.left + seatRect.width * 0.5 - rHome;
      homeY = seatRect.top + seatRect.height * 0.5 - rHome - 2;
    } else {
      homeScale = 0.56;
    }

    // Let Lumi travel from the manuscript into the footer without clipping the full orb.
    const footerRect = footerSection?.getBoundingClientRect();
    const heroRect = heroSection?.getBoundingClientRect();
    const footerScrollAmt = (!compilerOpen && footerRect)
      ? Math.max(0, Math.min(1, (window.innerHeight - 70 - footerRect.top) / 230))
      : 0;
    const heroScrollProgress = Math.max(0, Math.min(1, window.scrollY / 270));

    if (window.scrollY > 185) {
      const emWrap = document.getElementById("heroEmergingCards");
      if (emWrap?.classList.contains("open")) toggleHeroEmergingCards(false);
    }
    if (heroPill) {
      heroPill.style.opacity = String(Math.max(0, 1 - heroScrollProgress * 2.2).toFixed(2));
      heroPill.style.pointerEvents = heroScrollProgress < 0.42 ? "auto" : "none";
    }

    let clipFloorY = null;
    let targetSemiAmt = 0;
    agent.semiMode = null;

    if (agent.draggingAnywhere) {
      // Keep Lumi locked 1:1 to cursor during drag-to-explain!
      agent.vx = 0;
      agent.vy = 0;
    } else if (compilerOpen && agent.mode !== "escort") {
      agent.targetScale = 0.54;
      agent.targetX = 24;
      agent.targetY = window.innerHeight - 96;
    } else if (agent.searchingBar && searchBox) {
      // ORBIT SMOOTHLY AROUND THE WHITE SEARCH BAR PERIMETER WHILE USER SEARCHES!
      const sr = searchBox.getBoundingClientRect();
      agent.searchOrbitT += 0.009;
      agent.targetScale = 0.52;
      const rPx = 60 * agent.scale;
      const cx = sr.left + sr.width * 0.5;
      const cy = sr.top + sr.height * 0.5;
      const rx = sr.width * 0.5 + rPx * 0.72;
      const ry = sr.height * 0.5 + rPx * 0.65;
      const ca = Math.cos(agent.searchOrbitT);
      const sa = Math.sin(agent.searchOrbitT);
      const sx = Math.sign(ca) * Math.pow(Math.abs(ca), 0.62);
      const sy = Math.sign(sa) * Math.pow(Math.abs(sa), 0.62);
      agent.targetX = cx + sx * rx - rPx;
      agent.targetY = cy + sy * ry - rPx;
    } else if (footerScrollAmt > 0.03 && footerRect) {
      // Lumi settles as a full, medium-sized orb inside the fixed-height terracotta footer.
      const eFoot = footerScrollAmt * footerScrollAmt * (3 - 2 * footerScrollAmt);
      const footScale = Math.min(1.52, Math.max(1.22, Math.min((footerRect.width * 0.28) / 120, (footerRect.height * 0.40) / 120)));
      const footDiam = 120 * footScale;
      const footX = footerRect.left + footerRect.width * 0.5 - footDiam * 0.5;
      const footOffsetY = window.innerWidth <= 780 ? 146 : Math.max(172, footerRect.height * 0.38);
      const footY = footerRect.top + footOffsetY;

      agent.targetScale = homeScale + (footScale - homeScale) * eFoot;
      agent.targetX = homeX + (footX - homeX) * eFoot;
      agent.targetY = homeY + (footY - homeY) * eFoot;

      if (eFoot > 0.35) {
        agent.semiMode = "footer";
        roomWrap?.setAttribute("data-home", "false");
      }
    } else if (heroScrollProgress < 0.99 && heroRect && agent.mode !== "escort") {
      // GIANT LIQUID GLASS SEMICIRCLE AT BOTTOM OF UNIFIED HERO -> MORPHS TO SIDEBAR CHAIR ON SCROLL!
      const eHero = heroScrollProgress * heroScrollProgress * (3 - 2 * heroScrollProgress);
      const heroScale = Math.min(3.45, Math.max(2.35, (heroRect.width * 0.38) / 120));
      const heroDiam = 120 * heroScale;
      const heroX = heroRect.left + heroRect.width * 0.5 - heroDiam * 0.5;
      const heroY = heroRect.bottom - heroDiam * 0.50; // Exact top half (50%) rises above hero floor!

      agent.targetScale = heroScale + (homeScale - heroScale) * eHero;
      agent.targetX = heroX + (homeX - heroX) * eHero;
      agent.targetY = heroY + (homeY - heroY) * eHero;

      clipFloorY = heroRect.bottom;
      targetSemiAmt = 1 - eHero;
      if (eHero < 0.62) {
        agent.semiMode = "hero";
        roomWrap?.setAttribute("data-home", "false");
      } else {
        roomWrap?.setAttribute("data-home", "true");
      }
    } else if (agent.inLensSection && msSurface) {
      // TAKE OVER MANUSCRIPT AT FULL 122PX SIZE!
      const mr = msSurface.getBoundingClientRect();
      agent.targetScale = 1.02;
      const rPx = 60 * agent.scale;
      agent.targetX = mr.left + mr.width * agent.lensRelX - rPx;
      agent.targetY = mr.top + mr.height * agent.lensRelY - rPx;
      roomWrap?.setAttribute("data-home", "false");
    } else if (agent.mode === "home") {
      agent.targetScale = homeScale;
      const wandering = idleFor > 22000 ? 1 : 0;
      const catchEase = now < agent.catchUntil ? 1 : 0;
      agent.targetX = homeX + Math.sin(now * 0.00045) * 7 * wandering + agent.catchDX * catchEase;
      agent.targetY = homeY + Math.cos(now * 0.00036) * 5 * wandering + agent.catchDY * catchEase;
      roomWrap?.setAttribute("data-home", "true");
    }

    // Smooth spring physics (snappier while Lumi morphs into or out of the hero dome).
    if (!agent.draggingAnywhere) {
      const morphingDome = targetSemiAmt > 0.02;
      const stiff = morphingDome ? 0.15 : (agent.inLensSection ? 0.12 : (agent.mode === "home" ? 0.09 : 0.075));
      const damp = morphingDome ? 0.78 : (agent.inLensSection ? 0.82 : 0.84);
      agent.vx = (agent.vx + (agent.targetX - agent.x) * stiff) * damp;
      agent.vy = (agent.vy + (agent.targetY - agent.y) * stiff) * damp;
      agent.x += agent.vx;
      agent.y += agent.vy;
    }
    const scaleLerp = targetSemiAmt > 0.02 ? 0.15 : 0.10;
    agent.scale += (agent.targetScale - agent.scale) * scaleLerp;
    agent.semiAmount += (targetSemiAmt - agent.semiAmount) * 0.22;

    const targetLensBlend = (agent.draggingAnywhere || (agent.inLensSection && !compilerOpen)) ? 1.0 : 0.28;
    agent.lensBlend += (targetLensBlend - agent.lensBlend) * 0.12;

    const speed = Math.hypot(agent.vx, agent.vy);
    const sqSuppress = 1 - agent.semiAmount * 0.75; // Keep semicircle dome crisp & spherical
    const targetSqX = Math.max(-0.11, Math.min(0.13, (Math.abs(agent.vx) - Math.abs(agent.vy)) * 0.009)) * sqSuppress;
    agent.squishX += (targetSqX - agent.squishX) * 0.18;
    agent.squishY += (-targetSqX - agent.squishY) * 0.18;
    const maxWob = agent.semiAmount > 0.4 ? 0.28 : 0.7;
    agent.wobble = Math.max(0.14, agent.wobble * 0.93 + Math.min(maxWob, speed * 0.02));

    if (!agent.waveActive && Math.sin(now * 0.00065) > 0.996) triggerCausticWave();
    if (agent.waveActive) {
      agent.waveProgress += 0.016;
      if (agent.waveProgress >= 1.0) { agent.waveActive = false; agent.waveProgress = 0; }
    }

    const greeter = document.getElementById("lgGreeter");
    if (greeter) {
      greeter.style.setProperty("--k", agent.scale.toFixed(3));
      greeter.style.transform = `translate3d(${agent.x.toFixed(1)}px, ${agent.y.toFixed(1)}px, 0)`;

      if (agent.semiAmount > 0.22) {
        greeter.setAttribute("data-semi-mode", "true");
      } else {
        greeter.removeAttribute("data-semi-mode");
      }
      if (agent.semiMode === "footer") {
        greeter.setAttribute("data-footer-mode", "true");
      } else {
        greeter.removeAttribute("data-footer-mode");
      }

      // Clip only the hero dome at its floor; footer Lumi remains a full orb.
      const boxH = 120 * agent.scale;
      if (clipFloorY !== null && (agent.y + boxH + 42 * agent.scale) > clipFloorY) {
        const bottomInsetPx = (agent.y + boxH) - clipFloorY;
        greeter.style.clipPath = `inset(-220px -220px ${bottomInsetPx.toFixed(1)}px -220px)`;
      } else {
        greeter.style.clipPath = "none";
      }
    }

    // Expressive cursor-tracking eyes (raised only during the hero dome state).
    const face = document.getElementById("lgFaceSvg");
    const eyesNormal = document.getElementById("lgEyesNormal");
    const eyesHappy = document.getElementById("lgEyesHappy");
    if (face && eyesNormal && eyesHappy) {
      const rPx = 60 * agent.scale;
      let focusX = agent.pointerX;
      let focusY = agent.pointerY;
      if (agent.searchingBar && searchBox) {
        const sr = searchBox.getBoundingClientRect();
        focusX = sr.left + sr.width * 0.45;
        focusY = sr.top + sr.height * 0.4;
      }
      const eyeWorldY = agent.y + rPx - (17 * agent.semiAmount * agent.scale);
      const lookDx = Math.max(-1, Math.min(1, (focusX - (agent.x + rPx)) / 240));
      const lookDy = Math.max(-1, Math.min(1, (focusY - eyeWorldY) / 210));
      const breatheY = Math.sin(now * 0.0032) * 1.1;
      const domeEyeLift = -16.5 * agent.semiAmount;
      const trackRangeX = 7.5 + 5.5 * agent.semiAmount;
      const trackRangeY = 5.5 + 2.8 * agent.semiAmount;

      face.style.opacity = (agent.inLensSection && speed > 0.8) ? "0.72" : "0.97";

      if (now < agent.happySquintUntil) {
        eyesNormal.style.display = "none";
        eyesHappy.style.display = "block";
      } else {
        eyesNormal.style.display = "block";
        eyesHappy.style.display = "none";
        if (now > agent.nextBlinkAt) {
          agent.blinkUntil = now + 130;
          agent.nextBlinkAt = now + 2900 + Math.random() * 2500;
        }
        eyesNormal.setAttribute("transform", `scale(1, ${now < agent.blinkUntil ? 0.12 : 1.0})`);
      }
      face.style.transform = `translate(${(lookDx * trackRangeX).toFixed(1)}px, ${(domeEyeLift + lookDy * trackRangeY + breatheY).toFixed(1)}px)`;
    }

    // Render 420x420 Retina HD WebGL Liquid Glass Shader!
    if (gl && glProg) {
      updateBackdropSnapshot();
      gl.viewport(0, 0, 420, 420);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.useProgram(glProg);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, glBackTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, backSnapCanvas);

      gl.uniform1i(glUniforms.u_back, 0);
      gl.uniform1f(glUniforms.u_time, now * 0.001);
      gl.uniform1f(glUniforms.u_wave, agent.waveProgress);
      gl.uniform2f(glUniforms.u_squish, agent.squishX, agent.squishY);
      gl.uniform1f(glUniforms.u_wobble, agent.wobble);
      gl.uniform1f(glUniforms.u_lensMode, agent.lensBlend);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    renderToysCanvas();
    requestAnimationFrame(tickAgent);
  }

  window.addEventListener("DOMContentLoaded", () => {
    mountAgentDOM();
    initWebGLGlass();

    // Start directly as the Giant Hero Semicircle if loaded at top of page!
    const heroEl = document.getElementById("section-hero");
    if (heroEl && window.scrollY < 40) {
      const hr = heroEl.getBoundingClientRect();
      const initScale = Math.min(3.45, Math.max(2.35, (hr.width * 0.38) / 120));
      const diam = 120 * initScale;
      agent.scale = agent.targetScale = initScale;
      agent.x = agent.targetX = hr.left + hr.width * 0.5 - diam * 0.5;
      agent.y = agent.targetY = hr.bottom - diam * 0.50;
      agent.semiMode = "hero";
      agent.semiAmount = 1.0;
    } else {
      const seat = document.getElementById("lgRoomSeat");
      if (seat) {
        const r = seat.getBoundingClientRect();
        if (r.width > 0) {
          const rPx = 60 * 0.54;
          agent.x = r.left + r.width * 0.5 - rPx;
          agent.y = r.top + r.height * 0.5 - rPx;
        }
      }
    }

    requestAnimationFrame(tickAgent);
  });
})();

