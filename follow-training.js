const videoItems = [
  {
    id: 'v1',
    title: '健身60秒：靠墙静蹲的正确姿势，“蹲”错了膝盖损伤不可逆！',
    src: 'https://yyyyyyyyyuh.github.io/new/video.mp4',
    cover: './video.png',
    duration: '01:00',
  },
  {
    id: 'v2',
    title: '一首音乐挑战开合跳，看看你能做多少？',
    src: 'https://yyyyyyyyyuh.github.io/new/video1.mp4',
    cover: './video1.png',
    duration: '03:14',
  },
  {
    id: 'v3',
    title: '下肢康复必做的4个动作！快来和我们练起来吧',
    src: 'https://yyyyyyyyyuh.github.io/new/video2.mp4',
    cover: './video2.png',
    duration: '02:32',
  },
  {
    id: 'v4',
    title: '身体僵得像生锈？5分钟！跟着北体大运动康复专业同学在家"解锁"全身！',
    src: './video3.mp4',
    cover: './video3.png',
    duration: '05:00',
  },
  {
    id: 'v5',
    title: '康复小知识“肩周炎”及家庭康复训练',
    src: './video4.mp4',
    cover: './video4.png',
    duration: '01:25',
  },
  {
    id: 'v6',
    title: '康复师分享｜膝关节半月板损伤✅居家康复训练',
    src: './video5.mp4',
    cover: './video5.png',
    duration: '03:07',
  },
];

const video2Override = {
  title: '一首音乐挑战开合跳，看看你能做多少？',
  src: 'https://yyyyyyyyyuh.github.io/new/video1.mp4',
  duration: '00:53',
};

const video3Override = {
  title: '下肢康复必做的4个动作！快来和我们练起来吧',
  src: 'https://yyyyyyyyyuh.github.io/new/video2.mp4',
  duration: '02:32',
};

const videoSourceCandidates = {
  v1: [
    'https://yyyyyyyyyuh.github.io/new/video.mp4',
    'https://raw.githubusercontent.com/yyyyyyyyyuh/new/codex/replace-ai-button-with-girl-image-00on8o/video.mp4',
    'https://www.w3schools.com/html/mov_bbb.mp4',
  ],
  v2: [
    'https://yyyyyyyyyuh.github.io/new/video1.mp4',
    'https://raw.githubusercontent.com/yyyyyyyyyuh/new/codex/replace-ai-button-with-girl-image-931aui/video1.mp4',
    'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
  ],
  v3: [
    'https://yyyyyyyyyuh.github.io/new/video2.mp4',
    'https://raw.githubusercontent.com/yyyyyyyyyuh/new/codex/replace-ai-button-with-girl-image-38pkkp/video2.mp4',
    'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
  ],
  v4: ['./video3.mp4'],
  v5: ['./video4.mp4'],
  v6: ['./video5.mp4'],
};

let activeVideoId = 'v1';
let cameraStream = null;
let squatStartAt = null;
let accumulatedHoldMs = 0;
let detectRafId = null;
let poseLandmarker = null;
let visionFileset = null;
let detectionRunning = false;
let detectionBackend = '';
let legacyPose = null;
let legacyLandmarks = null;
let jumpJackCount = 0;
let jumpJackState = 'ready';
let jumpJackSmooth = null;
let jumpOpenStableFrames = 0;
let jumpCloseStableFrames = 0;
let jumpStateFrameAge = 0;
let rehabPhaseIndex = 0;
let rehabPhaseStableFrames = 0;
let lastSpokenCue = '';
let lastSpokenAt = 0;
let speechVoice = null;
let speechPlaybackActive = false;
let primaryCueCandidate = '';
let primaryCueStableCount = 0;
let primaryCueLastSeenAt = 0;
const cueLastSpokenAt = new Map();
const SPEECH_GLOBAL_COOLDOWN_MS = 5000;
const SPEECH_SAME_CUE_COOLDOWN_MS = 10000;
const SPEECH_STABLE_SAMPLE_MS = 450;
const SPEECH_STABLE_MIN_OCCURRENCES = 3;

function setTextIfPresent(el, text) {
  if (el) el.textContent = text;
}

function initSpeechVoice() {
  if (!('speechSynthesis' in window)) return;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return;
  speechVoice = voices.find((voice) => /zh|cmn/i.test(`${voice.lang} ${voice.name}`)) || voices[0];
}

