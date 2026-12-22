/**
 * panel-a.js — Panel A: Postulados de Einstein, Simultaneidad Relativa y Composición de Velocidades en 3D
 *
 * 1. Simulación 3D del Experimento del Vagón de Einstein (Three.js):
 *    - Modo 1: 💡 Destello de Luz (Simultaneidad Relativa):
 *        Pulsos de luz a rapidez c hacia detectores A (trasero) y B (delantero).
 *    - Modo 2: 🚀 Disparar Sonda u' (Composición de Velocidades 3D):
 *        El vagón viaja a v = βc y dispara una sonda a u'. Se visualizan las velocidades
 *        vectoriales y se compara la trayectoria real de Einstein (u < c) con la fantasía clásica de Galileo (u' + v > c).
 *
 * 2. Sistemas de Referencia Inerciales (SRI):
 *    - 🏢 Sistema S: Andén en reposo (Relojes sincronizados t). El vagón pasa a +βc con contracción de Lorentz (1/γ).
 *        La luz viaja a c respecto al andén; el impacto A ocurre en t_A = 0.50 s y el B en t_B = 2.00 s (Δt = 1.50 s).
 *    - 🚀 Sistema S': Vagón en reposo co-móvil (Reloj propio t'). El andén retrocede a -βc (Principio de Relatividad).
 *        La luz viaja a c respecto a la cabina; ambos impactos ocurren a la vez en t' = 1.00 s (Δt' = 0.00 s).
 *
 * 3. Calculadora interactiva de suma de velocidades (Galileo vs Lorentz) con escala calibrada.
 *
 * Dependencias: js/lib/three.min.js, js/lib/OrbitControls.js, js/physics/lorentz.js
 */

