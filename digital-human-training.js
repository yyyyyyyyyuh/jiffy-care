const drills = [
  {
    id: 'arm-open-back',
    title: '展臂夹背',
    mode: 'mobilityFlow',
    introHint: '动作提示：慢慢展臂，再轻轻夹背，保持肩颈放松、呼吸均匀。',
    resetHint: '跟练已重置，请重新站稳后继续展臂夹背。',
    modelPath: './models/man_optimized.glb',
  },
  {
    id: 'shoulder-open',
    title: '交叉臂拉伸',
    mode: 'mobilityFlow',
    introHint: '动作提示：双臂交叉抱住身体，慢慢拉伸肩背，保持动作平稳。',
    resetHint: '跟练已重置，请重新站稳后继续交叉臂拉伸。',
    modelPath: './models/arm_stretching_optimized.glb',
  },
  {
    id: 'deep-squat',
    title: '深蹲',
    mode: 'mobilityFlow',
    introHint: '动作提示：下蹲时膝盖朝向脚尖方向，动作放慢，保持身体稳定。',
    resetHint: '跟练已重置，请重新站稳后继续深蹲。',
    modelPath: './models/squat_optimized.glb',
  },
];

let cameraStream = null;
let detectRafId = null;
let poseLandmarker = null;
let visionFileset = null;
let detectionRunning = false;
let detectionBackend = '';
let legacyPose = null;
let legacyLandmarks = null;
let drillStartedAt = null;

let speechVoice = null;
let speechPlaybackActive = false;
let lastSpokenAt = 0;
let cueCandidate = '';
let cueStableCount = 0;
let cueLastSeenAt = 0;
const cueLastSpokenAt = new Map();

const SPEECH_GLOBAL_COOLDOWN_MS = 5000;
const SPEECH_SAME_CUE_COOLDOWN_MS = 10000;
const SPEECH_STABLE_SAMPLE_MS = 450;
const SPEECH_STABLE_MIN_OCCURRENCES = 3;
const PRAISE_CUE_SWITCH_MS = 7000;
const UPPER_BODY_DRILL_IDS = new Set(['arm-open-back', 'shoulder-open']);
const PRAISE_CUES_BY_DRILL = {
  'arm-open-back': ['做得很好！', '很好，继续保持！'],
  'shoulder-open': ['非常好！', '保持得不错！'],
  'deep-squat': ['做得很好！', '很稳，继续保持！'],
};
let praiseCueDrillId = '';
let praiseCueIndex = 0;
let praiseCueSwitchedAt = 0;

function currentDrill() {
  const params = new URLSearchParams(window.location.search);
  const drillId = params.get('drill');
  return drills.find((item) => item.id === drillId) || drills[0];
}

function getPraiseCue(drillId) {
  const cues = PRAISE_CUES_BY_DRILL[drillId] || ['做得很好！', '继续保持！'];
  const now = Date.now();
  if (praiseCueDrillId !== drillId) {
    praiseCueDrillId = drillId;
    praiseCueIndex = 0;
    praiseCueSwitchedAt = now;
    return cues[praiseCueIndex];
  }
  if (!praiseCueSwitchedAt) {
    praiseCueSwitchedAt = now;
    return cues[praiseCueIndex];
  }
  if (now - praiseCueSwitchedAt >= PRAISE_CUE_SWITCH_MS) {
    praiseCueIndex = (praiseCueIndex + 1) % cues.length;
    praiseCueSwitchedAt = now;
  }
  return cues[praiseCueIndex];
}

function setText(el, text) {
  if (el) el.textContent = text;
}