function cleanSpeechText(text) {
  return String(text || '')
    .replace(/^[^：:]+[：:]\s*/, '')
    .replace(/[（）()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stopSpeechPlayback() {
  if (!('speechSynthesis' in window)) return;
  speechPlaybackActive = false;
  window.speechSynthesis.cancel();
}

function isSpeechPlaybackBusy() {
  if (!('speechSynthesis' in window)) return false;
  return speechPlaybackActive || window.speechSynthesis.speaking || window.speechSynthesis.pending;
}

function resetPrimaryCueTracking() {
  primaryCueCandidate = '';
  primaryCueStableCount = 0;
  primaryCueLastSeenAt = 0;
}

function speakTrainingCue(parts, options = {}) {
  if (!('speechSynthesis' in window)) return false;
  const { force = false, minInterval = SPEECH_GLOBAL_COOLDOWN_MS, sameCueInterval = SPEECH_SAME_CUE_COOLDOWN_MS } = options;
  const merged = parts
    .map(cleanSpeechText)
    .filter(Boolean)
    .join('，');
  if (!merged) return false;

  const now = Date.now();
  if (isSpeechPlaybackBusy()) return false;
  if (!force) {
    if (now - lastSpokenAt < minInterval) return false;
    if (now - (cueLastSpokenAt.get(merged) || 0) < sameCueInterval) return false;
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
  lastSpokenCue = merged;
  lastSpokenAt = now;
  cueLastSpokenAt.set(merged, now);
  window.speechSynthesis.speak(utterance);
  return true;
}

function schedulePrimaryHintSpeech(hints, fallbackText = '') {
  const primaryCue = cleanSpeechText((Array.isArray(hints) && hints.length ? hints[0] : '') || fallbackText);
  if (!primaryCue) {
    resetPrimaryCueTracking();
    return;
  }

  const now = Date.now();
  if (primaryCue !== primaryCueCandidate) {
    primaryCueCandidate = primaryCue;
    primaryCueStableCount = 1;
    primaryCueLastSeenAt = now;
    return;
  }

  if (now - primaryCueLastSeenAt >= SPEECH_STABLE_SAMPLE_MS) {
    primaryCueStableCount += 1;
    primaryCueLastSeenAt = now;
  }

  if (primaryCueStableCount < SPEECH_STABLE_MIN_OCCURRENCES) return;

  const spoken = speakTrainingCue([primaryCue], {
    minInterval: SPEECH_GLOBAL_COOLDOWN_MS,
    sameCueInterval: SPEECH_SAME_CUE_COOLDOWN_MS,
  });

  if (spoken) resetPrimaryCueTracking();
}

function resolveVideoView(item) {
  if (!item) return null;
  if (item.id === 'v2') return { ...item, ...video2Override };
  if (item.id === 'v3') return { ...item, ...video3Override };
  return item;
}

function getExerciseMode(videoId) {
  if (videoId === 'v2') return 'jumpingJack';
  if (videoId === 'v3') return 'rehabSequence';
  if (['v4', 'v5', 'v6'].includes(videoId)) return 'mobilityFlow';
  return 'wallSquat';
}

function loadVideoWithFallback(player, sourceEl, videoId) {
  const list = videoSourceCandidates[videoId] || [sourceEl.src];
  let idx = 0;
  let resolved = false;
  let probeTimer = null;
  const clearProbe = () => {
    if (probeTimer) {
      window.clearTimeout(probeTimer);
      probeTimer = null;
    }
  };
  const advance = () => {
    if (resolved) return;
    if (idx < list.length - 1) {
      idx += 1;
      tryLoad();
    }
  };
  const tryLoad = () => {
    clearProbe();
    sourceEl.src = list[idx];
    player.load();
    probeTimer = window.setTimeout(() => {
      if (!resolved && player.readyState < 2) advance();
    }, 2600);
  };
  player.onerror = advance;
  player.onloadeddata = () => {
    resolved = true;
    clearProbe();
  };
  tryLoad();
}

function formatClock(ms) {
  const sec = Math.max(0, Math.floor(ms / 1000));
  const mm = String(Math.floor(sec / 60)).padStart(2, '0');
  const ss = String(sec % 60).padStart(2, '0');
  return `${mm}:${ss}`;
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

function calcAngle(a, b, c) {
  if (!a || !b || !c) return 180;
  const abx = a.x - b.x;
  const aby = a.y - b.y;
  const cbx = c.x - b.x;
  const cby = c.y - b.y;
  const dot = abx * cbx + aby * cby;
  const mag1 = Math.hypot(abx, aby);
  const mag2 = Math.hypot(cbx, cby);
  if (!mag1 || !mag2) return 180;
  const cos = Math.max(-1, Math.min(1, dot / (mag1 * mag2)));
  return (Math.acos(cos) * 180) / Math.PI;
}

function detectWallSquatCorrections(landmarks) {
  const lShoulder = landmarks[11];
  const rShoulder = landmarks[12];
  const lHip = landmarks[23];
  const rHip = landmarks[24];
  const lKnee = landmarks[25];
  const rKnee = landmarks[26];
  const lAnkle = landmarks[27];
  const rAnkle = landmarks[28];
  if (!lShoulder || !rShoulder || !lHip || !rHip || !lKnee || !rKnee || !lAnkle || !rAnkle) {
    return {
      hints: ['识别到的人体关键点不足，请完整进入画面。'],
      standard: false,
    };
  }

  const shoulder = { x: (lShoulder.x + rShoulder.x) / 2, y: (lShoulder.y + rShoulder.y) / 2 };
  const hip = { x: (lHip.x + rHip.x) / 2, y: (lHip.y + rHip.y) / 2 };
  const knee = { x: (lKnee.x + rKnee.x) / 2, y: (lKnee.y + rKnee.y) / 2 };

  const hints = [];
  const trunkOffset = Math.abs(shoulder.x - hip.x);
  if (trunkOffset > 0.065) hints.push('身体前倾过多：背部不能离墙太远，请肩背和下背同时贴墙。');

  const hipKneeDelta = Math.abs(hip.y - knee.y);
  if (hipKneeDelta > 0.085) hints.push('蹲得不够低：请继续下蹲至大腿接近水平。');

  const leftKneeAngle = calcAngle(lHip, lKnee, lAnkle);
  const rightKneeAngle = calcAngle(rHip, rKnee, rAnkle);
  if (leftKneeAngle < 80 || leftKneeAngle > 110 || rightKneeAngle < 80 || rightKneeAngle > 110) hints.push('膝角不合适：建议维持在约 90° 附近。');

  const pelvisTilt = hip.x - knee.x;
  if (Math.abs(pelvisTilt) > 0.055) hints.push('髋部控制不足：尾骨微微内卷，保持骨盆中立。');

  const leftRightKneeDelta = Math.abs(lKnee.y - rKnee.y);
  const leftRightHipDelta = Math.abs(lHip.y - rHip.y);
  if (leftRightKneeDelta > 0.035 || leftRightHipDelta > 0.035) hints.push('左右高低不一致：请保持双侧髋膝同高，均匀受力。');

  const thighHorizontalGood = hipKneeDelta <= 0.085;
  const trunkVerticalGood = trunkOffset <= 0.065;
  const symmetryGood = leftRightKneeDelta <= 0.035 && leftRightHipDelta <= 0.035;
  const kneeAngleGood = leftKneeAngle >= 80 && leftKneeAngle <= 110 && rightKneeAngle >= 80 && rightKneeAngle <= 110;
  const standard = thighHorizontalGood && trunkVerticalGood && symmetryGood && kneeAngleGood && Math.abs(pelvisTilt) <= 0.055;
  return {
    hints,
    standard,
  };
}

function pointDist(a, b) {
  return Math.hypot((a?.x || 0) - (b?.x || 0), (a?.y || 0) - (b?.y || 0));
}

function smoothMetric(prev, next, alpha = 0.35) {
  if (typeof prev !== 'number') return next;
  return prev * (1 - alpha) + next * alpha;
}

function analyzeJumpingJack(landmarks) {
  const lShoulder = landmarks[11];
  const rShoulder = landmarks[12];
  const lHip = landmarks[23];
  const rHip = landmarks[24];
  const lKnee = landmarks[25];
  const rKnee = landmarks[26];
  const lAnkle = landmarks[27];
  const rAnkle = landmarks[28];
  const lWrist = landmarks[15];
  const rWrist = landmarks[16];
  if (!lShoulder || !rShoulder || !lHip || !rHip || !lKnee || !rKnee || !lAnkle || !rAnkle || !lWrist || !rWrist) {
    return null;
  }

  const shoulderWidth = Math.max(0.06, pointDist(lShoulder, rShoulder));
  const ankleNormRaw = pointDist(lAnkle, rAnkle) / shoulderWidth;
  const leftRaiseRaw = (lShoulder.y - lWrist.y) / shoulderWidth;
  const rightRaiseRaw = (rShoulder.y - rWrist.y) / shoulderWidth;
  const armSyncRaw = Math.abs(leftRaiseRaw - rightRaiseRaw);
  const kneeSyncRaw = Math.abs(lKnee.y - rKnee.y) / shoulderWidth;
  const hipSyncRaw = Math.abs(lHip.y - rHip.y) / shoulderWidth;
  const torsoTiltRaw = Math.abs(((lShoulder.x + rShoulder.x) / 2) - ((lHip.x + rHip.x) / 2)) / shoulderWidth;

  jumpJackSmooth = jumpJackSmooth || {};
  const jumpAlpha = 0.52;
  jumpJackSmooth.ankleNorm = smoothMetric(jumpJackSmooth.ankleNorm, ankleNormRaw, jumpAlpha);
  jumpJackSmooth.leftRaise = smoothMetric(jumpJackSmooth.leftRaise, leftRaiseRaw, jumpAlpha);
  jumpJackSmooth.rightRaise = smoothMetric(jumpJackSmooth.rightRaise, rightRaiseRaw, jumpAlpha);
  jumpJackSmooth.armSync = smoothMetric(jumpJackSmooth.armSync, armSyncRaw, jumpAlpha);
  jumpJackSmooth.kneeSync = smoothMetric(jumpJackSmooth.kneeSync, kneeSyncRaw, jumpAlpha);
  jumpJackSmooth.hipSync = smoothMetric(jumpJackSmooth.hipSync, hipSyncRaw, jumpAlpha);
  jumpJackSmooth.torsoTilt = smoothMetric(jumpJackSmooth.torsoTilt, torsoTiltRaw, jumpAlpha);

  const metrics = jumpJackSmooth;
  const openCond = metrics.ankleNorm > 1.7 && metrics.leftRaise > 0.22 && metrics.rightRaise > 0.22 && metrics.armSync < 0.34 && metrics.torsoTilt < 0.3;
  const closeCond = metrics.ankleNorm < 1.48 && metrics.leftRaise < 0.02 && metrics.rightRaise < 0.02 && metrics.torsoTilt < 0.3;
  const synced = metrics.armSync < 0.34 && metrics.kneeSync < 0.38 && metrics.hipSync < 0.3;

  return { metrics, openCond, closeCond, synced };
}

function angleAt(a, b, c) {
  const abx = a.x - b.x;
  const aby = a.y - b.y;
  const cbx = c.x - b.x;
  const cby = c.y - b.y;
  const dot = abx * cbx + aby * cby;
  const mag = Math.hypot(abx, aby) * Math.hypot(cbx, cby);
  if (!mag) return 180;
  return Math.acos(Math.max(-1, Math.min(1, dot / mag))) * (180 / Math.PI);
}

function analyzeRehabSequence(landmarks, phaseIndex) {
  const lHip = landmarks[23];
  const rHip = landmarks[24];
  const lKnee = landmarks[25];
  const rKnee = landmarks[26];
  const lAnkle = landmarks[27];
  const rAnkle = landmarks[28];
  const lFoot = landmarks[31] || lAnkle;
  const rFoot = landmarks[32] || rAnkle;
  const lShoulder = landmarks[11];
  const rShoulder = landmarks[12];
  if (!lHip || !rHip || !lKnee || !rKnee || !lAnkle || !rAnkle || !lShoulder || !rShoulder) return null;

  const hipY = (lHip.y + rHip.y) / 2;
  const shoulderWidth = Math.max(0.06, pointDist(lShoulder, rShoulder));
  const leftLift = (lHip.y - lKnee.y) / shoulderWidth;
  const rightLift = (rHip.y - rKnee.y) / shoulderWidth;
  const liftStrength = Math.max(leftLift, rightLift);
  const liftSide = leftLift > rightLift ? 'left' : 'right';
  const sideKnee = liftSide === 'left' ? lKnee : rKnee;
  const sideHip = liftSide === 'left' ? lHip : rHip;
  const sideAnkle = liftSide === 'left' ? lAnkle : rAnkle;
  const kneeAngle = angleAt(sideHip, sideKnee, sideAnkle);
  const heelToHip = pointDist(sideAnkle, sideHip) / shoulderWidth;
  const trunkTilt = Math.abs(((lShoulder.x + rShoulder.x) / 2) - ((lHip.x + rHip.x) / 2)) / shoulderWidth;
  const leftKneeAngle = angleAt(lHip, lKnee, lAnkle);
  const rightKneeAngle = angleAt(rHip, rKnee, rAnkle);
  const leftAnkleFlex = angleAt(lKnee, lAnkle, lFoot);
  const rightAnkleFlex = angleAt(rKnee, rAnkle, rFoot);

  if (phaseIndex === 0) {
    const good = liftStrength > 0.34 && kneeAngle < 122 && trunkTilt < 0.26;
    const hints = [];
    if (liftStrength <= 0.34) hints.push('抬大腿更高一点，目标接近髋部高度。');
    if (kneeAngle >= 122) hints.push('屈膝再明显一些，保持单腿屈髋屈膝。');
    if (trunkTilt >= 0.26) hints.push('躯干保持稳定，避免身体侧倾。');
    return {
      phaseName: '屈髋抬大腿（单腿屈髋屈膝）',
      good,
      hints: hints.length ? hints : ['动作正确，请保持当前抬腿节奏。'],
    };
  }

  if (phaseIndex === 1) {
    const rearLift = (hipY - Math.min(lAnkle.y, rAnkle.y)) / shoulderWidth;
    const good = rearLift > 0.25 && trunkTilt < 0.3;
    const hints = [];
    if (rearLift <= 0.25) hints.push('后侧抬腿幅度再大一点。');
    if (trunkTilt >= 0.3) hints.push('核心收紧，保持躯干稳定。');
    return {
      phaseName: '后侧抬腿',
      good,
      hints: hints.length ? hints : ['动作正确，请保持后侧发力。'],
    };
  }

  if (phaseIndex === 2) {
    const good = heelToHip < 1.02 && kneeAngle < 96 && trunkTilt < 0.3;
    const hints = [];
    if (heelToHip >= 1.02) hints.push('脚后跟再贴近臀部一些。');
    if (kneeAngle >= 96) hints.push('后蹬时屈膝再充分。');
    if (trunkTilt >= 0.3) hints.push('保持上身直立，不要前倾。');
    return {
      phaseName: '后蹬腿（脚后跟贴近臀部）',
      good,
      hints: hints.length ? hints : ['动作正确，请保持后蹬节奏。'],
    };
  }

  const kickGood = (leftKneeAngle > 152 || rightKneeAngle > 152) && (leftAnkleFlex < 138 || rightAnkleFlex < 138);
  const hints = [];
  if (!(leftKneeAngle > 152 || rightKneeAngle > 152)) hints.push('伸膝再充分一些，腿尽量踢直。');
  if (!(leftAnkleFlex < 138 || rightAnkleFlex < 138)) hints.push('勾脚尖更明显一些，保持踝背屈。');
  if (trunkTilt >= 0.3) hints.push('坐位踢腿时躯干保持稳定。');
  return {
    phaseName: '坐位踢腿（伸膝勾脚尖）',
    good: kickGood && trunkTilt < 0.3,
    hints: hints.length ? hints : ['动作正确，请保持踢腿幅度。'],
  };
}

async function initPoseLandmarker() {
  if (!window.vision?.PoseLandmarker || !window.vision?.FilesetResolver) return false;
  if (!visionFileset) {
    visionFileset = await window.vision.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm');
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

function setInitialTrainingState(exerciseMode, followDuration) {
  resetPrimaryCueTracking();
  const correctionList = document.getElementById('correctionList');
  const humanDetectedText = document.getElementById('humanDetectedText');
  const currentPoseState = document.getElementById('currentPoseState');
  const actionHint = document.getElementById('actionHint');
  const squatTimerText = document.getElementById('squatTimerText');
  const poseEngineStatus = document.getElementById('poseEngineStatus');

  correctionList.innerHTML = '<li>动作建议：点击“开始检测”后将开启摄像头并进行骨架识别。</li>';
  setTextIfPresent(humanDetectedText, '人体识别：未检测到');
  setTextIfPresent(currentPoseState, '当前动作状态：未开始检测');
  setTextIfPresent(actionHint, exerciseMode === 'jumpingJack'
    ? '动作提示：开合跳检测将随视频播放立即开始'
    : (exerciseMode === 'rehabSequence'
      ? '动作提示：先检测屈髋抬大腿（单腿屈髋屈膝）'
      : (exerciseMode === 'mobilityFlow' ? '动作提示：跟随视频舒展全身，尽量保持头、肩、髋、膝完整入镜' : '动作提示：等待视频进入“靠墙静蹲”阶段…')));
  squatTimerText.textContent = exerciseMode === 'jumpingJack'
    ? '开合跳计数：0 次'
    : (exerciseMode === 'rehabSequence'
      ? '阶段完成：0 / 4'
      : (exerciseMode === 'mobilityFlow' ? `跟练进度：00:00 / ${followDuration}` : '靠墙静蹲计时：00:00'));
  setTextIfPresent(poseEngineStatus, '识别状态：待启动摄像头');
  speakTrainingCue([actionHint?.textContent || '', '点击开始检测后开启摄像头'], { force: true, minInterval: 0 });
}

function resetTrainingCounters(exerciseMode, followDuration) {
  resetPrimaryCueTracking();
  accumulatedHoldMs = 0;
  squatStartAt = null;
  jumpJackCount = 0;
  jumpJackState = 'ready';
  jumpJackSmooth = null;
  jumpOpenStableFrames = 0;
  jumpCloseStableFrames = 0;
  jumpStateFrameAge = 0;
  rehabPhaseIndex = 0;
  rehabPhaseStableFrames = 0;
  const squatTimerText = document.getElementById('squatTimerText');
  const correctionList = document.getElementById('correctionList');
  squatTimerText.textContent = exerciseMode === 'jumpingJack'
    ? '开合跳计数：0 次'
    : (exerciseMode === 'rehabSequence'
      ? '阶段完成：0 / 4'
      : (exerciseMode === 'mobilityFlow' ? `跟练进度：00:00 / ${followDuration}` : '靠墙静蹲计时：00:00'));
  correctionList.innerHTML = exerciseMode === 'rehabSequence'
    ? '<li>阶段已重置，请从屈髋抬大腿动作开始。</li>'
    : (exerciseMode === 'mobilityFlow'
      ? '<li>跟练已重置，请保持完整入镜并跟随视频节奏舒展身体。</li>'
      : '<li>计数已重置，请先回到合拢状态再开始动作。</li>');
  const firstHint = correctionList.querySelector('li')?.textContent || '';
  speakTrainingCue([firstHint], { force: true, minInterval: 0 });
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

async function startFollowTrainingDetection(exerciseMode, followDuration) {
  resetPrimaryCueTracking();
  const postureCamera = document.getElementById('postureCamera');
  const poseCanvas = document.getElementById('poseCanvas');
  const poseEngineStatus = document.getElementById('poseEngineStatus');
  const currentPoseState = document.getElementById('currentPoseState');
  const humanDetectedText = document.getElementById('humanDetectedText');
  const actionHint = document.getElementById('actionHint');
  const squatTimerText = document.getElementById('squatTimerText');
  const correctionList = document.getElementById('correctionList');
  const followVideo = document.getElementById('followTrainingVideo');

  if (detectionRunning) return;
  setTextIfPresent(poseEngineStatus, '识别状态：正在开启摄像头与 Pose Landmarker...');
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
    setTextIfPresent(poseEngineStatus, detectionBackend === 'landmarker'
      ? '识别状态：Pose Landmarker 运行中'
      : '识别状态：已切换到 MediaPipe Pose 兼容模式');
    setTextIfPresent(currentPoseState, exerciseMode === 'jumpingJack'
      ? '当前动作状态：检测中（开合跳）'
      : (exerciseMode === 'rehabSequence'
        ? '当前动作状态：检测中（分阶段康复训练）'
        : (exerciseMode === 'mobilityFlow' ? '当前动作状态：检测中（全身舒展跟练）' : '当前动作状态：检测中（等待标准靠墙下蹲）')));
  } catch (err) {
    const reason = err?.name === 'NotAllowedError'
      ? '摄像头权限被拒绝'
      : err?.name === 'NotFoundError'
        ? '未找到可用摄像头'
        : '模型加载失败或网络受限';
    setTextIfPresent(poseEngineStatus, `识别状态：启动失败（${reason}）`);
    correctionList.innerHTML = '<li>无法启动动作检测：请允许摄像头权限，并通过 https 或 localhost 打开页面后重试。</li>';
    speakTrainingCue([correctionList.querySelector('li')?.textContent || reason], { force: true, minInterval: 0 });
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
      const nowMs = performance.now();
      const result = poseLandmarker.detectForVideo(postureCamera, nowMs);
      landmarks = result?.landmarks?.[0] || null;
    } else if (detectionBackend === 'legacy' && legacyPose) {
      await legacyPose.send({ image: postureCamera });
      landmarks = legacyLandmarks;
    }

    ctx.clearRect(0, 0, vw, vh);
    const t = followVideo.currentTime || 0;
    let hints = [];

    if (landmarks) {
      setTextIfPresent(humanDetectedText, '人体识别：已检测到');
      drawPoseConnections(ctx, landmarks, vw, vh);

      if (exerciseMode === 'jumpingJack') {
        const ana = analyzeJumpingJack(landmarks);
        actionHint.textContent = '动作提示：开合跳（合拢 → 张开 → 合拢 为 1 次）';
        if (!ana) {
          hints = ['请完整进入画面以进行开合跳检测。'];
        } else {
          const { metrics, openCond, closeCond, synced } = ana;
          jumpStateFrameAge += 1;
          jumpOpenStableFrames = openCond ? jumpOpenStableFrames + 1 : 0;
          jumpCloseStableFrames = closeCond ? jumpCloseStableFrames + 1 : 0;

          if (jumpJackState === 'ready') {
            setTextIfPresent(currentPoseState, '当前动作状态：准备阶段（先回到合拢）');
            if (jumpCloseStableFrames >= 3) {
              jumpJackState = 'closed_ready';
              jumpStateFrameAge = 0;
            } else {
              hints.push('先回到合拢姿势：双脚并拢、双手自然下垂。');
            }
          } else if (jumpJackState === 'closed_ready') {
            setTextIfPresent(currentPoseState, '当前动作状态：合拢姿态');
            if (jumpOpenStableFrames >= 2) {
              jumpJackState = 'opened';
              jumpStateFrameAge = 0;
            }
          } else if (jumpJackState === 'opened') {
            setTextIfPresent(currentPoseState, '当前动作状态：张开姿态');
            if (jumpCloseStableFrames >= 2) {
              jumpJackCount += 1;
              jumpJackState = 'closed_ready';
              jumpStateFrameAge = 0;
              hints.push('动作正确，请保持。');
            } else if (jumpStateFrameAge > 120) {
              hints.push('动作做完整：请从张开回到合拢再计数。');
            }
          }

          if (metrics.leftRaise < 0.22 || metrics.rightRaise < 0.22) hints.push('手臂抬高一点。');
          if (metrics.ankleNorm < 1.7 && jumpJackState !== 'ready') hints.push('双脚再打开一点。');
          if (!synced) hints.push('注意左右同步。');
          if (metrics.torsoTilt > 0.3) hints.push('保持身体稳定。');
          if (!hints.length && jumpJackState !== 'ready') hints.push('动作正确，请保持。');

          squatTimerText.textContent = `开合跳计数：${jumpJackCount} 次`;
        }
      } else if (exerciseMode === 'rehabSequence') {
        let timelinePhase = 0;
        if (t >= 29) timelinePhase = 3;
        else if (t >= 19) timelinePhase = 2;
        else if (t >= 11) timelinePhase = 1;

        rehabPhaseIndex = Math.max(rehabPhaseIndex, timelinePhase);
        const phaseAnalysis = analyzeRehabSequence(landmarks, rehabPhaseIndex);
        const phaseNames = [
          '屈髋抬大腿（单腿屈髋屈膝）',
          '后侧抬腿',
          '后蹬腿（脚后跟贴近臀部）',
          '坐位踢腿（伸膝勾脚尖）',
        ];
        actionHint.textContent = `动作提示：当前阶段 - ${phaseNames[rehabPhaseIndex]}`;

        if (!phaseAnalysis) {
          hints = ['请完整进入画面以进行动作识别。'];
        } else {
          setTextIfPresent(currentPoseState, `当前动作状态：${phaseAnalysis.phaseName}`);
          if (phaseAnalysis.good) {
            rehabPhaseStableFrames += 1;
            hints = ['动作正确，请保持。'];
            if (rehabPhaseStableFrames >= 10 && rehabPhaseIndex < 3) {
              rehabPhaseIndex += 1;
              rehabPhaseStableFrames = 0;
              hints = [`很好！进入下一阶段：${phaseNames[rehabPhaseIndex]}`];
            }
          } else {
            rehabPhaseStableFrames = 0;
            hints = phaseAnalysis.hints;
          }
        }
        squatTimerText.textContent = `阶段完成：${Math.min(4, rehabPhaseIndex + (rehabPhaseStableFrames >= 10 ? 1 : 0))} / 4`;
      } else if (exerciseMode === 'mobilityFlow') {
        const keypoints = [11, 12, 23, 24, 25, 26, 27, 28];
        const visiblePoints = keypoints.filter((idx) => (landmarks[idx]?.visibility ?? 1) > 0.45).length;
        const leftShoulder = landmarks[11];
        const rightShoulder = landmarks[12];
        const leftHip = landmarks[23];
        const rightHip = landmarks[24];
        const leftAnkle = landmarks[27];
        const rightAnkle = landmarks[28];
        const shoulderTilt = leftShoulder && rightShoulder ? Math.abs(leftShoulder.y - rightShoulder.y) : 0;
        const hipTilt = leftHip && rightHip ? Math.abs(leftHip.y - rightHip.y) : 0;
        const legReach = leftHip && rightHip && leftAnkle && rightAnkle
          ? ((Math.abs(leftAnkle.y - leftHip.y) + Math.abs(rightAnkle.y - rightHip.y)) / 2)
          : 0;

        actionHint.textContent = '动作提示：跟随视频做全身舒展，保持动作缓慢、呼吸均匀';
        squatTimerText.textContent = `跟练进度：${formatClock(t * 1000)} / ${followDuration}`;

        if (visiblePoints < 6) {
          setTextIfPresent(currentPoseState, '当前动作状态：需调整站位');
          hints = ['请后退一点，让头、肩、髋、膝和脚踝尽量完整进入画面。'];
        } else {
          setTextIfPresent(currentPoseState, '当前动作状态：全身舒展跟练中');
          if (shoulderTilt > 0.08) hints.push('保持肩膀放松，尽量避免一高一低。');
          if (hipTilt > 0.1) hints.push('保持骨盆稳定，左右重心尽量均匀。');
          if (legReach < 0.18) hints.push('下肢动作可以再舒展开一些，但保持在舒适范围内。');
          if (!hints.length) hints.push('动作流畅，继续跟随视频节奏完成全身活动。');
        }
      } else if (t >= 20) {
        actionHint.textContent = '动作提示：靠墙静蹲（背贴墙、膝约90°、大腿接近水平）';
        const analysis = detectWallSquatCorrections(landmarks);
        if (analysis.standard) {
          hints = ['动作正确，请保持。'];
          setTextIfPresent(currentPoseState, '当前动作状态：标准靠墙静蹲');
          if (!squatStartAt) squatStartAt = Date.now();
          const ms = accumulatedHoldMs + (Date.now() - squatStartAt);
          squatTimerText.textContent = `靠墙静蹲计时：${formatClock(ms)}`;
        } else {
          hints = analysis.hints;
          setTextIfPresent(currentPoseState, '当前动作状态：姿势待调整');
          if (squatStartAt) {
            accumulatedHoldMs += Date.now() - squatStartAt;
            squatStartAt = null;
          }
          squatTimerText.textContent = `靠墙静蹲计时：${formatClock(accumulatedHoldMs)}`;
        }
      } else {
        actionHint.textContent = '动作提示：准备阶段，20 秒后开始靠墙静蹲检测';
        setTextIfPresent(currentPoseState, '当前动作状态：准备中');
        hints = ['请先背靠墙站好，双脚与肩同宽，准备下蹲。'];
        if (squatStartAt) {
          accumulatedHoldMs += Date.now() - squatStartAt;
          squatStartAt = null;
        }
        squatTimerText.textContent = `靠墙静蹲计时：${formatClock(accumulatedHoldMs)}`;
      }
    } else {
      setTextIfPresent(humanDetectedText, '人体识别：未检测到');
      hints = ['未检测到完整人体关键点，请完整进入镜头并保持光线充足。'];
    }

    correctionList.innerHTML = hints.map((hint) => `<li>${hint}</li>`).join('');
    schedulePrimaryHintSpeech(hints, actionHint?.textContent || '');
    detectRafId = window.requestAnimationFrame(() => { drawLoop(); });
  };

  detectRafId = window.requestAnimationFrame(() => { drawLoop(); });
}

function setupFollowTrainingPage() {
  const params = new URLSearchParams(window.location.search);
  const requestedVideoId = params.get('video');
  const item = videoItems.find((video) => video.id === requestedVideoId) || videoItems[0];
  const followItem = resolveVideoView(item);
  const followDuration = followItem?.duration || '00:00';
  const exerciseMode = getExerciseMode(item.id);
  activeVideoId = item.id;

  const followTitle = document.getElementById('followTrainingTitle');
  const followSource = document.getElementById('followTrainingSource');
  const followVideo = document.getElementById('followTrainingVideo');
  const startDetectBtn = document.getElementById('startDetectBtn');
  const resetCountBtn = document.getElementById('resetCountBtn');
  const backToIndexBtn = document.getElementById('backToIndexBtn');

  if (!followTitle || !followSource || !followVideo || !startDetectBtn || !resetCountBtn || !backToIndexBtn) return;

  followTitle.textContent = followItem.title;
  loadVideoWithFallback(followVideo, followSource, followItem.id);
  followVideo.currentTime = 0;
  followVideo.play().catch(() => {});
  setInitialTrainingState(exerciseMode, followDuration);

  resetCountBtn.onclick = () => {
    resetTrainingCounters(exerciseMode, followDuration);
  };

  startDetectBtn.onclick = async () => {
    await startFollowTrainingDetection(exerciseMode, followDuration);
  };

  backToIndexBtn.onclick = () => {
    stopSpeechPlayback();
    stopCameraStream();
    window.location.href = './index.html';
  };

  followVideo.addEventListener('ended', () => {
    const actionHint = document.getElementById('actionHint');
    if (actionHint) actionHint.textContent = '动作提示：本次跟练结束，建议做一点放松整理。';
    speakTrainingCue([actionHint?.textContent || '本次跟练结束，建议做一点放松整理。'], { force: true, minInterval: 0 });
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

document.addEventListener('DOMContentLoaded', setupFollowTrainingPage);