(function () {
  'use strict';

  /* ══════════════════════════════════════════════════════════
     CONSTANTES FÍSICAS Y DE ESCALA 3D
  ══════════════════════════════════════════════════════════ */
  const L0 = 6.0;              // Semilongitud propia del vagón en reposo (unidades 3D)
  const L0_PHYS = 1.0;         // Semilongitud propia física (1.00 s-luz, con c = 1 s-luz/s)
  const T_EMIT = 1.0;          // Tiempo propio de impacto en K' (segundos)
  const SPEED_C = L0 / T_EMIT; // Rapidez de la luz en escena 3D (6.0 u/s)
  const Y_BEAM = 2.15;         // Altura común de bombilla, detectores, fotones y sonda
  const SECONDS_REAL = 4.0;    // Duración de la animación en segundos reales

  const bondik = (β) => Math.sqrt((1 + β) / (1 - β));

  /* ══════════════════════════════════════════════════════════
     ESTADO
  ══════════════════════════════════════════════════════════ */
  let state = {
    beta:       0.60,
    probeU:     0.50,         // velocidad propia de la sonda en S' (u')
    expMode:    'flash',      // 'flash' | 'probe'
    camMode:    's',          // 's' | 'sp'
    running:    false,
    paused:     false,
    timeReal:   0,            // tiempo en segundos reales
    lastStamp:  0,
    animReqId:  null,
  };

  /* ══════════════════════════════════════════════════════════
     DOM ELEMENTS
  ══════════════════════════════════════════════════════════ */
  const container        = document.getElementById('viewport-3d');
  const btnExpFlash      = document.getElementById('btn-exp-flash');
  const btnExpProbe      = document.getElementById('btn-exp-probe');
  const btnCamS          = document.getElementById('btn-cam-s');
  const btnCamSp         = document.getElementById('btn-cam-sp');
  const hudCamLabel      = document.getElementById('hud-cam-label');
  const hudCamIcon       = document.getElementById('hud-cam-icon');
  const hudCamName       = document.getElementById('hud-cam-name');
  const hudHint          = document.getElementById('hud-hint');
  const hudClock         = document.getElementById('hud-clock');
  const hudLegend        = document.getElementById('hud-legend');

  const sliderEl         = document.getElementById('speed-slider');
  const betaRd           = document.getElementById('beta-readout');
  const gammaVal         = document.getElementById('gamma-val');
  const kReadout         = document.getElementById('k-readout');
  const probeControlWrap = document.getElementById('probe-control-wrap');
  const probeUSlider     = document.getElementById('probe-u-slider');
  const probeUReadout    = document.getElementById('probe-u-readout');

  const btnPlay          = document.getElementById('btn-play');
  const btnPause         = document.getElementById('btn-pause');
  const btnReset         = document.getElementById('btn-reset');
  const presetsBetaEl    = document.getElementById('presets-a-beta');
  const presetsUEl       = document.getElementById('presets-a-u');

  // Tarjetas de lectura
  const obsSpA           = document.getElementById('obs-sp-a');
  const obsSpB           = document.getElementById('obs-sp-b');
  const obsSpDt          = document.getElementById('obs-sp-dt');
  const obsSpVerd        = document.getElementById('obs-sp-verdict');
  const badgeSp          = document.getElementById('badge-sp');

  const obsSA            = document.getElementById('obs-s-a');
  const obsSB            = document.getElementById('obs-s-b');
  const obsSDt           = document.getElementById('obs-s-dt');
  const obsSVerd         = document.getElementById('obs-s-verdict');
  const badgeS           = document.getElementById('badge-s');

  // Tarjetas de suma de velocidades (Galileo vs. Lorentz)
  const vaddG            = document.getElementById('vadd-galileo');
  const vaddL            = document.getElementById('vadd-lorentz');
  const vaddBarG         = document.getElementById('vadd-bar-g');
  const vaddBarL         = document.getElementById('vadd-bar-l');
  const vaddGWarn        = document.getElementById('vadd-g-warn');
  const vaddLNote        = document.getElementById('vadd-l-note');

  /* ══════════════════════════════════════════════════════════
     THREE.JS ENGINE SETUP
  ══════════════════════════════════════════════════════════ */
  let scene, camera, renderer, controls;
  let initialized = false;
  let platformGroup, wagonGroup, bulbMesh, bulbLight;
  let detectorAMesh, detectorBMesh, shockwaveA, shockwaveB;
  let labelDetA, labelDetB, labelEmitO, labelEvP, labelEvQ;
  let pulseLeftMesh, pulseRightMesh, laserBeamLeft, laserBeamRight;
  let probeMesh, galileoGhostMesh, galileoLaser, probeLaser, refLightMesh, refLightBeam;
  let labelProbeEin, labelProbeGal, labelProbeLuz;
  let observerSGroup, starfield;
  let emitMarker, eventMarkerA, eventRingA, eventMarkerB, eventRingB;

  function createLabelSprite(text, colorHex, bgRgba) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 96;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Cápsula de fondo
    ctx.fillStyle = bgRgba || 'rgba(9, 17, 30, 0.82)';
    ctx.strokeStyle = colorHex || '#4f9eff';
    ctx.lineWidth = 4;
    const r = 18;
    const x = 16, y = 16, w = 224, h = 64;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = colorHex || '#e2e8f0';
    ctx.font = 'bold 34px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 2);

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(2.4, 0.9, 1);
    return sprite;
  }

  function initThree() {
    if (!container || initialized) return;
    initialized = true;

    // Escena
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060b14);
    scene.fog = new THREE.FogExp2(0x060b14, 0.009);

    // Renderer
    const w = container.clientWidth || 800;
    const h = container.clientHeight || 440;
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    container.appendChild(renderer.domElement);

    // Cámara
    camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 500);
    camera.position.set(12, 10, 22);

    // OrbitControls
    if (window.THREE && THREE.OrbitControls) {
      controls = new THREE.OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.maxDistance = 90;
      controls.minDistance = 2;
      controls.target.set(6, 1.5, 0);
      controls.enabled = true;
    }

    // Iluminación
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0x4f9eff, 1.1);
    dirLight.position.set(20, 25, 20);
    scene.add(dirLight);

    const dirLight2 = new THREE.DirectionalLight(0xa78bfa, 0.5);
    dirLight2.position.set(-20, 10, -20);
    scene.add(dirLight2);

    // ── Entorno: Vías, Andén y Estrellas ──────────────────
    buildStarfield();
    buildRailwayAndPlatform();

    // ── El Vagón de Einstein (S') ─────────────────────────
    buildWagon();

    // ── Pulsos de Luz y Sonda Proyectil ───────────────────
    buildLightPulses();
    buildProbeElements();

    // Modo inicial
    setCameraMode('s');
    setExperimentMode('flash');

    // Resize listener
    window.addEventListener('resize', onWindowResize);

    // Render loop
    requestAnimationFrame(renderLoop);
  }

  function onWindowResize() {
    if (!container || !renderer || !camera) return;
    const w = container.clientWidth;
    const h = container.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  /* ══════════════════════════════════════════════════════════
     CONSTRUCCIÓN DEL ESCENARIO 3D
  ══════════════════════════════════════════════════════════ */
  function buildStarfield() {
    const starGeo = new THREE.BufferGeometry();
    const count = 500;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i += 3) {
      pos[i]     = (Math.random() - 0.5) * 200;
      pos[i + 1] = Math.random() * 80 + 5;
      pos[i + 2] = (Math.random() - 0.5) * 200;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.9,
      transparent: true,
      opacity: 0.5,
    });
    starfield = new THREE.Points(starGeo, starMat);
    scene.add(starfield);
  }

  function buildRailwayAndPlatform() {
    platformGroup = new THREE.Group();

    // 1. Suelo de balasto y grilla (extendido para β altos)
    const groundGeo = new THREE.PlaneGeometry(260, 70);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.9,
      metalness: 0.1,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(50, -0.05, 0);
    platformGroup.add(ground);

    // 2. Rieles de acero a lo largo de X
    const railMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.2 });
    const railGeo = new THREE.BoxGeometry(260, 0.2, 0.15);

    const railLeft = new THREE.Mesh(railGeo, railMat);
    railLeft.position.set(50, 0.15, -1.1);
    platformGroup.add(railLeft);

    const railRight = new THREE.Mesh(railGeo, railMat);
    railRight.position.set(50, 0.15, 1.1);
    platformGroup.add(railRight);

    // Traviesas de madera entre los rieles
    const tieMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 });
    const tieGeo = new THREE.BoxGeometry(0.5, 0.15, 2.8);
    for (let x = -75; x <= 175; x += 2.0) {
      const tie = new THREE.Mesh(tieGeo, tieMat);
      tie.position.set(x, 0.08, 0);
      platformGroup.add(tie);
    }

    // 3. Andén de la Estación (Plataforma elevada a la derecha de las vías)
    const platGeo = new THREE.BoxGeometry(260, 0.6, 6);
    const platMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
    const platform = new THREE.Mesh(platGeo, platMat);
    platform.position.set(50, 0.3, 4.6);
    platformGroup.add(platform);

    // Línea de seguridad amarilla del andén
    const lineGeo = new THREE.BoxGeometry(260, 0.02, 0.15);
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
    const safeLine = new THREE.Mesh(lineGeo, lineMat);
    safeLine.position.set(50, 0.61, 1.9);
    platformGroup.add(safeLine);

    // 4. Farolas en el fondo del andén (z = 7.2)
    const lampMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.6 });
    for (let lx = -50; lx <= 150; lx += 25) {
      const poleGeo = new THREE.CylinderGeometry(0.08, 0.1, 4.5, 12);
      const pole = new THREE.Mesh(poleGeo, lampMat);
      pole.position.set(lx, 2.5, 7.2);
      platformGroup.add(pole);

      const lampHeadGeo = new THREE.SphereGeometry(0.35, 16, 12);
      const lampHeadMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
      const lampHead = new THREE.Mesh(lampHeadGeo, lampHeadMat);
      lampHead.position.set(lx, 4.8, 7.2);
      platformGroup.add(lampHead);
    }

    // 5. Observador S en el Andén (Parado en x = 0)
    observerSGroup = new THREE.Group();
    const headGeo = new THREE.SphereGeometry(0.3, 16, 16);
    const headMat = new THREE.MeshStandardMaterial({ color: 0x4f9eff });
    const head = new THREE.Mesh(headGeo, headMat);
    head.position.y = 1.9;
    observerSGroup.add(head);

    const bodyGeo = new THREE.CylinderGeometry(0.2, 0.25, 0.9, 12);
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8 });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = 1.25;
    observerSGroup.add(body);

    const legMat = new THREE.MeshStandardMaterial({ color: 0x0f172a });
    const legGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.7, 8);
    const legL = new THREE.Mesh(legGeo, legMat);
    legL.position.set(-0.12, 0.45, 0);
    observerSGroup.add(legL);
    const legR = new THREE.Mesh(legGeo, legMat);
    legR.position.set(0.12, 0.45, 0);
    observerSGroup.add(legR);

    observerSGroup.position.set(0, 0.6, 3.2);
    platformGroup.add(observerSGroup);

    // 6. Marcador vertical de emisión en el andén (x = 0)
    const markerGeo = new THREE.CylinderGeometry(0.03, 0.03, 5.2, 8);
    const markerMat = new THREE.MeshBasicMaterial({ color: 0x4f9eff, transparent: true, opacity: 0.55 });
    emitMarker = new THREE.Mesh(markerGeo, markerMat);
    emitMarker.position.set(0, 2.6, 0);
    platformGroup.add(emitMarker);

    labelEmitO = createLabelSprite('O (x=0)', '#60a5fa');
    labelEmitO.position.set(0, 5.6, 0);
    platformGroup.add(labelEmitO);

    // 7. Marcadores de Eventos de Impacto en el Andén (Espacio-Tiempo fijo en K)
    const evMarkerGeo = new THREE.CylinderGeometry(0.04, 0.04, 4.8, 8);
    const evRingGeo   = new THREE.RingGeometry(0.3, 0.65, 24);
    evRingGeo.rotateX(-Math.PI / 2);

    // Evento P (Impacto Trasero en x_P)
    const matA = new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0 });
    eventMarkerA = new THREE.Mesh(evMarkerGeo, matA);
    eventMarkerA.position.set(0, 2.4, 0);
    platformGroup.add(eventMarkerA);

    const ringMatA = new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0, side: THREE.DoubleSide });
    eventRingA = new THREE.Mesh(evRingGeo, ringMatA);
    eventRingA.position.set(0, 0.62, 1.9);
    platformGroup.add(eventRingA);

    labelEvP = createLabelSprite('Evento P', '#34d399');
    labelEvP.position.set(0, 5.2, 0);
    labelEvP.visible = false;
    platformGroup.add(labelEvP);

    // Evento Q (Impacto Delantero en x_Q)
    const matB = new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0 });
    eventMarkerB = new THREE.Mesh(evMarkerGeo, matB);
    eventMarkerB.position.set(0, 2.4, 0);
    platformGroup.add(eventMarkerB);

    const ringMatB = new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0, side: THREE.DoubleSide });
    eventRingB = new THREE.Mesh(evRingGeo, ringMatB);
    eventRingB.position.set(0, 0.62, 1.9);
    platformGroup.add(eventRingB);

    labelEvQ = createLabelSprite('Evento Q', '#fbbf24');
    labelEvQ.position.set(0, 5.2, 0);
    labelEvQ.visible = false;
    platformGroup.add(labelEvQ);

    scene.add(platformGroup);
  }

  function buildWagon() {
    wagonGroup = new THREE.Group();

    const wLen = L0 * 2; // 12.0 unidades
    const wWid = 2.2;
    const wHgt = 2.4;

    // 1. Suelo y chasis del vagón
    const floorGeo = new THREE.BoxGeometry(wLen, 0.25, wWid);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.3 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.position.y = 0.5;
    wagonGroup.add(floor);

    // 2. Techo del vagón
    const roofGeo = new THREE.BoxGeometry(wLen, 0.2, wWid);
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x6d28d9, metalness: 0.7, roughness: 0.25 });
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.position.y = 0.5 + wHgt;
    wagonGroup.add(roof);

    // 3. Paredes delanteras y traseras sólidas
    const endWallGeo = new THREE.BoxGeometry(0.25, wHgt, wWid);
    const endWallMat = new THREE.MeshStandardMaterial({ color: 0x4c1d95, metalness: 0.5, roughness: 0.4 });

    const rearWall = new THREE.Mesh(endWallGeo, endWallMat);
    rearWall.position.set(-L0 + 0.125, 0.5 + wHgt / 2, 0);
    wagonGroup.add(rearWall);

    const frontWall = new THREE.Mesh(endWallGeo, endWallMat);
    frontWall.position.set(L0 - 0.125, 0.5 + wHgt / 2, 0);
    wagonGroup.add(frontWall);

    // 4. Paredes laterales de CRISTAL TRANSPARENTE
    const glassGeo = new THREE.BoxGeometry(wLen - 0.5, wHgt - 0.2, 0.08);
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.22,
      roughness: 0.1,
      metalness: 0.2,
      depthWrite: false,
    });

    const glassFront = new THREE.Mesh(glassGeo, glassMat);
    glassFront.position.set(0, 0.5 + wHgt / 2, wWid / 2 - 0.04);
    wagonGroup.add(glassFront);

    const glassBack = new THREE.Mesh(glassGeo, glassMat);
    glassBack.position.set(0, 0.5 + wHgt / 2, -wWid / 2 + 0.04);
    wagonGroup.add(glassBack);

    // Pilares
    const pillarGeo = new THREE.BoxGeometry(0.15, wHgt, 0.1);
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x6d28d9 });
    for (let px = -L0 + 2.4; px <= L0 - 2.4; px += 2.4) {
      const pFront = new THREE.Mesh(pillarGeo, pillarMat);
      pFront.position.set(px, 0.5 + wHgt / 2, wWid / 2);
      wagonGroup.add(pFront);

      const pBack = new THREE.Mesh(pillarGeo, pillarMat);
      pBack.position.set(px, 0.5 + wHgt / 2, -wWid / 2);
      wagonGroup.add(pBack);
    }

    // 5. Pasajero S' en el centro
    const seatGeo = new THREE.BoxGeometry(0.8, 0.5, 0.8);
    const seatMat = new THREE.MeshStandardMaterial({ color: 0x1e293b });
    const seat = new THREE.Mesh(seatGeo, seatMat);
    seat.position.set(0, 0.85, 0);
    wagonGroup.add(seat);

    const passHead = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 16), new THREE.MeshStandardMaterial({ color: 0xa78bfa }));
    passHead.position.set(0, 1.8, 0);
    wagonGroup.add(passHead);

    const passBody = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.65, 12), new THREE.MeshStandardMaterial({ color: 0x7c3aed }));
    passBody.position.set(0, 1.35, 0);
    wagonGroup.add(passBody);

    // 6. Bombilla de Flash (alineada a la misma altura Y_BEAM que los detectores y pulsos)
    const bulbGeo = new THREE.SphereGeometry(0.22, 16, 16);
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0x64748b });
    bulbMesh = new THREE.Mesh(bulbGeo, bulbMat);
    bulbMesh.position.set(0, Y_BEAM, 0);
    wagonGroup.add(bulbMesh);

    bulbLight = new THREE.PointLight(0xfde047, 0, 15);
    bulbLight.position.set(0, Y_BEAM, 0);
    wagonGroup.add(bulbLight);

    // 7. Detector A (Trasero, evento P, cara interior calibrada en -L0)
    const detGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.15, 16);
    detGeo.rotateZ(Math.PI / 2);
    const detAMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    detectorAMesh = new THREE.Mesh(detGeo, detAMat);
    detectorAMesh.position.set(-L0 + 0.1, Y_BEAM, 0);
    wagonGroup.add(detectorAMesh);

    const shockGeo = new THREE.RingGeometry(0.38, 0.58, 24);
    shockGeo.rotateY(Math.PI / 2);
    const shockMat = new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0, side: THREE.DoubleSide });
    shockwaveA = new THREE.Mesh(shockGeo, shockMat);
    shockwaveA.position.set(-L0 + 0.15, Y_BEAM, 0);
    wagonGroup.add(shockwaveA);

    labelDetA = createLabelSprite('Det. A (P)', '#34d399');
    labelDetA.position.set(-L0 + 0.4, 3.65, 0);
    wagonGroup.add(labelDetA);

    // 8. Detector B (Delantero, evento Q, cara interior calibrada en +L0)
    const detBMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    detectorBMesh = new THREE.Mesh(detGeo, detBMat);
    detectorBMesh.position.set(L0 - 0.1, Y_BEAM, 0);
    wagonGroup.add(detectorBMesh);

    shockwaveB = new THREE.Mesh(shockGeo, shockMat.clone());
    shockwaveB.position.set(L0 - 0.15, Y_BEAM, 0);
    wagonGroup.add(shockwaveB);

    labelDetB = createLabelSprite('Det. B (Q)', '#fbbf24');
    labelDetB.position.set(L0 - 0.4, 3.65, 0);
    wagonGroup.add(labelDetB);

    // 9. Ruedas
    const wheelGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.18, 16);
    wheelGeo.rotateX(Math.PI / 2);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.8 });

    [-L0 + 1.2, -L0 + 2.6, L0 - 2.6, L0 - 1.2].forEach(wx => {
      const wL = new THREE.Mesh(wheelGeo, wheelMat);
      wL.position.set(wx, 0.35, -1.1);
      wagonGroup.add(wL);

      const wR = new THREE.Mesh(wheelGeo, wheelMat);
      wR.position.set(wx, 0.35, 1.1);
      wagonGroup.add(wR);
    });

    wagonGroup.position.set(0, 0, 0);
    scene.add(wagonGroup);
  }

  function buildLightPulses() {
    const pGeo = new THREE.SphereGeometry(0.2, 16, 16);
    const pMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });

    pulseLeftMesh = new THREE.Mesh(pGeo, pMat);
    pulseLeftMesh.visible = false;
    scene.add(pulseLeftMesh);

    // Geometría del rayo láser pre-rotada al eje X: longitud inicial = 1 unidad a lo largo de X
    const beamGeoL = new THREE.CylinderGeometry(0.04, 0.04, 1, 8);
    beamGeoL.rotateZ(Math.PI / 2);
    const beamMat = new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.65 });

    laserBeamLeft = new THREE.Mesh(beamGeoL, beamMat);
    laserBeamLeft.visible = false;
    scene.add(laserBeamLeft);

    pulseRightMesh = new THREE.Mesh(pGeo, pMat.clone());
    pulseRightMesh.visible = false;
    scene.add(pulseRightMesh);

    laserBeamRight = new THREE.Mesh(beamGeoL, beamMat.clone());
    laserBeamRight.visible = false;
    scene.add(laserBeamRight);
  }

  function buildProbeElements() {
    // Sonda de plasma relativista (Einstein)
    const probeGeo = new THREE.ConeGeometry(0.3, 0.9, 16);
    probeGeo.rotateZ(-Math.PI / 2);
    const probeMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
    probeMesh = new THREE.Mesh(probeGeo, probeMat);
    probeMesh.visible = false;
    scene.add(probeMesh);

    // Trazador láser de la sonda (pre-rotado en X)
    const pBeamGeo = new THREE.CylinderGeometry(0.05, 0.05, 1, 8);
    pBeamGeo.rotateZ(Math.PI / 2);
    const pBeamMat = new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.6 });
    probeLaser = new THREE.Mesh(pBeamGeo, pBeamMat);
    probeLaser.visible = false;
    scene.add(probeLaser);

    // Marcador clásico de Galileo (u' + v): cono rojo brillante + estela láser roja
    const ghostGeo = new THREE.ConeGeometry(0.32, 0.95, 16);
    ghostGeo.rotateZ(-Math.PI / 2);
    const ghostMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.92 });
    galileoGhostMesh = new THREE.Mesh(ghostGeo, ghostMat);
    galileoGhostMesh.visible = false;
    scene.add(galileoGhostMesh);

    const gBeamGeo = new THREE.CylinderGeometry(0.05, 0.05, 1, 8);
    gBeamGeo.rotateZ(Math.PI / 2);
    const gBeamMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.7 });
    galileoLaser = new THREE.Mesh(gBeamGeo, gBeamMat);
    galileoLaser.visible = false;
    scene.add(galileoLaser);

    // Pulso de luz de referencia (c) en modo sonda para evidenciar que Galileo > c y Einstein < c
    const refGeo = new THREE.SphereGeometry(0.22, 16, 16);
    const refMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
    refLightMesh = new THREE.Mesh(refGeo, refMat);
    refLightMesh.visible = false;
    scene.add(refLightMesh);

    const refBeamGeo = new THREE.CylinderGeometry(0.04, 0.04, 1, 8);
    refBeamGeo.rotateZ(Math.PI / 2);
    const refBeamMat = new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.55 });
    refLightBeam = new THREE.Mesh(refBeamGeo, refBeamMat);
    refLightBeam.visible = false;
    scene.add(refLightBeam);

    // Etiquetas 3D dinámicas para Modo 2 (Einstein, Galileo, Luz)
    labelProbeGal = createLabelSprite('Galileo (u\'+v)', '#f43f5e');
    labelProbeGal.visible = false;
    scene.add(labelProbeGal);

    labelProbeEin = createLabelSprite('Einstein (u<c)', '#34d399');
    labelProbeEin.visible = false;
    scene.add(labelProbeEin);

    labelProbeLuz = createLabelSprite('Luz (c)', '#fde047');
    labelProbeLuz.visible = false;
    scene.add(labelProbeLuz);
  }

  /* ══════════════════════════════════════════════════════════
     ACTUALIZACIÓN FÍSICA Y RENDER LOOP (60 FPS)
  ══════════════════════════════════════════════════════════ */
  function renderLoop(timestamp) {
    state.animReqId = requestAnimationFrame(renderLoop);

    if (!state.lastStamp) state.lastStamp = timestamp;
    const delta = (timestamp - state.lastStamp) / 1000;
    state.lastStamp = timestamp;

    if (state.running && !state.paused) {
      state.timeReal += delta;
      if (state.timeReal >= SECONDS_REAL) {
        state.timeReal = SECONDS_REAL;
        state.running  = false;
        state.paused   = false;
        btnPlay.disabled = false;
        btnPlay.innerHTML = (state.expMode === 'flash') ? '<span class="btn-icon">▶</span> Emitir de nuevo' : '<span class="btn-icon">▶</span> Disparar de nuevo';
        btnPause.disabled = true;
        btnPause.innerHTML = '<span class="btn-icon">⏸</span> Pausar';
      }
    }

    updatePhysics();
    updateCamera();
    updateReadouts();

    if (controls && controls.enabled) {
      controls.update();
    }

    renderer.render(scene, camera);
  }

  function updatePhysics() {
    const β = state.beta;
    const k = bondik(β);
    const γ = Lorentz.gamma(β);
    const vWagon = β * SPEED_C;

    // Tiempos físicos máximos según el modo y sistema de referencia activo
    // En Modo 1 (K): hasta t_Q = k * T_EMIT con margen; en Modo 2 (Sonda): 1.60 s para encuadre nítido de las 3 trayectorias
    const maxSimTimeS  = (state.expMode === 'probe') ? 1.60 : Math.max(k * 1.25, 2.4);
    const maxSimTimeSp = (state.expMode === 'probe') ? 1.60 : 1.30;

    const isSystemS = (state.camMode === 's');
    const simTime   = isSystemS
      ? (state.timeReal / SECONDS_REAL) * maxSimTimeS
      : (state.timeReal / SECONDS_REAL) * maxSimTimeSp;

    const hasEmitted = (state.timeReal > 0.001);
    const wagonX = vWagon * simTime;

    // ── GESTIÓN DE SISTEMAS INERCIALES (Principio de Relatividad) ──
    if (isSystemS) {
      // Sistema K (Andén en reposo):
      // El andén está inmóvil en el origen; el vagón avanza a +v con contracción de Lorentz (L = L₀/γ)
      if (platformGroup) platformGroup.position.set(0, 0, 0);
      if (wagonGroup) {
        wagonGroup.position.set(wagonX, 0, 0);
        wagonGroup.scale.set(1.0 / γ, 1.0, 1.0);
      }
      // Compensar escala horizontal de las etiquetas del vagón para que el texto no se deforme
      if (labelDetA) labelDetA.scale.set(2.4 * γ, 0.9, 1);
      if (labelDetB) labelDetB.scale.set(2.4 * γ, 0.9, 1);
    } else {
      // Sistema K' (Vagón en reposo propio):
      // El vagón está en reposo con su longitud propia L₀ (escala 1.0).
      // El andén y las vías se desplazan hacia atrás a velocidad -v (Efecto ventanilla del tren)
      if (wagonGroup) {
        wagonGroup.position.set(0, 0, 0);
        wagonGroup.scale.set(1.0, 1.0, 1.0);
      }
      if (labelDetA) labelDetA.scale.set(2.4, 0.9, 1);
      if (labelDetB) labelDetB.scale.set(2.4, 0.9, 1);
      if (platformGroup) platformGroup.position.set(-wagonX, 0, 0);
    }

    // Reloj HUD en vivo
    if (hudClock) {
      hudClock.textContent = isSystemS
        ? `⏱ Reloj K (Andén): t = ${simTime.toFixed(2)} s`
        : `⏱ Reloj K' (Vagón): t' = ${simTime.toFixed(2)} s`;
    }

    // ── 1. MODO DESTELLO DE LUZ (Simultaneidad) ───────────
    if (state.expMode === 'flash') {
      if (labelDetA) labelDetA.visible = true;
      if (labelDetB) labelDetB.visible = true;
      if (probeMesh) probeMesh.visible = false;
      if (probeLaser) probeLaser.visible = false;
      if (galileoGhostMesh) galileoGhostMesh.visible = false;
      if (galileoLaser) galileoLaser.visible = false;
      if (refLightMesh) refLightMesh.visible = false;
      if (refLightBeam) refLightBeam.visible = false;
      if (labelProbeEin) labelProbeEin.visible = false;
      if (labelProbeGal) labelProbeGal.visible = false;
      if (labelProbeLuz) labelProbeLuz.visible = false;

      // Destello de la bombilla central
      if (bulbMesh && bulbLight) {
        if (hasEmitted && simTime < 0.35) {
          bulbMesh.material.color.setHex(0xfde047);
          bulbLight.intensity = Math.max(0, 4 - simTime * 10);
        } else if (hasEmitted) {
          bulbMesh.material.color.setHex(0xfef08a);
          bulbLight.intensity = 0.4;
        } else {
          bulbMesh.material.color.setHex(0x64748b);
          bulbLight.intensity = 0;
        }
      }

      const tImpactSA = T_EMIT / k;     // Trasero en S: llega antes (ej: 0.50 s a 0.60c)
      const tImpactSB = T_EMIT * k;     // Delantero en S: llega después (ej: 2.00 s a 0.60c)
      const xA_S      = -SPEED_C * tImpactSA; // Posición de impacto A en el andén (S)
      const xB_S      = +SPEED_C * tImpactSB; // Posición de impacto B en el andén (S)

      const isHitA = isSystemS ? (simTime >= tImpactSA) : (simTime >= T_EMIT);
      const isHitB = isSystemS ? (simTime >= tImpactSB) : (simTime >= T_EMIT);

      // Estado de los detectores en el vagón
      if (detectorAMesh) {
        detectorAMesh.material.color.setHex(isHitA ? 0x34d399 : 0xef4444);
        if (shockwaveA) {
          const tHit = isSystemS ? tImpactSA : T_EMIT;
          shockwaveA.material.opacity = isHitA ? Math.max(0, 1 - (simTime - tHit) * 1.5) : 0;
          const s = 1 + (simTime - tHit) * 2;
          shockwaveA.scale.set(s, s, s);
        }
      }
      if (detectorBMesh) {
        detectorBMesh.material.color.setHex(isHitB ? 0x34d399 : 0xef4444);
        if (shockwaveB) {
          const tHit = isSystemS ? tImpactSB : T_EMIT;
          shockwaveB.material.opacity = isHitB ? Math.max(0, 1 - (simTime - tHit) * 1.5) : 0;
          const s = 1 + (simTime - tHit) * 2;
          shockwaveB.scale.set(s, s, s);
        }
      }

      // Marcadores fijos de Eventos Espacio-Temporales en el Andén (P y Q de RE.pdf)
      if (eventMarkerA && eventRingA) {
        eventMarkerA.position.x = xA_S;
        eventRingA.position.x   = xA_S;
        const opA = (isSystemS && isHitA) ? 0.85 : 0;
        eventMarkerA.material.opacity = opA;
        eventRingA.material.opacity   = opA;
        if (labelEvP) {
          labelEvP.position.x = xA_S;
          labelEvP.visible = (isSystemS && isHitA);
        }
      }
      if (eventMarkerB && eventRingB) {
        eventMarkerB.position.x = xB_S;
        eventRingB.position.x   = xB_S;
        const opB = (isSystemS && isHitB) ? 0.85 : 0;
        eventMarkerB.material.opacity = opB;
        eventRingB.material.opacity   = opB;
        if (labelEvQ) {
          labelEvQ.position.x = xB_S;
          labelEvQ.visible = (isSystemS && isHitB);
        }
      }

      const yPulse = Y_BEAM;

      if (hasEmitted) {
        if (!isSystemS) {
          // ── EN S' (Vagón en reposo propio):
          // La luz recorre d = c·t' simétricamente hacia ±L₀
          const dSp = Math.min(simTime * SPEED_C, L0);
          const pLeftX  = -dSp;
          const pRightX = +dSp;

          pulseLeftMesh.visible  = true;
          pulseLeftMesh.position.set(pLeftX, yPulse, 0);

          pulseRightMesh.visible = true;
          pulseRightMesh.position.set(pRightX, yPulse, 0);

          // Rayos láser escalados longitudinalmente en X
          laserBeamLeft.visible = (dSp > 0.01);
          laserBeamLeft.position.set(-dSp / 2, yPulse, 0);
          laserBeamLeft.scale.set(Math.max(dSp, 0.001), 1, 1);

          laserBeamRight.visible = (dSp > 0.01);
          laserBeamRight.position.set(+dSp / 2, yPulse, 0);
          laserBeamRight.scale.set(Math.max(dSp, 0.001), 1, 1);

        } else {
          // ── EN S (Andén en reposo):
          // El destello se emite en x = 0 del andén en t = 0.
          // Pulso izquierdo avanza a c hasta impactar en A en xA_S
          const dLightLeft  = Math.min(simTime, tImpactSA) * SPEED_C;
          const pLeftX      = -dLightLeft;

          // Pulso derecho avanza a c hasta alcanzar a B en xB_S
          const dLightRight = Math.min(simTime, tImpactSB) * SPEED_C;
          const pRightX     = +dLightRight;

          pulseLeftMesh.visible  = true;
          pulseLeftMesh.position.set(pLeftX, yPulse, 0);

          pulseRightMesh.visible = true;
          pulseRightMesh.position.set(pRightX, yPulse, 0);

          // Rayos láser correctamente orientados y escalados en X (sin deformar el radio vertical)
          laserBeamLeft.visible = (dLightLeft > 0.01);
          laserBeamLeft.position.set(-dLightLeft / 2, yPulse, 0);
          laserBeamLeft.scale.set(Math.max(dLightLeft, 0.001), 1, 1);

          laserBeamRight.visible = (dLightRight > 0.01);
          laserBeamRight.position.set(+dLightRight / 2, yPulse, 0);
          laserBeamRight.scale.set(Math.max(dLightRight, 0.001), 1, 1);
        }
      } else {
        pulseLeftMesh.visible = pulseRightMesh.visible = false;
        laserBeamLeft.visible = laserBeamRight.visible = false;
      }

    // ── 2. MODO DISPARAR SONDA (Composición de velocidades) ─
    } else if (state.expMode === 'probe') {
      if (labelDetA) labelDetA.visible = false;
      if (labelDetB) labelDetB.visible = false;
      pulseLeftMesh.visible = pulseRightMesh.visible = false;
      laserBeamLeft.visible = laserBeamRight.visible = false;
      if (bulbLight) bulbLight.intensity = 0;
      if (eventMarkerA) eventMarkerA.material.opacity = 0;
      if (eventRingA)   eventRingA.material.opacity   = 0;
      if (eventMarkerB) eventMarkerB.material.opacity = 0;
      if (eventRingB)   eventRingB.material.opacity   = 0;
      if (labelEvP)     labelEvP.visible              = false;
      if (labelEvQ)     labelEvQ.visible              = false;

      const uPrime = state.probeU; // velocidad propia de la sonda en K'
      const v = β;

      // Velocidad resultante según Einstein: u = (u' + v) / (1 + u'v/c²)
      const uLorentz = (uPrime + v) / (1 + uPrime * v);
      // Predicción clásica de Galileo: u_gal = u' + v
      const uGalileo = uPrime + v;

      // 3 carriles despejados y claramente separados (sin chocar con el techo del vagón en y=2.9)
      const yGalileo = 3.65; // arriba del techo del vagón (100% despejado)
      const yEin     = Y_BEAM; // 2.15 (centro del vagón)
      const yLight   = 1.25;   // carril inferior de referencia a rapidez c

      if (hasEmitted) {
        // Pulso de luz de referencia a rapidez c
        const refLightDist = simTime * SPEED_C;
        if (refLightMesh && refLightBeam) {
          refLightMesh.visible = true;
          refLightMesh.position.set(refLightDist, yLight, 0);
          refLightBeam.visible = (refLightDist > 0.01);
          refLightBeam.position.set(refLightDist / 2, yLight, 0);
          refLightBeam.scale.set(Math.max(refLightDist, 0.001), 1, 1);
          if (labelProbeLuz) {
            labelProbeLuz.visible = true;
            labelProbeLuz.position.set(refLightDist + 0.4, yLight - 0.55, 0);
          }
        }

        if (!isSystemS) {
          // En K' (Vagón): la sonda se aleja del centro hacia +X a velocidad u'·c
          const probeDistSp = simTime * uPrime * SPEED_C;

          probeMesh.visible = true;
          probeMesh.position.set(probeDistSp, yEin, 0);

          probeLaser.visible = (probeDistSp > 0.01);
          probeLaser.position.set(probeDistSp / 2, yEin, 0);
          probeLaser.scale.set(Math.max(probeDistSp, 0.001), 1, 1);

          if (labelProbeEin) {
            labelProbeEin.visible = true;
            labelProbeEin.position.set(probeDistSp + 0.4, yEin + 0.65, 0);
          }
          galileoGhostMesh.visible = false;
          if (galileoLaser) galileoLaser.visible = false;
          if (labelProbeGal) labelProbeGal.visible = false;
        } else {
          // En K (Andén): Einstein avanza a uLorentz·c y Galileo a (u' + v)·c
          const probeDistS = simTime * uLorentz * SPEED_C;

          probeMesh.visible = true;
          probeMesh.position.set(probeDistS, yEin, 0);

          probeLaser.visible = (probeDistS > 0.01);
          probeLaser.position.set(probeDistS / 2, yEin, 0);
          probeLaser.scale.set(Math.max(probeDistS, 0.001), 1, 1);

          if (labelProbeEin) {
            labelProbeEin.visible = true;
            labelProbeEin.position.set(probeDistS + 0.4, yEin + 0.6, 0);
          }

          // Marcador clásico de Galileo (u' + v) con estela roja y etiqueta visible
          const galileoDist = simTime * uGalileo * SPEED_C;
          const showGal = (uGalileo > uLorentz + 0.002);
          galileoGhostMesh.visible = showGal;
          galileoGhostMesh.position.set(galileoDist, yGalileo, 0);

          if (galileoLaser) {
            galileoLaser.visible = showGal && (galileoDist > 0.01);
            galileoLaser.position.set(galileoDist / 2, yGalileo, 0);
            galileoLaser.scale.set(Math.max(galileoDist, 0.001), 1, 1);
          }
          if (labelProbeGal) {
            labelProbeGal.visible = showGal;
            labelProbeGal.position.set(galileoDist + 0.4, yGalileo + 0.72, 0);
          }
        }
      } else {
        probeMesh.visible = probeLaser.visible = galileoGhostMesh.visible = false;
        if (galileoLaser) galileoLaser.visible = false;
        if (refLightMesh) refLightMesh.visible = false;
        if (refLightBeam) refLightBeam.visible = false;
        if (labelProbeEin) labelProbeEin.visible = false;
        if (labelProbeGal) labelProbeGal.visible = false;
        if (labelProbeLuz) labelProbeLuz.visible = false;
      }
    }
  }

  /* ══════════════════════════════════════════════════════════
     SISTEMA DE CÁMARAS Y EXPERIMENTOS
  ══════════════════════════════════════════════════════════ */
  function setCameraMode(mode) {
    state.camMode = mode;

    if (btnCamS)  btnCamS.classList.toggle('active-cam', mode === 's');
    if (btnCamSp) btnCamSp.classList.toggle('active-cam', mode === 'sp');

    if (mode === 's') {
      hudCamIcon.textContent = '🏢';
      hudCamName.textContent = 'Sistema K: Andén en reposo (Relojes sincronizados de tierra: t)';
      hudCamLabel.style.borderColor = 'rgba(79, 158, 255, 0.4)';
      hudCamLabel.style.color = 'var(--color-accent)';
      hudHint.textContent = (state.expMode === 'flash')
        ? '🖱 Arrastra para rotar 360° · El vagón pasa contraído a +βc · Los impactos NO son simultáneos (t_P < t_Q)'
        : '🖱 Arrastra para rotar 360° · Cono verde (Einstein u < c) vs Luz (c) vs Cono rojo (Galileo u > c)';

      // Ajuste de encuadre según modo y β para mantener todo el recorrido visible
      if (state.expMode === 'probe') {
        const reach = Math.max((state.probeU + state.beta) * SPEED_C * 1.60, 10);
        if (controls) {
          controls.enabled = true;
          controls.target.set(reach * 0.48, 2.2, 0);
        }
        camera.position.set(reach * 0.52, 6.5, Math.max(18, reach * 1.15));
      } else {
        const kCam = bondik(state.beta);
        const xMax = Math.max(kCam * L0, 10);
        if (controls) {
          controls.enabled = true;
          controls.target.set(xMax * 0.45, 1.8, 0);
        }
        camera.position.set(xMax * 0.50 + 2, 6.5 + xMax * 0.14, Math.max(18, xMax * 1.05));
      }
    } else if (mode === 'sp') {
      hudCamIcon.textContent = '🚀';
      hudCamName.textContent = 'Sistema K\': Vagón en reposo co-móvil (Reloj propio de cabina: t\')';
      hudCamLabel.style.borderColor = 'rgba(167, 139, 250, 0.4)';
      hudCamLabel.style.color = 'var(--color-accent-2)';
      hudHint.textContent = (state.expMode === 'flash')
        ? '🖱 Arrastra para rotar 360° · El andén retrocede a -βc · Los dos pulsos recorren L₀ e impactan A LA VEZ (t\' = 1.00s)'
        : '🖱 En K\' (cabina en reposo) Galileo y Einstein coinciden en u\' · Cambia a Sistema K (Andén) para ver Galileo (u\'+v) vs Einstein';
      if (controls) {
        controls.enabled = true;
        controls.target.set(0, 1.8, 0);
      }
      camera.position.set(0, 3.6, 15);
    }

    if (hudLegend) {
      if (state.expMode === 'flash') {
        hudLegend.innerHTML = '<span><strong style="color:#fde047;">●</strong> Luz (c)</span><span><strong style="color:#34d399;">●</strong> Evento P (Det. A)</span><span><strong style="color:#fbbf24;">●</strong> Evento Q (Det. B)</span>';
      } else if (mode === 'sp') {
        hudLegend.innerHTML = '<span><strong style="color:#34d399;">▶</strong> Sonda en K\' (u\', Galileo = Einstein)</span><span><strong style="color:#fde047;">●</strong> Luz (c)</span>';
      } else {
        hudLegend.innerHTML = '<span><strong style="color:#34d399;">▶</strong> Einstein (u &lt; c)</span><span><strong style="color:#fde047;">●</strong> Referencia luz (c)</span><span><strong style="color:#f43f5e;">▶</strong> Galileo (u\'+v)</span>';
      }
    }

    updatePhysics();
    updateReadouts();
  }

  function setExperimentMode(exp) {
    state.expMode = exp;
    state.running = false;
    state.paused  = false;
    state.timeReal = 0;

    if (btnExpFlash) btnExpFlash.classList.toggle('active-exp', exp === 'flash');
    if (btnExpProbe) btnExpProbe.classList.toggle('active-exp', exp === 'probe');

    if (probeControlWrap) {
      probeControlWrap.style.display = (exp === 'probe') ? 'inline-flex' : 'none';
    }

    const secFlash = document.getElementById('section-flash-mode');
    const secProbe = document.getElementById('section-probe-mode');

    if (secFlash) secFlash.style.display = (exp === 'flash') ? 'block' : 'none';
    if (secProbe) secProbe.style.display = (exp === 'probe') ? 'block' : 'none';

    btnPlay.disabled  = false;
    btnPause.disabled = true;
    btnPause.innerHTML = '<span class="btn-icon">⏸</span> Pausar';
    if (exp === 'flash') {
      btnPlay.innerHTML = '<span class="btn-icon">▶</span> Emitir flash';
    } else {
      btnPlay.innerHTML = '<span class="btn-icon">▶</span> Disparar sonda';
      // En modo composición, mostrar por defecto desde K (Andén) donde se comparan Galileo vs. Einstein vs. Luz
      state.camMode = 's';
    }

    setCameraMode(state.camMode);
    updatePhysics();
    updateReadouts();
  }

  function updateCamera() {
    // La cámara mantiene su target estable con OrbitControls interactivo en ambos modos
  }

  /* ══════════════════════════════════════════════════════════
     ACTUALIZAR TARJETAS DE LECTURA (S y S')
  ══════════════════════════════════════════════════════════ */
  function updateReadouts() {
    const β = state.beta;
    const k = bondik(β);
    const γ = Lorentz.gamma(β);

    const maxSimTimeS  = Math.max(k * 1.25, 2.4);
    const maxSimTimeSp = 1.30;
    const isSystemS    = (state.camMode === 's');
    const simTime      = isSystemS
      ? (state.timeReal / SECONDS_REAL) * maxSimTimeS
      : (state.timeReal / SECONDS_REAL) * maxSimTimeSp;

    // ── MODO 1: DESTELLO DE LUZ ───────────────────────────
    if (state.expMode === 'flash') {
      const tImpactSpA = T_EMIT;
      const tImpactSpB = T_EMIT;
      const dtSp       = 0.00;

      const tImpactSA  = T_EMIT / k;
      const tImpactSB  = T_EMIT * k;
      const dtS        = tImpactSB - tImpactSA;
      const xP_phys    = -L0_PHYS / k;  // en s-luz (c = 1 s-luz/s → |x| = t)
      const xQ_phys    = +L0_PHYS * k;  // en s-luz

      if (state.timeReal === 0) {
        obsSpA.textContent = obsSpB.textContent = obsSpDt.textContent = '—';
        obsSA.textContent  = obsSB.textContent  = obsSDt.textContent  = '—';
        obsSpVerd.textContent = 'Pulsa "Emitir flash" para iniciar';
        obsSVerd.textContent  = 'Pulsa "Emitir flash" para iniciar';
        obsSpVerd.style.background = 'rgba(255,255,255,0.04)';
        obsSpVerd.style.color      = 'var(--color-text-dim)';
        obsSVerd.style.background  = 'rgba(255,255,255,0.04)';
        obsSVerd.style.color       = 'var(--color-text-dim)';
        badgeSp.className = 'train-status-badge waiting';
        badgeSp.textContent = 'En espera';
        badgeS.className = 'train-status-badge waiting';
        badgeS.textContent = 'En espera';
        updateTheoryCalculations();
        return;
      }

      // Progreso normalizado de la animación (0..1) para que ambas tarjetas (K' y K)
      // completen correctamente sus eventos al final del vuelo sin importar la cámara activa
      const prog = state.timeReal / SECONDS_REAL;

      // Lecturas para K' (Vagón): t' recorre 0 .. maxSimTimeSp (impacto simultáneo en t' = 1.00 s)
      const tPrimeActual = prog * maxSimTimeSp;
      const isHitSp = tPrimeActual >= T_EMIT;

      obsSpA.textContent  = isHitSp ? `${tImpactSpA.toFixed(2)} s (x' = -${L0_PHYS.toFixed(2)} s-luz)` : `en vuelo (t' = ${tPrimeActual.toFixed(2)} s)`;
      obsSpB.textContent  = isHitSp ? `${tImpactSpB.toFixed(2)} s (x' = +${L0_PHYS.toFixed(2)} s-luz)` : `en vuelo (t' = ${tPrimeActual.toFixed(2)} s)`;
      obsSpDt.textContent = isHitSp ? `${dtSp.toFixed(2)} s (Simultáneos)` : '—';

      if (isHitSp) {
        obsSpVerd.textContent = '✓ SIMULTÁNEOS: Ambos detectores impactados a t\' = 1.00 s exactos';
        obsSpVerd.style.background = 'rgba(52, 211, 153, 0.12)';
        obsSpVerd.style.color      = 'var(--color-success)';
        badgeSp.className = 'train-status-badge simultaneous';
        badgeSp.textContent = '✓ Simultáneo';
      } else {
        obsSpVerd.textContent = 'Pulsos de luz viajando hacia los detectores a rapidez c...';
        obsSpVerd.style.background = 'rgba(167, 139, 250, 0.08)';
        obsSpVerd.style.color      = 'var(--color-accent-2)';
        badgeSp.className = 'train-status-badge waiting';
        badgeSp.textContent = 'En vuelo...';
      }

      // Lecturas para K (Andén): t recorre 0 .. maxSimTimeS (evento P en 1/k y evento Q en k)
      const tSActual = prog * maxSimTimeS;
      const isHitSA = tSActual >= tImpactSA;
      const isHitSB = tSActual >= tImpactSB;

      obsSA.textContent  = isHitSA ? `${tImpactSA.toFixed(2)} s (x = ${xP_phys.toFixed(2)} s-luz)` : `en vuelo (t = ${tSActual.toFixed(2)} s)`;
      obsSB.textContent  = isHitSB ? `${tImpactSB.toFixed(2)} s (x = +${xQ_phys.toFixed(2)} s-luz)` : (isHitSA ? `persiguiendo Det. B (t = ${tSActual.toFixed(2)} s)` : `en vuelo (t = ${tSActual.toFixed(2)} s)`);
      obsSDt.textContent = isHitSB ? `${dtS.toFixed(2)} s (Δt_PQ = γ·v·d₀/c²)` : (isHitSA ? `esperando evento Q...` : '—');

      if (isHitSB) {
        obsSVerd.textContent = `⚡ NO SIMULTÁNEOS: P (Det. A) en ${tImpactSA.toFixed(2)} s y Q (Det. B) en ${tImpactSB.toFixed(2)} s (Δt = ${dtS.toFixed(2)} s)`;
        obsSVerd.style.background = 'rgba(251, 191, 36, 0.12)';
        obsSVerd.style.color      = '#fbbf24';
        badgeS.className = 'train-status-badge non-simultaneous';
        badgeS.textContent = '⚡ No simultáneo';
      } else if (isHitSA) {
        obsSVerd.textContent = `⚡ 1.er Evento P en Det. A (t_P = ${tImpactSA.toFixed(2)} s) · La luz persigue al Det. B en retirada`;
        obsSVerd.style.background = 'rgba(79, 158, 255, 0.12)';
        obsSVerd.style.color      = 'var(--color-accent)';
        badgeS.className = 'train-status-badge waiting';
        badgeS.textContent = 'Evento P ocurrido';
      } else {
        obsSVerd.textContent = 'Observando el paso del vagón y la propagación de la luz a rapidez c...';
        obsSVerd.style.background = 'rgba(79, 158, 255, 0.08)';
        obsSVerd.style.color      = 'var(--color-accent)';
        badgeS.className = 'train-status-badge waiting';
        badgeS.textContent = 'En vuelo...';
      }

    // ── MODO 2: DISPARAR SONDA (Composición) ──────────────
    } else if (state.expMode === 'probe') {
      updateVelocityAddition();
    }

    updateTheoryCalculations();
  }

  function updateTheoryCalculations() {
    const β = state.beta;
    const k = bondik(β);
    const γ = Lorentz.gamma(β);

    // Modo Simultaneidad
    const tImpactSp = T_EMIT;          // 1.00 s en S'
    const tImpactSA = T_EMIT / k;      // Trasero en S
    const tImpactSB = T_EMIT * k;      // Delantero en S
    const dtS = tImpactSB - tImpactSA;

    const calcGTa = document.getElementById('calc-g-ta');
    const calcGTb = document.getElementById('calc-g-tb');
    const calcGDt = document.getElementById('calc-g-dt');
    const calcLTa = document.getElementById('calc-l-ta');
    const calcLTb = document.getElementById('calc-l-tb');
    const calcLDt = document.getElementById('calc-l-dt');

    // Clásica — Tiempo absoluto
    if (calcGTa) calcGTa.textContent = `${tImpactSp.toFixed(2)} s (t' = t)`;
    if (calcGTb) calcGTb.textContent = `${tImpactSp.toFixed(2)} s (t' = t)`;
    if (calcGDt) calcGDt.textContent = `0.00 s (Simultaneidad Absoluta)`;

    // Einstein / Lorentz — Desfase real
    if (calcLTa) calcLTa.textContent = `${tImpactSA.toFixed(3)} s (L₀/(c·k))`;
    if (calcLTb) calcLTb.textContent = `${tImpactSB.toFixed(3)} s ((L₀/c)·k)`;
    if (calcLDt) {
      if (β < 0.005) {
        calcLDt.textContent = `0.000 s (En reposo)`;
      } else {
        calcLDt.textContent = `${dtS.toFixed(3)} s (Δt = γ·v·d₀/c²)`;
      }
    }
  }

  /* ══════════════════════════════════════════════════════════
     CONTROLES DE VELOCIDAD Y PRESETS
  ══════════════════════════════════════════════════════════ */
  function updateVelocityBar() {
    const β = state.beta;
    const γ = Lorentz.gamma(β);
    const k = bondik(β);
    if (betaRd)   betaRd.textContent   = `β = ${β.toFixed(2)}`;
    if (gammaVal) gammaVal.textContent = γ.toFixed(4);
    if (kReadout) kReadout.textContent = `k = ${k.toFixed(3)}`;
  }

  sliderEl.addEventListener('input', () => {
    state.beta = parseFloat(sliderEl.value);
    if (presetsBetaEl) {
      presetsBetaEl.querySelectorAll('.preset-btn').forEach(b => {
        if (Math.abs(parseFloat(b.dataset.beta) - state.beta) < 0.005) {
          b.classList.add('active-preset');
        } else {
          b.classList.remove('active-preset');
        }
      });
    }
    updateVelocityBar();
    updateVelocityAddition();
    updateReadouts();
  });

    if (presetsBetaEl) {
      presetsBetaEl.querySelectorAll('.preset-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          presetsBetaEl.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active-preset'));
          btn.classList.add('active-preset');
          state.beta = parseFloat(btn.dataset.beta);
          sliderEl.value = state.beta;
          updateVelocityBar();
          if (state.camMode === 's') setCameraMode('s');
          updateVelocityAddition();
          updateReadouts();
        });
      });
    }

  if (presetsUEl) {
    presetsUEl.querySelectorAll('.btn-preset-u').forEach(btn => {
      btn.addEventListener('click', () => {
        presetsUEl.querySelectorAll('.btn-preset-u').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.probeU = parseFloat(btn.dataset.u);
        if (probeUSlider) probeUSlider.value = state.probeU;
        if (probeUReadout) probeUReadout.textContent = `u' = ${state.probeU.toFixed(2)}c`;
        updateVelocityAddition();
        updateReadouts();
      });
    });
  }

  if (probeUSlider) {
    probeUSlider.addEventListener('input', () => {
      state.probeU = parseFloat(probeUSlider.value);
      if (probeUReadout) probeUReadout.textContent = `u' = ${state.probeU.toFixed(2)}c`;
      if (presetsUEl) {
        presetsUEl.querySelectorAll('.btn-preset-u').forEach(b => {
          b.classList.toggle('active', Math.abs(parseFloat(b.dataset.u) - state.probeU) < 0.01);
        });
      }
      updateVelocityAddition();
      updateReadouts();
    });
  }

  /* ══════════════════════════════════════════════════════════
     BOTONES SELECTORES DE CÁMARA Y EXPERIMENTO
  ══════════════════════════════════════════════════════════ */
  if (btnCamS)     btnCamS.addEventListener('click', () => setCameraMode('s'));
  if (btnCamSp)    btnCamSp.addEventListener('click', () => setCameraMode('sp'));
  if (btnExpFlash) btnExpFlash.addEventListener('click', () => setExperimentMode('flash'));
  if (btnExpProbe) btnExpProbe.addEventListener('click', () => setExperimentMode('probe'));

  /* ══════════════════════════════════════════════════════════
     BOTONES PLAY / PAUSE / RESET
  ══════════════════════════════════════════════════════════ */
  btnPlay.addEventListener('click', () => {
    if (state.running && !state.paused) return;

    if (state.paused) {
      state.paused    = false;
      state.running   = true;
      state.lastStamp = performance.now();
      btnPlay.disabled   = true;
      btnPlay.innerHTML  = '<span class="btn-icon">⏸</span> En vuelo 3D…';
      btnPause.disabled  = false;
      btnPause.innerHTML = '<span class="btn-icon">⏸</span> Pausar';
      return;
    }

    state.timeReal  = 0;
    state.running   = true;
    state.paused    = false;
    state.lastStamp = performance.now();

    btnPlay.disabled   = true;
    btnPlay.innerHTML  = '<span class="btn-icon">⏸</span> En vuelo 3D…';
    btnPause.disabled  = false;
    btnPause.innerHTML = '<span class="btn-icon">⏸</span> Pausar';
  });

  btnPause.addEventListener('click', () => {
    if (!state.running) return;

    if (!state.paused) {
      state.paused = true;
      btnPlay.disabled   = false;
      btnPlay.innerHTML  = '<span class="btn-icon">▶</span> Reanudar';
      btnPause.disabled  = true;
      btnPause.innerHTML = '<span class="btn-icon">⏸</span> Pausado';
    }
  });

  btnReset.addEventListener('click', () => {
    state.running  = false;
    state.paused   = false;
    state.timeReal = 0;

    btnPlay.disabled   = false;
    btnPlay.innerHTML  = (state.expMode === 'flash') ? '<span class="btn-icon">▶</span> Emitir flash' : '<span class="btn-icon">▶</span> Disparar sonda';
    btnPause.disabled  = true;
    btnPause.innerHTML = '<span class="btn-icon">⏸</span> Pausar';

    if (detectorAMesh) detectorAMesh.material.color.setHex(0xef4444);
    if (detectorBMesh) detectorBMesh.material.color.setHex(0xef4444);
    if (shockwaveA) shockwaveA.material.opacity = 0;
    if (shockwaveB) shockwaveB.material.opacity = 0;
    if (eventMarkerA) eventMarkerA.material.opacity = 0;
    if (eventRingA)   eventRingA.material.opacity   = 0;
    if (eventMarkerB) eventMarkerB.material.opacity = 0;
    if (eventRingB)   eventRingB.material.opacity   = 0;
    if (labelEvP)     labelEvP.visible              = false;
    if (labelEvQ)     labelEvQ.visible              = false;

    updatePhysics();
    updateReadouts();
  });

  /* ══════════════════════════════════════════════════════════
     CALCULADORA DE ADICIÓN DE VELOCIDADES (ÚNICA FUENTE)
  ══════════════════════════════════════════════════════════ */
  function updateVelocityAddition() {
    const uPrime   = state.probeU;
    const v        = state.beta;
    const uGalileo = uPrime + v;
    const denom    = 1 + uPrime * v;
    const uLorentz = denom !== 0 ? (uPrime + v) / denom : 1.0;

    const elUprimeG = document.getElementById('vadd-uprime-g');
    const elVG      = document.getElementById('vadd-v-g');
    const elLNum    = document.getElementById('vadd-l-num');
    const elLDenom  = document.getElementById('vadd-l-denom');

    if (elUprimeG) elUprimeG.textContent = `${uPrime.toFixed(2)}c`;
    if (elVG)      elVG.textContent      = `${v.toFixed(2)}c`;
    if (elLNum)    elLNum.textContent    = `${uPrime.toFixed(2)} + ${v.toFixed(2)} = ${uGalileo.toFixed(3)}c`;
    if (elLDenom)  elLDenom.textContent  = `1 + ${(uPrime * v).toFixed(4)} = ${denom.toFixed(4)}`;

    if (vaddG) vaddG.textContent = uGalileo.toFixed(4) + ' c';
    if (vaddL) vaddL.textContent = uLorentz.toFixed(4) + ' c';

    // Barra calibrada sobre escala de 1.5c (marca de c al 66.7%)
    if (vaddBarG) vaddBarG.style.width = Math.min((uGalileo / 1.5) * 100, 100) + '%';
    if (vaddBarL) vaddBarL.style.width = Math.min((uLorentz / 1.5) * 100, 100) + '%';

    if (vaddGWarn) {
      if (uGalileo > 1.0) {
        vaddGWarn.innerHTML = `⚠ <strong>¡Viola la causalidad!</strong> u = ${uGalileo.toFixed(4)}c &gt; c — ninguna señal física puede superar la velocidad de la luz.`;
      } else {
        vaddGWarn.innerHTML = `u = ${uGalileo.toFixed(4)}c — predicción lineal clásica sin límite relativista.`;
      }
    }

    if (vaddLNote) {
      if (Math.abs(uPrime - 1.0) < 0.001) {
        vaddLNote.innerHTML = `✓ Para la luz (u'=c): el denominador cancela exactamente → <strong>u = 1.0000c</strong> invariable en todo sistema.`;
      } else {
        vaddLNote.innerHTML = `✓ El factor (1 + u'v/c² = ${denom.toFixed(4)}) comprime el resultado: <strong>u = ${uLorentz.toFixed(4)}c &lt; c</strong> siempre.`;
      }
    }
  }

  /* ══════════════════════════════════════════════════════════
     INICIALIZACIÓN ÚNICA (sin duplicar WebGL/renderLoop)
  ══════════════════════════════════════════════════════════ */
  function bootstrap() {
    initThree();
    updateVelocityBar();
    updateVelocityAddition();
    updateReadouts();
  }

  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }

})();