function formatClock(ms) {
  const sec = Math.max(0, Math.floor(ms / 1000));
  const mm = String(Math.floor(sec / 60)).padStart(2, '0');
  const ss = String(sec % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

function loadExternalScript(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[data-dh-src="${src}"]`);
    if (existing?.dataset.loaded === '1') {
      resolve();
      return;
    }
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error(`script load failed: ${src}`)), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.dataset.dhSrc = src;
    script.onload = () => {
      script.dataset.loaded = '1';
      resolve();
    };
    script.onerror = () => reject(new Error(`script load failed: ${src}`));
    document.head.appendChild(script);
  });
}

function drawPoseConnections(ctx, landmarks, vw, vh) {
  const conns = window.vision?.PoseLandmarker?.POSE_CONNECTIONS || [
    { start: 11, end: 13 }, { start: 13, end: 15 }, { start: 12, end: 14 }, { start: 14, end: 16 },
    { start: 11, end: 12 }, { start: 11, end: 23 }, { start: 12, end: 24 }, { start: 23, end: 24 },
    { start: 23, end: 25 }, { start: 24, end: 26 }, { start: 25, end: 27 }, { start: 26, end: 28 },
  ];
  ctx.strokeStyle = '#00e5ff';
  ctx.lineWidth = 2;
  conns.forEach((conn) => {
    const a = landmarks[conn.start];
    const b = landmarks[conn.end];
    if (!a || !b) return;
    ctx.beginPath();
    ctx.moveTo(a.x * vw, a.y * vh);
    ctx.lineTo(b.x * vw, b.y * vh);
    ctx.stroke();
  });
  ctx.fillStyle = '#ffca28';
  landmarks.forEach((point) => {
    ctx.beginPath();
    ctx.arc(point.x * vw, point.y * vh, 3, 0, Math.PI * 2);
    ctx.fill();
  });
}

async function initPoseLandmarker() {
  if (!window.vision?.PoseLandmarker || !window.vision?.FilesetResolver) return false;
  if (!visionFileset) {
    visionFileset = await window.vision.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm');
  }
  poseLandmarker = await window.vision.PoseLandmarker.createFromOptions(visionFileset, {
    baseOptions: {
      modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task',
    },
    runningMode: 'VIDEO',
    numPoses: 1,
    minPoseDetectionConfidence: 0.55,
    minTrackingConfidence: 0.55,
  });
  return true;
}

async function initLegacyPose() {
  if (!window.Pose) return false;
  legacyPose = new window.Pose({
    locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`,
  });
  legacyPose.setOptions({
    modelComplexity: 1,
    smoothLandmarks: true,
    minDetectionConfidence: 0.5,
    minTrackingConfidence: 0.5,
  });
  legacyPose.onResults((results) => {
    legacyLandmarks = results.poseLandmarks || null;
  });
  return true;
}

function stopCameraStream() {
  detectionRunning = false;
  detectionBackend = '';
  if (detectRafId) {
    window.cancelAnimationFrame(detectRafId);
    detectRafId = null;
  }
  if (poseLandmarker?.close) {
    poseLandmarker.close();
    poseLandmarker = null;
  }
  if (legacyPose?.close) {
    legacyPose.close();
    legacyPose = null;
  }
  legacyLandmarks = null;
  if (cameraStream) {
    cameraStream.getTracks().forEach((track) => track.stop());
    cameraStream = null;
  }
  const cam = document.getElementById('postureCamera');
  if (cam) cam.srcObject = null;
  const canvas = document.getElementById('poseCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}

function initSpeechVoice() {
  if (!('speechSynthesis' in window)) return;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return;
  speechVoice = voices.find((voice) => /zh|cmn/i.test(`${voice.lang} ${voice.name}`)) || voices[0];
}

function cleanSpeechText(text) {
  return String(text || '')
    .replace(/^[^:：]+[:：]\s*/, '')
    .replace(/[()（）]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stopSpeechPlayback() {
  if (!('speechSynthesis' in window)) return;
  speechPlaybackActive = false;
  window.speechSynthesis.cancel();
}

function isSpeechBusy() {
  if (!('speechSynthesis' in window)) return false;
  return speechPlaybackActive || window.speechSynthesis.speaking || window.speechSynthesis.pending;
}

function resetSpeechCueTracking() {
  cueCandidate = '';
  cueStableCount = 0;
  cueLastSeenAt = 0;
  praiseCueSwitchedAt = 0;
  praiseCueIndex = 0;
}

function speakCue(parts, options = {}) {
  if (!('speechSynthesis' in window)) return false;
  const { force = false } = options;
  const merged = parts.map(cleanSpeechText).filter(Boolean).join('，');
  if (!merged) return false;

  const now = Date.now();
  if (isSpeechBusy()) return false;
  if (!force) {
    if (now - lastSpokenAt < SPEECH_GLOBAL_COOLDOWN_MS) return false;
    if (now - (cueLastSpokenAt.get(merged) || 0) < SPEECH_SAME_CUE_COOLDOWN_MS) return false;
  }

  const utterance = new SpeechSynthesisUtterance(merged);
  utterance.lang = 'zh-CN';
  utterance.rate = 1;
  utterance.pitch = 1;
  if (speechVoice) utterance.voice = speechVoice;
  utterance.onstart = () => {
    speechPlaybackActive = true;
  };
  utterance.onend = () => {
    speechPlaybackActive = false;
    lastSpokenAt = Date.now();
  };
  utterance.onerror = () => {
    speechPlaybackActive = false;
    lastSpokenAt = Date.now();
  };
  lastSpokenAt = now;
  cueLastSpokenAt.set(merged, now);
  window.speechSynthesis.speak(utterance);
  return true;
}

function schedulePrimarySpeech(hints, fallbackText = '') {
  const primaryCue = cleanSpeechText((hints && hints.length ? hints[0] : '') || fallbackText);
  if (!primaryCue) {
    resetSpeechCueTracking();
    return;
  }

  const now = Date.now();
  if (primaryCue !== cueCandidate) {
    cueCandidate = primaryCue;
    cueStableCount = 1;
    cueLastSeenAt = now;
    return;
  }

  if (now - cueLastSeenAt >= SPEECH_STABLE_SAMPLE_MS) {
    cueStableCount += 1;
    cueLastSeenAt = now;
  }

  if (cueStableCount < SPEECH_STABLE_MIN_OCCURRENCES) return;
  if (speakCue([primaryCue])) resetSpeechCueTracking();
}

function fitModelToStage(root, desiredHeight = 1.25) {
  const box = new window.THREE.Box3().setFromObject(root);
  const size = box.getSize(new window.THREE.Vector3());
  const scale = desiredHeight / Math.max(size.y || 1, 1);
  root.scale.setScalar(scale);
  const scaledBox = new window.THREE.Box3().setFromObject(root);
  const scaledCenter = scaledBox.getCenter(new window.THREE.Vector3());
  root.position.x -= scaledCenter.x;
  root.position.z -= scaledCenter.z;
  root.position.y -= scaledBox.min.y;
  root.position.y -= 0.75;
}

async function ensureDigitalHumanStageEngine() {
  if (!window.THREE) {
    const threeCandidates = [
      'https://cdn.jsdelivr.net/npm/three@0.164.1/build/three.min.js',
      'https://unpkg.com/three@0.164.1/build/three.min.js',
      'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
    ];
    for (const src of threeCandidates) {
      try {
        // eslint-disable-next-line no-await-in-loop
        await loadExternalScript(src);
      } catch (error) {
        console.warn(error);
      }
      if (window.THREE) break;
    }
  }

  if (window.THREE && !window.THREE.GLTFLoader) {
    const loaderCandidates = [
      'https://cdn.jsdelivr.net/npm/three@0.164.1/examples/js/loaders/GLTFLoader.js',
      'https://unpkg.com/three@0.164.1/examples/js/loaders/GLTFLoader.js',
      'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js',
    ];
    for (const src of loaderCandidates) {
      try {
        // eslint-disable-next-line no-await-in-loop
        await loadExternalScript(src);
      } catch (error) {
        console.warn(error);
      }
      if (window.THREE?.GLTFLoader) break;
    }
  }

  if (!window.MeshoptDecoder) {
    const meshoptCandidates = [
      'https://cdn.jsdelivr.net/npm/meshoptimizer@0.22.0/meshopt_decoder.js',
      'https://unpkg.com/meshoptimizer@0.22.0/meshopt_decoder.js',
    ];
    for (const src of meshoptCandidates) {
      try {
        // eslint-disable-next-line no-await-in-loop
        await loadExternalScript(src);
      } catch (error) {
        console.warn(error);
      }
      if (window.MeshoptDecoder) break;
    }
  }

  if (window.MeshoptDecoder?.ready) {
    await window.MeshoptDecoder.ready;
  }

  return !!window.THREE?.GLTFLoader;
}

async function initDigitalHumanStage() {
  const stage = document.getElementById('digitalHumanStage');
  if (!stage) return;

  stage.innerHTML = '<div class="digital-human-preview-status">数字人动作加载中...</div>';
  const engineReady = await ensureDigitalHumanStageEngine();
  if (!engineReady) {
    stage.innerHTML = '<div class="digital-human-preview-status digital-human-preview-status-error">数字人引擎加载失败</div>';
    return;
  }

  const drill = currentDrill();
  const width = Math.max(420, stage.clientWidth || 760);
  const height = Math.max(420, stage.clientHeight || 620);
  const scene = new window.THREE.Scene();
  const camera = new window.THREE.PerspectiveCamera(22, width / height, 0.1, 100);
  camera.position.set(0, 1.02, 6.8);
  camera.lookAt(0, 0.46, 0);

  const renderer = new window.THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.setSize(width, height);
  stage.innerHTML = '';
  stage.appendChild(renderer.domElement);

  const isBrightPreview = drill.id === 'shoulder-open' || drill.id === 'deep-squat';
  scene.add(new window.THREE.HemisphereLight(0xffffff, 0xc8ddec, isBrightPreview ? 2.05 : 1.8));
  const keyLight = new window.THREE.DirectionalLight(0xffffff, isBrightPreview ? 1.85 : 1.45);
  keyLight.position.set(2.6, isBrightPreview ? 5.1 : 6, 3.6);
  scene.add(keyLight);
  const fillLight = new window.THREE.DirectionalLight(0xd7efff, isBrightPreview ? 1.15 : 0.95);
  fillLight.position.set(-2.4, isBrightPreview ? 2.9 : 3.4, -2.5);
  scene.add(fillLight);

  const loader = new window.THREE.GLTFLoader();
  if (window.MeshoptDecoder && loader.setMeshoptDecoder) {
    loader.setMeshoptDecoder(window.MeshoptDecoder);
  }

  let mixer = null;
  let modelRoot = null;
  let dragRotationY = 0;
  let isDragging = false;
  let dragStartX = 0;
  let dragStartRotationY = 0;
  const clock = new window.THREE.Clock();
  loader.load(
    drill.modelPath || './models/man_optimized.glb',
    (gltf) => {
      modelRoot = gltf.scene;
      fitModelToStage(modelRoot, 1.25);
      modelRoot.rotation.y = dragRotationY;
      scene.add(modelRoot);
      if (gltf.animations?.length) {
        mixer = new window.THREE.AnimationMixer(modelRoot);
        const action = mixer.clipAction(gltf.animations[0]);
        action.play();
      }
    },
    undefined,
    (error) => {
      console.error('Digital human stage model load failed:', error);
      stage.innerHTML = '<div class="digital-human-preview-status digital-human-preview-status-error">数字人动作加载失败</div>';
    },
  );

  stage.style.cursor = 'grab';
  stage.addEventListener('pointerdown', (event) => {
    isDragging = true;
    dragStartX = event.clientX;
    dragStartRotationY = dragRotationY;
    stage.style.cursor = 'grabbing';
    stage.setPointerCapture?.(event.pointerId);
  });

  stage.addEventListener('pointermove', (event) => {
    if (!isDragging) return;
    const deltaX = event.clientX - dragStartX;
    dragRotationY = dragStartRotationY + deltaX * 0.01;
    if (modelRoot) modelRoot.rotation.y = dragRotationY;
  });

  const stopDragging = (event) => {
    if (!isDragging) return;
    isDragging = false;
    stage.style.cursor = 'grab';
    if (event?.pointerId !== undefined) {
      stage.releasePointerCapture?.(event.pointerId);
    }
  };

  stage.addEventListener('pointerup', stopDragging);
  stage.addEventListener('pointercancel', stopDragging);
  stage.addEventListener('pointerleave', stopDragging);

  const loop = () => {
    const delta = clock.getDelta();
    if (mixer) mixer.update(delta);
    if (modelRoot) modelRoot.rotation.y = dragRotationY;
    renderer.render(scene, camera);
    window.requestAnimationFrame(loop);
  };
  loop();

  if ('ResizeObserver' in window) {
    const resizeObserver = new ResizeObserver(() => {
      const nextWidth = Math.max(420, stage.clientWidth || width);
      const nextHeight = Math.max(420, stage.clientHeight || height);
      camera.aspect = nextWidth / nextHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(nextWidth, nextHeight);
    });
    resizeObserver.observe(stage);
  }
}

function setInitialUi(drill) {
  setText(document.getElementById('digitalHumanTitle'), drill.title);
  setText(document.getElementById('actionHint'), drill.introHint);
  setText(document.getElementById('squatTimerText'), '训练计时: 00:00');
  const correctionList = document.getElementById('correctionList');
  if (correctionList) correctionList.innerHTML = '<li>动作建议：先参考左侧数字人姿态，再开启检测开始跟练。</li>';
  resetSpeechCueTracking();
}

function resetCounters(drill) {
  drillStartedAt = Date.now();
  resetSpeechCueTracking();
  setText(document.getElementById('squatTimerText'), '训练计时: 00:00');
  const correctionList = document.getElementById('correctionList');
  if (correctionList) correctionList.innerHTML = `<li>${drill.resetHint}</li>`;
  speakCue([drill.resetHint], { force: true });
}

async function startDetection(drill) {
  const postureCamera = document.getElementById('postureCamera');
  const poseCanvas = document.getElementById('poseCanvas');
  const actionHint = document.getElementById('actionHint');
  const squatTimerText = document.getElementById('squatTimerText');
  const correctionList = document.getElementById('correctionList');
  if (detectionRunning) return;

  resetSpeechCueTracking();
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('unsupported');
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
      audio: false,
    });
    postureCamera.srcObject = cameraStream;
    await postureCamera.play();
    const landmarkerReady = await initPoseLandmarker();
    if (landmarkerReady) {
      detectionBackend = 'landmarker';
    } else {
      const legacyReady = await initLegacyPose();
      if (!legacyReady) throw new Error('no-pose-engine');
      detectionBackend = 'legacy';
    }
    detectionRunning = true;
    drillStartedAt = Date.now();
  } catch (err) {
    const failText = err?.name === 'NotAllowedError'
      ? '无法开启摄像头，请先允许浏览器访问摄像头。'
      : '动作检测启动失败，请检查摄像头和网络环境后重试。';
    if (correctionList) correctionList.innerHTML = `<li>${failText}</li>`;
    speakCue([failText], { force: true });
    return;
  }

  const ctx = poseCanvas.getContext('2d');
  const drawLoop = async () => {
    if (!detectionRunning || !cameraStream || !ctx) return;
    const vw = postureCamera.videoWidth || 640;
    const vh = postureCamera.videoHeight || 480;
    poseCanvas.width = vw;
    poseCanvas.height = vh;

    let landmarks = null;
    if (detectionBackend === 'landmarker' && poseLandmarker) {
      const result = poseLandmarker.detectForVideo(postureCamera, performance.now());
      landmarks = result?.landmarks?.[0] || null;
    } else if (detectionBackend === 'legacy' && legacyPose) {
      await legacyPose.send({ image: postureCamera });
      landmarks = legacyLandmarks;
    }

    ctx.clearRect(0, 0, vw, vh);
    let hints = [];

    if (landmarks) {
      drawPoseConnections(ctx, landmarks, vw, vh);
      const visibleUpperBody = [11, 12, 13, 14, 15, 16].filter((idx) => (landmarks[idx]?.visibility ?? 1) > 0.45).length;
      const visibleFullBody = [11, 12, 23, 24, 25, 26, 27, 28].filter((idx) => (landmarks[idx]?.visibility ?? 1) > 0.45).length;
      const isUpperBodyDrill = UPPER_BODY_DRILL_IDS.has(drill.id);
      const leftShoulder = landmarks[11];
      const rightShoulder = landmarks[12];
      const leftHip = landmarks[23];
      const rightHip = landmarks[24];
      const leftElbow = landmarks[13];
      const rightElbow = landmarks[14];
      const leftWrist = landmarks[15];
      const rightWrist = landmarks[16];
      const shoulderTilt = leftShoulder && rightShoulder ? Math.abs(leftShoulder.y - rightShoulder.y) : 0;
      const elbowSpread = leftElbow && rightElbow && leftShoulder && rightShoulder
        ? Math.abs(leftElbow.x - leftShoulder.x) + Math.abs(rightElbow.x - rightShoulder.x)
        : 0;
      const backOpen = leftShoulder && rightShoulder && leftHip && rightHip
        ? Math.abs(((leftShoulder.x + rightShoulder.x) / 2) - ((leftHip.x + rightHip.x) / 2))
        : 0;
      const shoulderWidth = leftShoulder && rightShoulder
        ? Math.max(0.001, Math.abs(leftShoulder.x - rightShoulder.x))
        : 0;
      const crossWristGap = leftWrist && rightWrist && shoulderWidth
        ? Math.abs(leftWrist.x - rightWrist.x) / shoulderWidth
        : Infinity;
      const leftWristToRightShoulder = leftWrist && rightShoulder && shoulderWidth
        ? Math.hypot(leftWrist.x - rightShoulder.x, leftWrist.y - rightShoulder.y) / shoulderWidth
        : Infinity;
      const rightWristToLeftShoulder = rightWrist && leftShoulder && shoulderWidth
        ? Math.hypot(rightWrist.x - leftShoulder.x, rightWrist.y - leftShoulder.y) / shoulderWidth
        : Infinity;
      const wristHeightOffset = leftWrist && rightWrist && leftShoulder && rightShoulder && shoulderWidth
        ? (Math.abs(leftWrist.y - leftShoulder.y) + Math.abs(rightWrist.y - rightShoulder.y)) / shoulderWidth
        : Infinity;
      const crossedArmsReady = crossWristGap < 0.95;
      const huggingShouldersReady = leftWristToRightShoulder < 1.1 && rightWristToLeftShoulder < 1.1;
      const shoulderOpenReady = crossedArmsReady && huggingShouldersReady && wristHeightOffset < 1.45;

      setText(actionHint, drill.introHint);
      setText(document.getElementById('squatTimerText'), `训练计时: ${formatClock(Date.now() - drillStartedAt)}`);

      if ((isUpperBodyDrill && visibleUpperBody < 4) || (!isUpperBodyDrill && visibleFullBody < 5)) {
        hints = [isUpperBodyDrill
          ? '请把肩膀、手臂和手尽量完整放进镜头里。'
          : '请后退一点，让头、肩、髋、膝和脚尽量完整进入画面。'];
      } else {
        if (shoulderTilt > 0.095) hints.push('肩膀有点一高一低，尽量放平。');
        if (drill.id === 'arm-open-back' && elbowSpread < 0.16) hints.push('双臂展开还不够，可以再打开一点。');
        if (drill.id === 'arm-open-back' && backOpen < 0.02) hints.push('夹背动作不够明显，试着把肩胛骨再轻轻向后收。');
        if (drill.id === 'shoulder-open') {
          if (!crossedArmsReady) hints.push('双臂还没有明显交叉到胸前，再靠近一点。');
          if (!huggingShouldersReady) hints.push('双手尽量去抱住对侧肩膀，拉伸会更到位。');
          if (wristHeightOffset >= 1.45) hints.push('手臂位置有点偏，尽量在胸肩附近完成交叉拉伸。');
        }
        if (drill.id === 'deep-squat') {
          const leftKnee = landmarks[25];
          const rightKnee = landmarks[26];
          const leftAnkle = landmarks[27];
          const rightAnkle = landmarks[28];
          const hipMidY = leftHip && rightHip ? (leftHip.y + rightHip.y) / 2 : null;
          const kneeMidY = leftKnee && rightKnee ? (leftKnee.y + rightKnee.y) / 2 : null;
          const ankleGap = leftAnkle && rightAnkle && shoulderWidth
            ? Math.abs(leftAnkle.x - rightAnkle.x) / shoulderWidth
            : 0;
          if (hipMidY !== null && kneeMidY !== null && hipMidY < kneeMidY - 0.02) {
            hints.push('下蹲还不够明显，可以再慢慢蹲低一点。');
          }
          if (ankleGap < 0.85) {
            hints.push('双脚站距有点窄，尽量与肩同宽更稳定。');
          }
        }
        const canPraiseCurrentPose =
          (drill.id === 'arm-open-back' && elbowSpread >= 0.16 && backOpen >= 0.02 && shoulderTilt <= 0.095) ||
          (drill.id === 'shoulder-open' && shoulderTilt <= 0.095 && shoulderOpenReady) ||
          (drill.id === 'deep-squat' && shoulderTilt <= 0.11 && !hints.length);
        if (!hints.length && canPraiseCurrentPose) {
          hints.push(getPraiseCue(drill.id));
        } else if (!hints.length) {
          hints.push('再对照左侧动作，把姿势调整得更接近一些。');
        }
      }
    } else {
      hints = [UPPER_BODY_DRILL_IDS.has(drill.id)
        ? '还没有清楚看到你的上肢动作，请往镜头中间一点。'
        : '未检测到完整人体关键点，请完整进入镜头并保持光线充足。'];
    }

    if (correctionList) correctionList.innerHTML = hints.map((hint) => `<li>${hint}</li>`).join('');
    schedulePrimarySpeech(hints, actionHint?.textContent || '');
    detectRafId = window.requestAnimationFrame(() => { drawLoop(); });
  };

  detectRafId = window.requestAnimationFrame(() => { drawLoop(); });
}

async function setupPage() {
  const drill = currentDrill();
  setInitialUi(drill);
  await initDigitalHumanStage();

  document.getElementById('resetCountBtn')?.addEventListener('click', () => {
    resetCounters(drill);
  });

  document.getElementById('startDetectBtn')?.addEventListener('click', async () => {
    await startDetection(drill);
  });

  document.getElementById('backToVideosBtn')?.addEventListener('click', () => {
    stopSpeechPlayback();
    stopCameraStream();
    window.location.href = './index.html';
  });

  if ('speechSynthesis' in window) {
    initSpeechVoice();
    window.speechSynthesis.onvoiceschanged = initSpeechVoice;
  }

  window.addEventListener('beforeunload', () => {
    stopSpeechPlayback();
    stopCameraStream();
  });
}

document.addEventListener('DOMContentLoaded', setupPage);
