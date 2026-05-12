const tabs = document.querySelectorAll('.menu-item');
const sections = document.querySelectorAll('.tab-content');

const todayDate = document.getElementById('todayDate');
const planGrid = document.getElementById('planGrid');
const careText = document.getElementById('careText');
const aiPlan = document.getElementById('aiPlan');
const restModal = document.getElementById('restModal');

const calendarWeek = document.getElementById('calendarWeek');
const calendarGrid = document.getElementById('calendarGrid');
const checkinBtn = document.getElementById('checkinBtn');
const checkinMinutes = document.getElementById('checkinMinutes');
const checkinType = document.getElementById('checkinType');
const fatigueLevel = document.getElementById('fatigueLevel');
const checkinMsg = document.getElementById('checkinMsg');
const healthScoreValue = document.getElementById('healthScoreValue');
const DEFAULT_WOMAN_AVATAR = './woman.png';
const DEFAULT_MAN_AVATAR = './man.png';

const state = {
  user: JSON.parse(localStorage.getItem('rehabUser') || 'null'),
  token: localStorage.getItem('rehabToken') || '',
  backendMode: false,
  users: JSON.parse(localStorage.getItem('rehabUsers') || '[]'),
  posts: JSON.parse(localStorage.getItem('rehabPosts') || '[]'),
  favorites: JSON.parse(localStorage.getItem('rehabFavorites') || '[]'),
  history: JSON.parse(localStorage.getItem('rehabHistory') || '[]'),
  checkins: JSON.parse(localStorage.getItem('rehabCheckins') || '[]'),
  followGraph: JSON.parse(localStorage.getItem('rehabFollowGraph') || '{}'),
  dmThreads: JSON.parse(localStorage.getItem('rehabDmThreads') || '{}'),
  profiles: JSON.parse(localStorage.getItem('rehabProfiles') || '{}'),
  userStore: JSON.parse(localStorage.getItem('rehabUserStore') || '{}'),
  dmPartners: [],
  unreadDmCount: 0,
  unreadByUser: {},
  activePostId: null,
  selectedProfile: null,
  communityComposer: {
    imageUrl: '',
    imageName: '',
    videoUrl: '',
    videoName: '',
    tags: [],
    mood: '',
    panel: '',
  },
  profileBioEditing: false,
};

const knowledgeData = [
  {
    title: '先热身，再开始',
    body: '开始居家训练前，先给身体一点准备时间。活动活动肩颈、手腕、脚踝，再做几次轻缓呼吸，能帮助身体慢慢进入状态。不是越快开始越好，而是让自己更舒服、更安心地动起来。',
  },
  {
    title: '动作慢一点更稳',
    body: '训练时不用急着追求速度，慢一点、稳一点，往往更容易找到发力感觉。尤其是刚开始练习时，先把动作路线做清楚，比一味做很多次更重要。给身体一点适应时间，就是很好的进步。',
  },
  {
    title: '累了就休息一下',
    body: '康复训练不是拼命坚持，而是学会听身体的话。如果练到明显发紧、发抖，或者感觉注意力开始分散，可以先停下来喝口水、调整呼吸。适当休息不是退步，而是在为下一次更好地完成动作做准备。',
  },
  {
    title: '小目标更容易坚持',
    body: '与其一开始给自己定很大的目标，不如先从每天几分钟开始。完成一次简单训练、一次打卡，都是值得肯定的小进步。把目标拆小，会更容易坚持，也更容易看见自己一点点变好。',
  },
  {
    title: '环境安全很重要',
    body: '居家训练前，记得看看身边环境是否整洁安全。地面尽量防滑，周围不要堆放容易碰倒的物品，椅子或扶手要稳固。训练空间准备得更安心，动作时也会更放松、更有底气。',
  },
  {
    title: '疼痛不是硬扛出来的',
    body: '训练时如果只是轻微发酸、发热，通常是身体在工作；但如果出现明显不适或感觉越来越难受，就要及时停下来观察。照顾好自己的感受，比勉强完成计划更重要，安全永远排在前面。',
  },
  {
    title: '打卡是给自己鼓励',
    body: '每天打卡不只是记录次数，更是在告诉自己：我在认真照顾身体。哪怕今天只完成了短短一组训练，也值得被看见。把过程记录下来，回头看时，你会更容易发现自己一直在稳稳前进。',
  },
  {
    title: '心情也需要被照顾',
    body: '康复有时候不会立刻看到变化，着急、失落都是很正常的感受。可以试着把注意力放在今天比昨天多做了一点点什么，而不是只盯着结果。允许自己慢一点，也是在认真和身体站在一起。',
  },
  {
    title: '规律作息能帮上忙',
    body: '训练之外，规律吃饭、早点休息、适量喝水，也会影响每天的状态。身体恢复往往不是靠某一次特别努力完成，而是靠许多平稳的小习惯慢慢累积起来。把日常照顾好，就是在支持康复。',
  },
  {
    title: '陪伴自己走长一点',
    body: '康复训练更像一段旅程，不需要和别人比较快慢。今天愿意开始、愿意坚持、愿意再试一次，就已经很了不起。请相信，每一次温和而认真的练习，都会在未来的某一天回到你身上。',
  },
];
const sportsData = [
  '2026 全国残疾人社区运动会新增轮椅篮球体验组。',
  '多地体育馆完成无障碍升级并开放康复时段。',
  '公益机构联合高校举办“运动康复开放周”。',
];

const sportsFeatureArticles = [
  {
    id: 'sports-a66',
    title: '中医医院提供“住养医护康”综合服务',
    cover: 'https://kangfu.app/wp-content/uploads/2025/02/661bc6eb75900af511933b2cf18d4d02.jpg',
    sourceUrl: 'https://kangfu.app/archives/66',
    publishDate: '2021年2月7日',
    contentBlocks: [
      { type: 'p', text: '“当时命保住就已经很好了，都要决定放弃了，经朋友介绍才来到了这里。”口齿清晰、说话流利的何先生完全让人想不到一个多月前的他刚经历了一场“生死搏斗”。' },
      { type: 'p', text: '而何先生口中的这里，正是由中华老字号九和堂在金山开设的第一家综合性中医医院——上海九和堂中医医院。今年6月份该院试营业以来，许多患者就慕名而来，目前三分之一的床位已经住满。' },
      { type: 'p', text: '前段时间，何先生在上班路上突发脑出血，全身多器官损伤，经过四十多天ICU治疗后转入九和堂中医医院做康复治疗。' },
      { type: 'p', text: '九和堂中医医院专家为他制定了全面的康复计划。同时康复治疗师也对何先生进行心理疏导，经过一个月多的康复治疗，何先生明显感觉到自己的身体在逐渐恢复。' },
      { type: 'p', text: '其实，从1933年到2021年，88年里“九和堂”以药材道地、货真价实、善待顾客、服务周到而闻名沪上，不仅获得国家商务部颁发的“中华老字号”称号，还赢得了大家的信赖。' },
      { type: 'p', text: '“我已经在这里康复住了两个多月，感觉这里的设施、医生各方面都不错。”81岁的张奶奶告诉记者。据介绍，经过两年多的筹备，上海市九和堂中医医院于2021年通过上海市卫健委审批正式对外营业。' },
      { type: 'p', text: '不负“中华老字号”的称号，上海市九和堂中医医院秉承传统中医药养生文化，参照二级中医医院设置，聚焦于中医学、老年医学、康复医学等学科领域，为金山区居民群众尤其是老年人，提供优质的“住、养、医、护、康”五位一体综合服务。' },
      { type: 'p', text: '据了解，上海市九和堂中医医院坐落于杭州湾大道128弄1号，医院设有中医科、内科、康复医学科等临床科室。目前，医院现有床位535张，一期开放150张，实施全年无假日门诊服务，并配备有手术室及各种先进的临床检验设备，可以满足广大患者的就医需求。' },
      { type: 'p', text: '“我们以‘质量、安全、体验、效率、效益’为基础，正在不断努力建设成为百姓信赖、政府放心、社会认可、行业领先的基层中医医院。”上海九和堂中医医院医疗院长徐庆平说道。' },
    ],
  },
  {
    id: 'sports-a12',
    title: '中国康复医疗需求增长，专科康复机构能否缓解“一床难求”？',
    cover: 'https://kangfu.app/wp-content/uploads/2025/01/a393022c7f4a81c778ec23b184519dbb.jpg',
    sourceUrl: 'https://kangfu.app/archives/12',
    publishDate: '2025年1月23日',
    contentBlocks: [
      { type: 'p', text: '中新网1月21日电(记者张尼) 过去，对于主流公立医院而言，由于创收少、病床周转慢，康复医学科通常被视为比较边缘的科室。但与之形成对比的是，中国对康复服务需求的不断增长，因此，供需矛盾亟待破解。' },
      { type: 'p', text: '据媒体此前报道，我国是全球康复需求最大的国家，康复需求总人数超过4.6亿人，其中包括超过4500万失能失智老年人群体、超7000万残疾人群体以及近3亿慢性病患者。' },
      { type: 'p', text: '以脑卒中为例，《中国脑卒中防治报告(2023)》数据显示，我国40岁及以上人群脑卒中现有患者达1242万，平均每10秒就有1人初发或复发脑卒中。这些患者中，很多在度过急性期后都需要更加专业的康复治疗。' },
      { type: 'p', text: '首都医科大学附属北京天坛医院神经外科主任医师刘海，在出席北京健嘉首届综合学术年会时向中新健康记者表示，患者是否得到专业康复治疗对后续回归正常生活的概率影响巨大，并且对于患者来说，从身体到心理的全方位护理是至关重要的。' },
      { type: 'p', text: '但现实是，由于公立医疗机构的资源有限，很难为所有患者提供这样的服务。近年来，尽管我国医疗卫生机构康复医学科床位数在不断增长，但在庞大的患者基数与服务需求对比下，供与需的矛盾依然存在。' },
      { type: 'p', text: '2021年，国家卫生健康委等八部门印发的《关于加快推进康复医疗工作发展的意见》中提出，支持和引导社会力量举办规模化、连锁化的康复医疗中心，增加辖区内提供康复医疗服务的医疗机构数量。鼓励有条件的基层医疗机构根据需要设置和增加提供康复医疗服务的床位。' },
      { type: 'p', text: '因此，在公立医疗机构之外，非公立医疗机构发挥资源优势、与公立医院形成互补，或许将成为一条新路径。' },
      { type: 'p', text: '就在本月，与天坛医院一路之隔、坐落于北京市丰台区鼎业未来健康产业园(北京天坛智能医工产业园)的北京健嘉康复医院正式开业。据该院医疗副院长杨连忠介绍，医院未来将聚焦脑促醒康复、脑卒中康复、重症康复等学科。' },
      { type: 'p', text: '截图自中国卫生健康统计年鉴。' },
      { type: 'p', text: '当然，这只是非公立医疗机构的一个缩影。根据国家卫健委发布的中国卫生健康统计年鉴数据，截至2017年，全国共有552家康复医院，公立康复医院为152家，到2021年时，全国康复医院数量达到810家，其中公立医院182家，4年间增加30家，显然，非公立医院数量增速明显快于公立医院。有分析指出，目前国内行业中非公立康复医疗服务机构优势明显且有效适配市场缺口，有望成为行业发展中坚力量。' },
      { type: 'p', text: '对此，刘海评价说，“当公立医院的医疗资源不足以覆盖所有病人的差异化需求时，在病人度过急性期后转移到专业的康复医院进行治疗，就会形成很好的衔接。一旦探索出成功的案例，它对全国的康复医院或者是康复医疗界都具有示范效应。”' },
      { type: 'p', text: '当然，除了床位数量，康复医师数量短缺也是未来需要解决的一大问题。' },
      { type: 'p', text: '“目前医学生的规培基本都是在临床科室，不会去康复科室，这也导致既懂临床又懂康复的人才是很缺乏的。我们也在着手新增和培养心血管康复治疗师、神经康复治疗师等既懂临床、又懂康复的多元化人才和团队。”北京健嘉康复医院重症康复病区主任医师郭海明接受中新健康采访时，道出了目前康复医学领域发展面临的人才培养问题。' },
      { type: 'p', text: '截图自《2022中国卫生健康统计年鉴》。' },
      { type: 'p', text: '记者注意到，官方公布的数据显示，2021年我国康复医院执业医师数量还不足2万。前述《关于加快推进康复医疗工作发展的意见》中提出，到2025年，每10万人口康复医师达到8人、康复治疗师达到12人。以此计算，2025年我国实际需要执业康复医师数约为11.2万名，可见，在我国康复医师的人才缺口仍然较大。' },
      { type: 'p', text: '在郭海明看来，未来，人才培养、临床亚专科的划分、床旁康复设备的迭代升级，都将是康复医学领域重点攻克的难题。' },
      { type: 'p', text: '而对于中国的广大患者来说，最重要的是提高康复服务的专业性、可及性，这是未来全行业需要探索的方向。(完)' },
    ],
  },
];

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
  v4: [
    './video3.mp4',
  ],
  v5: [
    './video4.mp4',
  ],
  v6: [
    './video5.mp4',
  ],
};
const digitalHumanDrills = [
  {
    id: 'arm-open-back',
    title: '展臂夹背',
    desc: '',
    mode: 'mobilityFlow',
    cue: '动作放慢一点，打开手臂并轻轻夹背，保持呼吸均匀。',
    modelPath: './models/man_optimized.glb',
  },
  {
    id: 'shoulder-open',
    title: '交叉臂拉伸',
    desc: '',
    mode: 'mobilityFlow',
    cue: '双臂交叉抱住身体，慢慢拉伸肩背，保持动作平稳。',
    modelPath: './models/arm_stretching_optimized.glb',
  },
  {
    id: 'deep-squat',
    title: '深蹲',
    desc: '',
    mode: 'mobilityFlow',
    cue: '下蹲时膝盖朝向脚尖方向，动作放慢，保持身体稳定。',
    modelPath: './models/squat_optimized.glb',
  },
];
let activeVideoId = videoItems[0].id;
let followPromptShown = false;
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

function resolveVideoView(item) {
  if (!item) return null;
  if (item.id === 'v2') return { ...item, ...video2Override };
  if (item.id === 'v3') return { ...item, ...video3Override };
  return item;
}
const defaultPlans = [
  ['晨间拉伸', '15分钟', '呼吸与上肢放松'],
  ['核心稳定', '20分钟', '坐姿平衡训练'],
  ['步态辅助', '25分钟', '步态矫正与耐力'],
  ['睡前舒缓', '12分钟', '肩颈与情绪放松'],
];

const therapyMap = {
  浙江: {
    杭州: [
      { name: '周晨', title: '神经康复理疗师', price: '¥198/次', mode: '支持上门' },
      { name: '林悦', title: '运动康复治疗师', price: '¥228/次', mode: '支持上门' },
    ],
    宁波: [{ name: '顾宁', title: '关节康复理疗师', price: '¥188/次', mode: '支持上门' }],
  },
  上海: {
    上海市: [
      { name: '陈峰', title: '脊柱康复理疗师', price: '¥260/次', mode: '支持上门' },
      { name: '徐晴', title: '儿童康复治疗师', price: '¥230/次', mode: '机构/上门' },
    ],
  },
  广东: {
    广州: [{ name: '黄杰', title: '术后康复理疗师', price: '¥210/次', mode: '支持上门' }],
    深圳: [{ name: '苏雅', title: '姿态矫正理疗师', price: '¥240/次', mode: '支持上门' }],
  },
};

const shopItems = [
  { category: '助行设备', name: '轻量助行器', price: '¥299', img: './轻量助行器.png' },
  { category: '康复训练', name: '弹力训练带套装', price: '¥69', img: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600' },
  { category: '理疗器械', name: '便携筋膜放松仪', price: '¥199', img: 'https://images.unsplash.com/photo-1593079831268-3381b0db4a77?w=600' },
  { category: '康复训练', name: '平衡训练垫', price: '¥159', img: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600' },
  { category: '理疗器械', name: '热敷理疗护膝', price: '¥129', img: 'https://images.unsplash.com/photo-1584467735871-10c1a977fd2c?w=600' },
  { category: '助行设备', name: '折叠防滑拐杖', price: '¥89', img: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?w=600' },
];

function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

async function apiRequest(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (state.token) headers.Authorization = `Bearer ${state.token}`;
  const response = await fetch(path, { ...options, headers });
  const text = await response.text();
  let data = {};
  if (text) {
    try {
      data = JSON.parse(text);
    } catch (error) {
      data = {};
    }
  }
  if (!response.ok) {
    throw new Error(data.error || `请求失败（${response.status}）`);
  }
  return data;
}

function syncProfilesFromUsers() {
  const nextProfiles = {};
  (state.users || []).forEach((user) => {
    nextProfiles[user.id] = {
      bio: user.bio || '这个人很神秘，什么都没有留下。',
      avatar: normalizeAvatarUrl(user.avatar),
    };
  });
  state.profiles = nextProfiles;
}

function syncRemoteState(payload = {}) {
  state.backendMode = true;
  state.user = payload.user || null;
  state.users = payload.users || [];
  state.posts = payload.posts || [];
  state.favorites = payload.favorites || [];
  state.history = payload.history || [];
  state.checkins = payload.checkins || [];
  state.dmPartners = payload.dmPartners || [];
  state.followingIds = payload.followingIds || [];
  state.followersCountValue = payload.followersCount || 0;
  state.unreadDmCount = payload.unreadDmCount || 0;
  state.unreadByUser = payload.unreadByUser || {};
  syncProfilesFromUsers();
  save('rehabUser', state.user);
}

function persistSession(user, token) {
  state.user = user;
  state.token = token;
  localStorage.setItem('rehabToken', token);
  save('rehabUser', user);
}

function clearSession() {
  state.user = null;
  state.token = '';
  localStorage.removeItem('rehabToken');
  localStorage.removeItem('rehabUser');
}

async function loadBootstrap() {
  try {
    const payload = await apiRequest('/api/bootstrap');
    syncRemoteState(payload);
  } catch (error) {
    state.backendMode = false;
  }
}

function formatTimeLabel(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function getPostById(postId) {
  if (state.backendMode) {
    return (state.posts || []).find((item) => String(item.id) === String(postId)) || null;
  }
  return (userBucket().posts || []).find((item) => String(item.id) === String(postId)) || null;
}

function summarizeText(text, limit = 92) {
  const safe = (text || '').trim();
  if (safe.length <= limit) return safe;
  return `${safe.slice(0, limit)}...`;
}

function escapeHtml(text = '') {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function normalizeAvatarUrl(value) {
  const safe = (value || '').trim();
  return safe || DEFAULT_WOMAN_AVATAR;
}

function profileAvatarForUserId(userId) {
  if (!userId) return DEFAULT_WOMAN_AVATAR;
  const profileAvatar = state.profiles?.[userId]?.avatar;
  const userAvatar = (state.users || []).find((user) => user.id === userId)?.avatar;
  return normalizeAvatarUrl(profileAvatar || userAvatar);
}

function currentAvatar() {
  return currentUser() ? profileAvatarForUserId(currentUser().id) : DEFAULT_WOMAN_AVATAR;
}

function summarizeProfileText(text, limit = 24) {
  const safe = (text || '').trim();
  if (safe.length <= limit) return safe;
  return `${safe.slice(0, limit)}...`;
}

function syncProfileBioEditor() {
  const bioInput = document.getElementById('profileBioInput');
  const saveBioBtn = document.getElementById('saveBioBtn');
  const editable = Boolean(currentUser()) && state.profileBioEditing;
  if (bioInput) {
    bioInput.readOnly = !editable;
    bioInput.classList.toggle('is-readonly', !editable);
  }
  if (saveBioBtn) {
    saveBioBtn.textContent = editable ? '完成' : '编辑简介';
    saveBioBtn.classList.add('mini-action-btn');
  }
}

function cleanupProfilePanels() {
  ['historyList', 'dmThread', 'noDisturb'].forEach((id) => {
    document.getElementById(id)?.closest('article')?.remove();
  });
}

const communityPreviewPool = [
  './video.png',
  './video1.png',
  './video2.png',
  './video3.png',
  './video4.png',
  './video5.png',
];

function normalizePostId(post, postKey) {
  return post?.id ?? postKey ?? 0;
}

function createLocalPostId() {
  return `local-post-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

function createLocalCommentId() {
  return `local-comment-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

function createLocalComment(content, replyMeta = {}) {
  const me = currentUser();
  return {
    id: createLocalCommentId(),
    authorId: me?.id || 'guest',
    author: me?.username || '匿名朋友',
    content,
    time: new Date().toISOString(),
    parentCommentId: replyMeta.parentCommentId || null,
    replyToUserId: replyMeta.replyToUserId || '',
    replyToName: replyMeta.replyToName || '',
  };
}

function normalizeLocalComment(comment, index = 0) {
  if (!comment) return createLocalComment('');
  if (typeof comment === 'string') {
    return {
      id: `legacy-comment-${index}`,
      authorId: 'guest',
      author: '匿名朋友',
      content: comment,
      time: new Date().toISOString(),
      parentCommentId: null,
      replyToUserId: '',
      replyToName: '',
    };
  }
  return {
    id: comment.id || `legacy-comment-${index}`,
    authorId: comment.authorId || comment.author_id || 'guest',
    author: comment.author || '匿名朋友',
    content: comment.content || '',
    time: comment.time || comment.created_at || new Date().toISOString(),
    parentCommentId: comment.parentCommentId || comment.parent_comment_id || null,
    replyToUserId: comment.replyToUserId || comment.reply_to_user_id || '',
    replyToName: comment.replyToName || comment.reply_to_name || '',
  };
}

function normalizeLocalPost(post, index = 0) {
  const normalizedComments = (post.comments || []).map((comment, commentIndex) => normalizeLocalComment(comment, commentIndex));
  const me = currentUser();
  return {
    ...post,
    id: post.id || `legacy-post-${index}`,
    author: post.author || me?.username || '匿名朋友',
    author_id: post.author_id || me?.id || 'guest',
    authorAvatar: normalizeAvatarUrl(post.authorAvatar || profileAvatarForUserId(post.author_id || me?.id || 'guest')),
    title: post.title || summarizeText(post.content, 18),
    category: post.category || '经验交流',
    likes: Number(post.likes || 0),
    comments: normalizedComments,
    commentCount: normalizedComments.length,
    created_at: post.created_at || post.time || new Date().toISOString(),
    tags: Array.isArray(post.tags) ? post.tags : [],
    mood: post.mood || '',
    imageUrl: post.imageUrl || '',
    imageName: post.imageName || '',
    videoUrl: post.videoUrl || '',
    videoName: post.videoName || '',
  };
}

function normalizeLocalCommunityData() {
  if (state.backendMode) return;
  let changed = false;
  Object.keys(state.userStore || {}).forEach((key) => {
    const bucket = state.userStore[key];
    if (!bucket?.posts) return;
    const nextPosts = bucket.posts.map((post, index) => {
      const normalized = normalizeLocalPost(post, index);
      if (JSON.stringify(normalized) !== JSON.stringify(post)) changed = true;
      return normalized;
    });
    bucket.posts = nextPosts;
  });
  if (changed) saveUserBucket();
}

function previewIndexForPost(post, postKey) {
  const raw = String(normalizePostId(post, postKey));
  const total = raw.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return total % communityPreviewPool.length;
}

function previewImageForPost(post, postKey) {
  if (post?.imageUrl) return post.imageUrl;
  return communityPreviewPool[previewIndexForPost(post, postKey)];
}

function communityRoleForPost(post) {
  const score = (post.likes || 0) + (post.commentCount ?? (post.comments || []).length);
  if (score >= 10) return '康复达人';
  if ((post.category || '').includes('日记')) return '坚持打卡';
  if ((post.category || '').includes('互助')) return '暖心互助';
  return '复能伙伴';
}

function primaryCategoryFromComposer(tags = []) {
  const preferred = ['经验交流', '求助提问', '康复日记', '暖心互助'];
  return preferred.find((item) => tags.includes(item)) || '经验交流';
}

function composerState() {
  return state.communityComposer;
}

function clearComposerPanel() {
  composerState().panel = '';
  renderComposerAssistPanel();
}

function resetComposerState() {
  const composer = composerState();
  composer.imageUrl = '';
  composer.imageName = '';
  composer.videoUrl = '';
  composer.videoName = '';
  composer.tags = [];
  composer.mood = '';
  composer.panel = '';
  renderComposerSelectionSummary();
  renderComposerAssistPanel();
}

function renderComposerSelectionSummary() {
  const wrap = document.getElementById('communityComposerSummary');
  if (!wrap) return;
  const composer = composerState();
  const items = [];
  if (composer.imageName) {
    items.push(`
      <div class="composer-media-preview-card">
        <div class="composer-media-preview-thumb">
          <img src="${composer.imageUrl}" alt="${escapeHtml(composer.imageName)}" />
        </div>
        <div class="composer-media-preview-meta">
          <span class="composer-media-preview-type">图片</span>
          <span class="composer-media-preview-name">${escapeHtml(composer.imageName)}</span>
        </div>
        <button class="composer-remove-chip" type="button" data-remove-type="image" aria-label="删除图片">×</button>
      </div>
    `);
  }
  if (composer.videoName) {
    items.push(`
      <div class="composer-media-preview-card">
        <div class="composer-media-preview-thumb">
          <video src="${composer.videoUrl}" controls preload="metadata"></video>
        </div>
        <div class="composer-media-preview-meta">
          <span class="composer-media-preview-type">视频</span>
          <span class="composer-media-preview-name">${escapeHtml(composer.videoName)}</span>
        </div>
        <button class="composer-remove-chip" type="button" data-remove-type="video" aria-label="删除视频">×</button>
      </div>
    `);
  }
  composer.tags.forEach((tag) => items.push(`
    <span class="composer-picked-chip">
      #${escapeHtml(tag)}
      <button class="composer-remove-chip" type="button" data-remove-type="tag" data-tag-value="${escapeHtml(tag)}" aria-label="删除标签">×</button>
    </span>
  `));
  if (composer.mood) {
    items.push(`
      <span class="composer-picked-chip">
        心情 ${escapeHtml(composer.mood)}
        <button class="composer-remove-chip" type="button" data-remove-type="mood" aria-label="删除心情">×</button>
      </span>
    `);
  }
  wrap.innerHTML = items.join('');
  wrap.classList.toggle('hidden', items.length === 0);
}

function renderComposerAssistPanel() {
  const panel = document.getElementById('communityComposerPanel');
  if (!panel) return;
  const composer = composerState();
  if (!composer.panel) {
    panel.classList.add('hidden');
    panel.innerHTML = '';
    return;
  }
  panel.classList.remove('hidden');
  if (composer.panel === 'tags') {
    const suggestions = ['经验交流', '求助提问', '康复日记', '暖心互助', '拉伸训练', '居家康复'];
    panel.innerHTML = `
      <div class="composer-panel-box">
        <h4>添加标签</h4>
        <div class="composer-tag-input-row">
          <input id="composerCustomTagInput" placeholder="输入自定义标签，回车或点添加" />
          <button id="composerAddCustomTagBtn" class="pill-btn">添加</button>
        </div>
        <div class="composer-panel-section">
          <div class="composer-panel-label">可选标签</div>
          <div class="composer-tag-grid">
            ${suggestions.map((tag) => `<button class="composer-option-chip ${composer.tags.includes(tag) ? 'active' : ''}" data-tag-value="${escapeHtml(tag)}">${escapeHtml(tag)}</button>`).join('')}
          </div>
        </div>
      </div>
    `;
    const input = document.getElementById('composerCustomTagInput');
    input?.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        addComposerCustomTag();
      }
    });
    document.getElementById('composerAddCustomTagBtn')?.addEventListener('click', addComposerCustomTag);
    return;
  }
  if (composer.panel === 'mood') {
    const emojis = ['😀', '🥳', '💪', '😊', '😌', '🤗', '🔥', '🌈'];
    panel.innerHTML = `
      <div class="composer-panel-box">
        <h4>选择心情</h4>
        <div class="composer-emoji-grid">
          ${emojis.map((emoji) => `<button class="composer-emoji-btn ${composer.mood === emoji ? 'active' : ''}" data-mood-value="${emoji}">${emoji}</button>`).join('')}
        </div>
      </div>
    `;
  }
}

function addComposerCustomTag() {
  const input = document.getElementById('composerCustomTagInput');
  const value = input?.value.trim();
  if (!value) return;
  const composer = composerState();
  if (!composer.tags.includes(value)) composer.tags.push(value);
  if (input) input.value = '';
  renderComposerSelectionSummary();
  renderComposerAssistPanel();
}

function communityPostsSource() {
  if (state.backendMode) return state.posts;
  normalizeLocalCommunityData();
  return userBucket().posts;
}

function buildCommunitySidebar() {
  const posts = communityPostsSource();
  const topicList = document.getElementById('communityTopicList');
  const championList = document.getElementById('communityChampionList');
  const composerAvatar = document.getElementById('communityComposerAvatar');
  const me = currentUser();

  if (composerAvatar) {
    const avatar = me ? profileAvatarForUserId(me.id) : DEFAULT_WOMAN_AVATAR;
    composerAvatar.src = avatar;
  }

  if (topicList) {
    const topicStats = new Map();
    posts.forEach((post) => {
      const topic = post.category || '社区动态';
      const nextValue = (topicStats.get(topic) || 0) + 1;
      topicStats.set(topic, nextValue);
    });
    const topics = [...topicStats.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);
    topicList.innerHTML = topics.length
      ? topics.map(([topic, count], index) => `
        <div class="community-rank-item">
          <div class="community-rank-tag">
            <span class="community-rank-no">${index + 1}</span>
            <strong>#${topic}</strong>
          </div>
          <span>${count} 帖</span>
        </div>
      `).join('')
      : '<div class="community-empty">还没有话题数据，先来发第一条帖子吧。</div>';
  }

  if (championList) {
    const userStats = new Map();
    posts.forEach((post, index) => {
      const key = post.author_id || post.author || `guest-${index}`;
      const current = userStats.get(key) || {
        name: post.author || '匿名朋友',
        avatar: profileAvatarForUserId(key),
        score: 0,
      };
      current.score += 3 + (post.likes || 0) + (post.commentCount ?? (post.comments || []).length);
      userStats.set(key, current);
    });
    const champions = [...userStats.values()]
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
    championList.innerHTML = champions.length
      ? champions.map((user) => `
        <div class="community-user-item">
          <div class="community-user-meta">
            <img src="${user.avatar}" alt="${user.name}" />
            <div>
              <strong>${user.name}</strong>
              <div class="meta-line"><span>康复达人</span></div>
            </div>
          </div>
          <span>${user.score} 分</span>
        </div>
      `).join('')
      : '<div class="community-empty">还没有达人上榜。</div>';
  }
}

function commentTree(comments = []) {
  const byParent = {};
  comments.forEach((comment) => {
    const key = comment.parentCommentId || 'root';
    byParent[key] = byParent[key] || [];
    byParent[key].push(comment);
  });
  return byParent;
}

function refreshUnreadBadge() {
  const badge = document.getElementById('dmUnreadBadge');
  if (!badge) return;
  const total = state.unreadDmCount || 0;
  badge.textContent = String(total);
  badge.classList.toggle('hidden', total <= 0);
}

function buildPostCardHtml(post, postKey, active = false) {
  const postId = normalizePostId(post, postKey);
  const avatar = profileAvatarForUserId(post.author_id || postKey);
  const commentCount = post.commentCount ?? (post.comments || []).length;
  const title = post.title || summarizeText(post.content, 26);
  const summary = summarizeText(post.content, 88);
  const preview = previewImageForPost(post, postKey);
  const likes = post.likes || 0;
  const role = communityRoleForPost(post);
  const hasMedia = Boolean(post.imageUrl || post.videoUrl);
  const previewHtml = hasMedia ? `
      <div class="community-preview-row">
        <div class="community-preview">
          ${post.videoUrl ? `<video src="${post.videoUrl}" muted playsinline preload="metadata"></video>` : `<img src="${preview}" alt="${escapeHtml(title)}" />`}
          <span class="community-preview-play">▶</span>
        </div>
        <p class="community-snippet community-preview-text">${summary}</p>
      </div>
    ` : `<p class="community-snippet">${summary}</p>`;
  return `
    <article class="community-card ${active ? 'is-active' : ''}">
      <div class="community-card-head">
        <div class="community-author">
          <img src="${avatar}" alt="${post.author}" />
          <div class="community-author-info">
            <div class="community-author-line">
              <button class="community-author-name open-user-profile" data-user-id="${post.author_id || ''}">${post.author}</button>
              <span class="community-role-badge">${role}</span>
            </div>
            <div class="meta-line">
              <span>${formatTimeLabel(post.created_at || post.time)}</span>
            </div>
          </div>
        </div>
        <button class="secondary-btn community-more-btn open-post-detail" data-post-id="${postId}">展开</button>
      </div>
      <div>
        <h4 class="community-title">${title}</h4>
      </div>
      ${previewHtml}
      <div class="meta-line">
        <span class="tag-chip">${post.category || '社区动态'}</span>
        ${post.mood ? `<span class="tag-chip">${post.mood}</span>` : ''}
        ${(post.tags || []).filter((tag) => tag !== post.category).slice(0, 2).map((tag) => `<span class="tag-chip">#${escapeHtml(tag)}</span>`).join('')}
      </div>
      <div class="community-stat-row">
        <span class="community-stat">👍 ${likes}</span>
        <span class="community-stat">💬 ${commentCount}</span>
        <span class="community-stat">↗ 分享</span>
      </div>
      <div class="post-actions">
        <button onclick="likePost('${postId}')">点赞</button>
        <button onclick="favPost('${postId}')">收藏</button>
        <button class="open-post-detail" data-post-id="${postId}">展开讨论</button>
      </div>
    </article>
  `;
}

function buildCommentBranchHtml(commentMap, parentId = 'root') {
  const items = commentMap[parentId] || [];
  return items.map((comment) => {
    const replyLabel = comment.replyToName ? `回复 ${comment.replyToName}` : '回复';
    const childHtml = buildCommentBranchHtml(commentMap, comment.id);
    const replyAction = state.backendMode && currentUser()
      ? `<div class="comment-actions"><button class="secondary-btn reply-comment-btn" data-comment-id="${comment.id}" data-reply-to-user-id="${comment.authorId}" data-reply-to-name="${comment.author}">${replyLabel}</button></div>`
      : '';
    return `
      <div class="${parentId === 'root' ? 'comment-item' : 'reply-item'}">
        ${parentId === 'root' ? `<img class="comment-avatar" src="${profileAvatarForUserId(comment.authorId)}" alt="${comment.author}" />` : ''}
        <div class="comment-main">
          <div class="meta-line">
            <button class="secondary-btn open-user-profile" data-user-id="${comment.authorId}">${comment.author}</button>
            <span>${formatTimeLabel(comment.time)}</span>
            ${comment.replyToName ? `<span>→ ${comment.replyToName}</span>` : ''}
          </div>
          <div class="comment-text">${comment.content}</div>
          ${replyAction}
          <div id="reply-form-${comment.id}" class="reply-form hidden">
            <div class="comment-row">
              <input id="reply-input-${comment.id}" placeholder="写下你的回复" />
              <button class="pill-btn submit-reply-btn" data-comment-id="${comment.id}" data-reply-to-user-id="${comment.authorId}">发送</button>
            </div>
          </div>
          ${childHtml ? `<div class="replies-list">${childHtml}</div>` : ''}
        </div>
      </div>
    `;
  }).join('');
}

function activeUserKey() {
  return currentUser()?.id || '__guest__';
}

function userBucket() {
  const k = activeUserKey();
  if (!state.userStore[k]) {
    state.userStore[k] = { posts: [], favorites: [], history: [], checkins: [], likedPostIds: [], daily: {} };
    save('rehabUserStore', state.userStore);
  }
  if (!state.userStore[k].daily) {
    state.userStore[k].daily = {};
    save('rehabUserStore', state.userStore);
  }
  return state.userStore[k];
}

function saveUserBucket() {
  save('rehabUserStore', state.userStore);
}

function ensureUserModel() {
  let changed = false;
  state.users = state.users.map((u, idx) => {
    if (!u.id) {
      changed = true;
      return { ...u, id: `U${1000 + idx}`, avatar: normalizeAvatarUrl(u.avatar) };
    }
    if (!u.avatar) {
      changed = true;
      return { ...u, avatar: DEFAULT_WOMAN_AVATAR };
    }
    return u;
  });
  const removedSeedIds = new Set(['U2001', 'U2002']);
  const removedSeedNames = new Set(['阳光小宇', '康复小林']);
  const nextUsers = state.users.filter((u) => !removedSeedIds.has(u.id) && !removedSeedNames.has(u.username));
  if (nextUsers.length !== state.users.length) {
    state.users = nextUsers;
    Object.keys(state.profiles).forEach((id) => {
      if (removedSeedIds.has(id)) delete state.profiles[id];
    });
    Object.keys(state.followGraph || {}).forEach((id) => {
      if (removedSeedIds.has(id)) delete state.followGraph[id];
      else state.followGraph[id] = (state.followGraph[id] || []).filter((targetId) => !removedSeedIds.has(targetId));
    });
    changed = true;
  }
  state.users.forEach((u) => {
    if (!state.profiles[u.id]) {
      state.profiles[u.id] = {
        bio: '热爱康复训练与互助交流。',
        avatar: DEFAULT_WOMAN_AVATAR,
      };
      changed = true;
    }
    if (!state.profiles[u.id].avatar) {
      state.profiles[u.id].avatar = DEFAULT_WOMAN_AVATAR;
      changed = true;
    }
  });
  if (!state.userStore.__guest__) {
    state.userStore.__guest__ = {
      posts: state.posts || [],
      favorites: state.favorites || [],
      history: state.history || [],
      checkins: state.checkins || [],
      likedPostIds: [],
      daily: {},
    };
    changed = true;
  }

  Object.keys(state.userStore).forEach((k) => {
    if (!state.userStore[k].daily) {
      state.userStore[k].daily = {};
      changed = true;
    }
  });

  if (state.user && !state.user.id) {
    const found = state.users.find((u) => u.username === state.user.username);
    if (found) {
      state.user = { id: found.id, username: found.username };
      changed = true;
    }
  }
  if (changed) {
    save('rehabUsers', state.users);
    save('rehabProfiles', state.profiles);
    save('rehabUser', state.user);
    save('rehabUserStore', state.userStore);
  }
}

function currentUser() {
  if (!state.user) return null;
  if (state.backendMode) return state.user;
  return state.users.find((u) => u.id === state.user.id) || null;
}

function switchTab(tabId) {
  if (tabId !== 'followTraining') {
    const followVideo = document.getElementById('followTrainingVideo');
    if (followVideo && !followVideo.paused) followVideo.pause();
    stopCameraStream();
  }
  tabs.forEach((b) => b.classList.toggle('active', b.dataset.tab === tabId));
  sections.forEach((s) => s.classList.toggle('active', s.id === tabId));
}

function syncUserUI() {
  const user = currentUser();
  const name = user?.username || '朋友';
  document.getElementById('welcomeName').textContent = name;
  document.getElementById('sideName').textContent = user?.username || '访客用户';
  document.getElementById('sideState').textContent = user ? `ID:${user.id}` : '未登录';
  refreshUnreadBadge();
  syncProfileAuthVisibility();
}

function syncProfileAuthVisibility() {
  const block = document.getElementById('profileAuthBlock');
  const logout2 = document.getElementById('logoutBtn2');
  const loggedIn = Boolean(currentUser());
  if (block) {
    block.classList.toggle('hidden', loggedIn);
    block.style.display = loggedIn ? 'none' : '';
  }
  if (logout2) logout2.classList.toggle('hidden', !loggedIn);
}

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function todayMetrics() {
  const box = userBucket();
  box.daily[todayKey()] = box.daily[todayKey()] || { articleReads: [], videoReads: [], exercise: 0 };
  return box.daily[todayKey()];
}

function renderHealthScore() {
  if (healthScoreValue) healthScoreValue.textContent = '95';
}


function renderPlans(plans = defaultPlans) {
  planGrid.innerHTML = plans.map((p) => `<div class="plan-item"><h4>${p[0]}</h4><p>${p[1]}</p><small>${p[2]}</small></div>`).join('');
}

function renderCalendar() {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  const today = now.getDate();
  const firstDay = new Date(y, m, 1);
  const lastDate = new Date(y, m + 1, 0).getDate();
  const weekLabels = ['一', '二', '三', '四', '五', '六', '日'];
  calendarWeek.innerHTML = weekLabels.map((w) => `<div>${w}</div>`).join('');

  const monthPrefix = `${y}-${String(m + 1).padStart(2, '0')}-`;
  const checkins = state.backendMode && currentUser() ? state.checkins : userBucket().checkins;
  const doneDays = new Set(checkins.filter((c) => c.date.startsWith(monthPrefix)).map((c) => Number(c.date.slice(-2))));

  const startOffset = (firstDay.getDay() + 6) % 7;
  const cells = [];
  for (let i = 0; i < startOffset; i += 1) cells.push('<div></div>');
  for (let d = 1; d <= lastDate; d += 1) {
    const isToday = d === today;
    const isDone = doneDays.has(d);
    cells.push(`<div class="day-cell ${isToday ? 'today' : ''} ${isDone ? 'done' : ''}"><div class="day-num">${d}</div><div class="day-mark"></div></div>`);
  }
  calendarGrid.innerHTML = cells.join('');
}

function renderList(elId, list, category) {
  const daily = todayMetrics();
  const scored = new Set(daily.articleReads);
  const targetEl = document.getElementById(elId);
  if (!targetEl) return;
  const isKnowledgeCards = elId === 'knowledgeList';
  targetEl.classList.toggle('knowledge-card-grid', isKnowledgeCards);
  targetEl.innerHTML = list
    .map((item, idx) => {
      const readId = `${category}-${idx}`;
      const readDone = scored.has(readId);
      if (isKnowledgeCards && typeof item === 'object') {
        const collectValue = `${item.title}：${item.body}`;
        return `
          <article class="knowledge-card">
            <h3>${item.title}</h3>
            <p>${item.body}</p>
            <div class="knowledge-card-actions">
              <button class="hub-btn collect-btn" data-category="${category}" data-item="${collectValue}">收藏</button>
            </div>
          </article>
        `;
      }
      return `<div>${item} <button class="hub-btn collect-btn" data-category="${category}" data-item="${item}">收藏</button> <button class="hub-btn read-btn" data-read-id="${readId}">${readDone ? '已计分' : '阅读1分钟计分'}</button></div>`;
    })
    .join('');
}

function renderSportsSection() {
  const featured = document.getElementById('sportsFeatured');
  const detail = document.getElementById('sportsArticleDetail');
  const legacyList = document.getElementById('sportsList');
  if (!featured || !detail) return;

  featured.innerHTML = sportsFeatureArticles
    .map((article) => `
      <article class="sports-feature-card" data-sports-article-id="${article.id}">
        <img src="${article.cover}" alt="${article.title}" />
        <div class="sports-feature-meta">
          <h3>${article.title}</h3>
          <p>${article.publishDate} · 点击阅读正文</p>
        </div>
      </article>
    `)
    .join('');

  const openDetail = (articleId) => {
    const target = sportsFeatureArticles.find((x) => x.id === articleId);
    if (!target) return;

    const blocks = (target.contentBlocks && target.contentBlocks.length
      ? target.contentBlocks
      : (target.paragraphs || []).map((p) => ({ type: 'p', text: p })))
      .map((block) => {
        if (block.type === 'img') return `<img src="${block.src}" alt="${block.alt || target.title}" />`;
        return `<p>${block.text || ''}</p>`;
      })
      .join('');
    detail.innerHTML = `
      <button id="sportsArticleBack" class="pill-btn ghost">返回资讯列表</button>
      <h3>${target.title}</h3>
      <img src="${target.cover}" alt="${target.title}" />
      ${blocks}
    `;
    detail.classList.remove('hidden');

    const backBtn = document.getElementById('sportsArticleBack');
    backBtn?.addEventListener('click', () => {
      detail.classList.add('hidden');
      detail.innerHTML = '';
    });
  };

  featured.querySelectorAll('[data-sports-article-id]').forEach((el) => {
    el.addEventListener('click', () => openDetail(el.dataset.sportsArticleId));
  });

  if (legacyList) {
    legacyList.innerHTML = '';
    legacyList.classList.add('hidden');
  }
}

async function addFavorite(item, category) {
  if (state.backendMode && currentUser()) {
    try {
      const payload = await apiRequest('/api/favorites', {
        method: 'POST',
        body: JSON.stringify({ item, category }),
      });
      state.favorites = payload.favorites || [];
      renderProfileData();
      return;
    } catch (error) {
      console.error(error);
    }
  }
  const box = userBucket();
  box.favorites.unshift({ item, category, time: new Date().toLocaleString('zh-CN') });
  box.favorites = box.favorites.slice(0, 50);
  saveUserBucket();
  renderProfileData();
}

async function addHistory(item) {
  if (state.backendMode && currentUser()) {
    try {
      const payload = await apiRequest('/api/history', {
        method: 'POST',
        body: JSON.stringify({ item }),
      });
      state.history = payload.history || [];
      renderProfileData();
      return;
    } catch (error) {
      console.error(error);
    }
  }
  const box = userBucket();
  box.history.unshift(`${new Date().toLocaleTimeString('zh-CN')} ${item}`);
  box.history = box.history.slice(0, 80);
  saveUserBucket();
  renderProfileData();
}

function videoCommentsStore() {
  return JSON.parse(localStorage.getItem('rehabVideoComments') || '{}');
}

function saveVideoComments(store) {
  localStorage.setItem('rehabVideoComments', JSON.stringify(store));
}

function renderVideoCards() {
  const grid = document.getElementById('videoCardGrid');
  if (!grid) return;
  grid.innerHTML = videoItems
    .map((item) => {
      const view = resolveVideoView(item);
      return `<article class="video-tile" data-video-id="${view.id}"><img src="${view.cover}" alt="${view.title}"/><div class="video-tile-body"><h4>${view.title}</h4><p>${view.duration}</p></div></article>`;
    })
    .join('');
}

async function renderVideoComments() {
  const list = document.getElementById('videoCommentList');
  if (!list) return;
  if (state.backendMode) {
    try {
      const payload = await apiRequest(`/api/video-comments?videoId=${encodeURIComponent(activeVideoId)}`);
      const comments = payload.comments || [];
      list.innerHTML = comments.length
        ? comments.map((x) => `<p>${x.created_at} · ${x.author}：${x.content}</p>`).join('')
        : '<p>暂无评论，来发布第一条吧。</p>';
      return;
    } catch (error) {
      console.error(error);
    }
  }
  const store = videoCommentsStore();
  const comments = store[activeVideoId] || [];
  list.innerHTML = comments.length ? comments.map((x) => `<p>${x}</p>`).join('') : '<p>暂无评论，来发布第一条吧。</p>';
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

function openVideoDetail(videoId) {
  const videosSection = document.getElementById('videos');
  const detail = document.getElementById('videoDetailCard');
  const title = document.getElementById('videoDetailTitle');
  const source = document.getElementById('rehabVideoSource');
  const player = document.getElementById('rehabVideo');
  if (!detail || !title || !source || !player) return;
  const target = videoItems.find((x) => x.id === videoId) || videoItems[0];
  const view = resolveVideoView(target);
  activeVideoId = target.id;
  title.textContent = view.title;
  loadVideoWithFallback(player, source, view.id);
  followPromptShown = false;
  detail.classList.remove('hidden');
  videosSection?.classList.add('video-detail-mode');
  detail.scrollIntoView({ behavior: 'smooth', block: 'start' });
  renderVideoComments();
}

function closeVideoDetail() {
  const videosSection = document.getElementById('videos');
  const detail = document.getElementById('videoDetailCard');
  if (!videosSection || !detail) return;
  detail.classList.add('hidden');
  videosSection.classList.remove('video-detail-mode');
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
    cameraStream.getTracks().forEach((t) => t.stop());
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
  const ankle = { x: (lAnkle.x + rAnkle.x) / 2, y: (lAnkle.y + rAnkle.y) / 2 };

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
  // 开合跳计数需要比静蹲更灵敏，这里提高平滑更新速度，减少“动作到了却不计数”的滞后。
  const jumpAlpha = 0.52;
  jumpJackSmooth.ankleNorm = smoothMetric(jumpJackSmooth.ankleNorm, ankleNormRaw, jumpAlpha);
  jumpJackSmooth.leftRaise = smoothMetric(jumpJackSmooth.leftRaise, leftRaiseRaw, jumpAlpha);
  jumpJackSmooth.rightRaise = smoothMetric(jumpJackSmooth.rightRaise, rightRaiseRaw, jumpAlpha);
  jumpJackSmooth.armSync = smoothMetric(jumpJackSmooth.armSync, armSyncRaw, jumpAlpha);
  jumpJackSmooth.kneeSync = smoothMetric(jumpJackSmooth.kneeSync, kneeSyncRaw, jumpAlpha);
  jumpJackSmooth.hipSync = smoothMetric(jumpJackSmooth.hipSync, hipSyncRaw, jumpAlpha);
  jumpJackSmooth.torsoTilt = smoothMetric(jumpJackSmooth.torsoTilt, torsoTiltRaw, jumpAlpha);

  const metrics = jumpJackSmooth;
  // 略微放宽阈值：保持“完整开合”要求，同时提升计数灵敏度。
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

async function openFollowTrainingPage() {
  const item = videoItems.find((x) => x.id === activeVideoId) || videoItems[0];
  const followItem = resolveVideoView(item);
  const followDuration = followItem?.duration || '00:00';
  const exerciseMode = item.id === 'v2'
    ? 'jumpingJack'
    : (item.id === 'v3' ? 'rehabSequence' : (['v4', 'v5', 'v6'].includes(item.id) ? 'mobilityFlow' : 'wallSquat'));
  const followTitle = document.getElementById('followTrainingTitle');
  const followSource = document.getElementById('followTrainingSource');
  const followVideo = document.getElementById('followTrainingVideo');
  const postureCamera = document.getElementById('postureCamera');
  const poseEngineStatus = document.getElementById('poseEngineStatus');
  const correctionList = document.getElementById('correctionList');
  const currentPoseState = document.getElementById('currentPoseState');
  const startDetectBtn = document.getElementById('startDetectBtn');
  const resetCountBtn = document.getElementById('resetCountBtn');
  const humanDetectedText = document.getElementById('humanDetectedText');
  const actionHint = document.getElementById('actionHint');
  const squatTimerText = document.getElementById('squatTimerText');
  const poseCanvas = document.getElementById('poseCanvas');
  if (!followTitle || !followSource || !followVideo || !postureCamera || !poseEngineStatus || !correctionList || !currentPoseState || !startDetectBtn || !resetCountBtn || !humanDetectedText || !actionHint || !squatTimerText || !poseCanvas) return;

  followTitle.textContent = `${followItem.title}（跟练模式）`;
  loadVideoWithFallback(followVideo, followSource, followItem.id);
  switchTab('followTraining');

  correctionList.innerHTML = '<li>动作建议：点击“开始检测”后将开启摄像头并进行骨架识别。</li>';
  humanDetectedText.textContent = '人体识别：未检测到';
  currentPoseState.textContent = '当前动作状态：未开始检测';
  actionHint.textContent = exerciseMode === 'jumpingJack'
    ? '动作提示：开合跳检测将随视频播放立即开始'
    : (exerciseMode === 'rehabSequence'
      ? '动作提示：先检测屈髋抬大腿（单腿屈髋屈膝）'
      : (exerciseMode === 'mobilityFlow' ? '动作提示：跟随视频舒展全身，尽量保持头、肩、髋、膝完整入镜' : '动作提示：等待视频进入“靠墙静蹲”阶段…'));
  squatTimerText.textContent = exerciseMode === 'jumpingJack'
    ? '开合跳计数：0 次'
    : (exerciseMode === 'rehabSequence'
      ? '阶段完成：0 / 4'
      : (exerciseMode === 'mobilityFlow' ? `跟练进度：00:00 / ${followDuration}` : '靠墙静蹲计时：00:00'));
  poseEngineStatus.textContent = '识别状态：待启动摄像头';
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
  followVideo.currentTime = 0;
  followVideo.play().catch(() => {});
  resetCountBtn.onclick = () => {
    jumpJackCount = 0;
    jumpJackState = 'ready';
    jumpOpenStableFrames = 0;
    jumpCloseStableFrames = 0;
    jumpStateFrameAge = 0;
    rehabPhaseIndex = 0;
    rehabPhaseStableFrames = 0;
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
  };
  startDetectBtn.onclick = async () => {
    if (detectionRunning) return;
    poseEngineStatus.textContent = '识别状态：正在开启摄像头与 Pose Landmarker...';
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('unsupported');
      cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false });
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
      poseEngineStatus.textContent = detectionBackend === 'landmarker'
        ? '识别状态：Pose Landmarker 运行中'
        : '识别状态：已切换到 MediaPipe Pose 兼容模式';
      currentPoseState.textContent = exerciseMode === 'jumpingJack'
        ? '当前动作状态：检测中（开合跳）'
        : (exerciseMode === 'rehabSequence'
          ? '当前动作状态：检测中（分阶段康复训练）'
          : (exerciseMode === 'mobilityFlow' ? '当前动作状态：检测中（全身舒展跟练）' : '当前动作状态：检测中（等待标准靠墙下蹲）'));
    } catch (err) {
      const reason = err?.name === 'NotAllowedError'
        ? '摄像头权限被拒绝'
        : err?.name === 'NotFoundError'
          ? '未找到可用摄像头'
          : '模型加载失败或网络受限';
      poseEngineStatus.textContent = `识别状态：启动失败（${reason}）`;
      correctionList.innerHTML = '<li>无法启动动作检测：请允许摄像头权限，并通过 https 或 localhost 打开页面后重试。</li>';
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
        humanDetectedText.textContent = '人体识别：已检测到';
        const lm = landmarks;
        const conns = window.vision?.PoseLandmarker?.POSE_CONNECTIONS || [
          { start: 11, end: 13 }, { start: 13, end: 15 }, { start: 12, end: 14 }, { start: 14, end: 16 },
          { start: 11, end: 12 }, { start: 11, end: 23 }, { start: 12, end: 24 }, { start: 23, end: 24 },
          { start: 23, end: 25 }, { start: 24, end: 26 }, { start: 25, end: 27 }, { start: 26, end: 28 },
        ];
        ctx.strokeStyle = '#00e5ff';
        ctx.lineWidth = 2;
        conns.forEach((c) => {
          const a = lm[c.start];
          const b = lm[c.end];
          if (!a || !b) return;
          ctx.beginPath();
          ctx.moveTo(a.x * vw, a.y * vh);
          ctx.lineTo(b.x * vw, b.y * vh);
          ctx.stroke();
        });
        ctx.fillStyle = '#ffca28';
        lm.forEach((p) => {
          ctx.beginPath();
          ctx.arc(p.x * vw, p.y * vh, 3, 0, Math.PI * 2);
          ctx.fill();
        });

        if (exerciseMode === 'jumpingJack') {
          const ana = analyzeJumpingJack(lm);
          actionHint.textContent = '动作提示：开合跳（合拢 → 张开 → 合拢 为 1 次）';
          if (!ana) {
            hints = ['请完整进入画面以进行开合跳检测。'];
          } else {
            const { metrics, openCond, closeCond, synced } = ana;
            jumpStateFrameAge += 1;
            jumpOpenStableFrames = openCond ? jumpOpenStableFrames + 1 : 0;
            jumpCloseStableFrames = closeCond ? jumpCloseStableFrames + 1 : 0;

            if (jumpJackState === 'ready') {
              currentPoseState.textContent = '当前动作状态：准备阶段（先回到合拢）';
              if (jumpCloseStableFrames >= 3) {
                jumpJackState = 'closed_ready';
                jumpStateFrameAge = 0;
              } else {
                hints.push('先回到合拢姿势：双脚并拢、双手自然下垂。');
              }
            } else if (jumpJackState === 'closed_ready') {
              currentPoseState.textContent = '当前动作状态：合拢姿态';
              if (jumpOpenStableFrames >= 2) {
                jumpJackState = 'opened';
                jumpStateFrameAge = 0;
              }
            } else if (jumpJackState === 'opened') {
              currentPoseState.textContent = '当前动作状态：张开姿态';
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
          const phaseAnalysis = analyzeRehabSequence(lm, rehabPhaseIndex);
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
            currentPoseState.textContent = `当前动作状态：${phaseAnalysis.phaseName}`;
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
          const visiblePoints = keypoints.filter((idx) => (lm[idx]?.visibility ?? 1) > 0.45).length;
          const leftShoulder = lm[11];
          const rightShoulder = lm[12];
          const leftHip = lm[23];
          const rightHip = lm[24];
          const leftAnkle = lm[27];
          const rightAnkle = lm[28];
          const shoulderTilt = leftShoulder && rightShoulder ? Math.abs(leftShoulder.y - rightShoulder.y) : 0;
          const hipTilt = leftHip && rightHip ? Math.abs(leftHip.y - rightHip.y) : 0;
          const legReach = leftHip && rightHip && leftAnkle && rightAnkle
            ? ((Math.abs(leftAnkle.y - leftHip.y) + Math.abs(rightAnkle.y - rightHip.y)) / 2)
            : 0;

          actionHint.textContent = '动作提示：跟随视频做全身舒展，保持动作缓慢、呼吸均匀';
          squatTimerText.textContent = `跟练进度：${formatClock(t * 1000)} / ${followDuration}`;

          if (visiblePoints < 6) {
            currentPoseState.textContent = '当前动作状态：需调整站位';
            hints = ['请后退一点，让头、肩、髋、膝和脚踝尽量完整进入画面。'];
          } else {
            currentPoseState.textContent = '当前动作状态：全身舒展跟练中';
            if (shoulderTilt > 0.08) hints.push('保持肩膀放松，尽量避免一高一低。');
            if (hipTilt > 0.1) hints.push('保持骨盆稳定，左右重心尽量均匀。');
            if (legReach < 0.18) hints.push('下肢动作可以再舒展开一些，但保持在舒适范围内。');
            if (!hints.length) hints.push('动作流畅，继续跟随视频节奏完成全身活动。');
          }
        } else if (t >= 20) {
          actionHint.textContent = '动作提示：靠墙静蹲（背贴墙、膝约90°、大腿接近水平）';
          const analysis = detectWallSquatCorrections(lm);
          if (analysis.standard) {
            hints = ['动作正确，请保持。'];
            currentPoseState.textContent = '当前动作状态：标准靠墙静蹲';
            if (!squatStartAt) squatStartAt = Date.now();
            const ms = accumulatedHoldMs + (Date.now() - squatStartAt);
            squatTimerText.textContent = `靠墙静蹲计时：${formatClock(ms)}`;
          } else {
            hints = analysis.hints;
            currentPoseState.textContent = '当前动作状态：姿势待调整';
            if (squatStartAt) {
              accumulatedHoldMs += Date.now() - squatStartAt;
              squatStartAt = null;
            }
            squatTimerText.textContent = `靠墙静蹲计时：${formatClock(accumulatedHoldMs)}`;
          }
        } else {
          actionHint.textContent = '动作提示：准备阶段，20 秒后开始靠墙静蹲检测';
          currentPoseState.textContent = '当前动作状态：准备中';
          hints = ['请先背靠墙站好，双脚与肩同宽，准备下蹲。'];
          if (squatStartAt) {
            accumulatedHoldMs += Date.now() - squatStartAt;
            squatStartAt = null;
          }
          squatTimerText.textContent = `靠墙静蹲计时：${formatClock(accumulatedHoldMs)}`;
        }
      } else {
        humanDetectedText.textContent = '人体识别：未检测到';
        hints = ['未检测到完整人体关键点，请完整进入镜头并保持光线充足。'];
      }

      correctionList.innerHTML = hints.map((h) => `<li>${h}</li>`).join('');
      detectRafId = window.requestAnimationFrame(() => { drawLoop(); });
    };

    detectRafId = window.requestAnimationFrame(() => { drawLoop(); });
  };
}

async function askAndOpenFollowTraining() {
  const join = window.confirm('是否开启摄像头进行视频跟练?\n开启后会进入新的跟练页面：左侧播放教学视频，右侧通过动作捕捉实时提示你调整姿势');
  if (!join) return false;
  window.location.href = `./follow-training.html?video=${encodeURIComponent(activeVideoId)}`;
  return true;
}

function renderPosts() {
  const list = document.getElementById('postList');
  if (!list) return;
  const posts = communityPostsSource();
  buildCommunitySidebar();
  if (!posts.length) {
    list.innerHTML = '<div class="community-empty">还没有帖子，来发布第一条交流吧。</div>';
    return;
  }
  list.innerHTML = posts
    .map((p, i) => {
      const postKey = state.backendMode ? p.id : normalizePostId(p, i);
      return buildPostCardHtml(p, postKey, String(state.activePostId) === String(postKey));
    })
    .join('');
}

function renderDigitalHumanCards() {
  const grid = document.getElementById('digitalHumanCardGrid');
  if (!grid) return;
  grid.innerHTML = digitalHumanDrills
    .map((item) => `
      <article class="digital-human-card" data-drill-id="${item.id}">
        <div
          class="digital-human-card-preview"
          data-digital-human-preview="${item.id}"
          data-model-path="${item.modelPath}"
        ></div>
        <div class="digital-human-card-body">
          <h4>${item.title}</h4>
        </div>
      </article>
    `)
    .join('');
  void initDigitalHumanPreviews();
}

async function ensureDigitalHumanPreviewEngine() {
  if (!window.THREE) {
    const threeCandidates = [
      'https://cdn.jsdelivr.net/npm/three@0.164.1/build/three.min.js',
      'https://unpkg.com/three@0.164.1/build/three.min.js',
      'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
    ];
    for (const src of threeCandidates) {
      // eslint-disable-next-line no-await-in-loop
      await loadExternalScript(src);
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
      // eslint-disable-next-line no-await-in-loop
      await loadExternalScript(src);
      if (window.THREE?.GLTFLoader) break;
    }
  }
  if (!window.MeshoptDecoder) {
    await loadExternalScript('https://cdn.jsdelivr.net/npm/meshoptimizer@0.22.0/meshopt_decoder.js');
  }
  if (window.MeshoptDecoder?.ready) {
    await window.MeshoptDecoder.ready;
  }
  return !!window.THREE?.GLTFLoader;
}

function fitModelToStage(root, desiredHeight = 2.5) {
  const box = new window.THREE.Box3().setFromObject(root);
  const size = box.getSize(new window.THREE.Vector3());
  const scale = desiredHeight / Math.max(size.y || 1, 0.8);
  root.scale.setScalar(scale);
  const scaledBox = new window.THREE.Box3().setFromObject(root);
  const scaledCenter = scaledBox.getCenter(new window.THREE.Vector3());
  root.position.x -= scaledCenter.x;
  root.position.z -= scaledCenter.z;
  root.position.y -= scaledBox.min.y;
  root.position.y -= 0.75;
}

async function initDigitalHumanPreviews() {
  const holders = Array.from(document.querySelectorAll('[data-digital-human-preview]'));
  if (!holders.length) return;
  const ready = await ensureDigitalHumanPreviewEngine();
  if (!ready) return;

  holders.forEach((holder) => {
    if (holder.dataset.previewReady === '1') return;
    holder.dataset.previewReady = '1';
    holder.innerHTML = '<div class="digital-human-preview-status">数字人动作加载中...</div>';
    const drill = digitalHumanDrills.find((item) => item.id === holder.dataset.digitalHumanPreview);
    const modelPath = holder.dataset.modelPath || drill?.modelPath || './models/man_optimized.glb';
    const width = Math.max(220, holder.clientWidth || 260);
    const height = Math.max(220, holder.clientHeight || 220);
    const scene = new window.THREE.Scene();
    const camera = new window.THREE.PerspectiveCamera(28, width / height, 0.1, 100);
    camera.position.set(0, 1.48, 6.7);
    camera.lookAt(0, 0.72, 0);
    const renderer = new window.THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    holder.innerHTML = '';
    holder.appendChild(renderer.domElement);

    const isBrightPreview = drill?.id === 'shoulder-open' || drill?.id === 'deep-squat';
    scene.add(new window.THREE.HemisphereLight(0xffffff, 0xb8d5ea, isBrightPreview ? 1.95 : 1.6));
    const keyLight = new window.THREE.DirectionalLight(0xffffff, isBrightPreview ? 1.85 : 1.25);
    keyLight.position.set(2.8, isBrightPreview ? 4.9 : 5.5, 3.2);
    scene.add(keyLight);
    const rimLight = new window.THREE.DirectionalLight(0xd8efff, isBrightPreview ? 1.15 : 0.8);
    rimLight.position.set(-2.4, isBrightPreview ? 3.1 : 3.8, -2.5);
    scene.add(rimLight);

    const loader = new window.THREE.GLTFLoader();
    if (window.MeshoptDecoder && loader.setMeshoptDecoder) {
      loader.setMeshoptDecoder(window.MeshoptDecoder);
    }
    let mixer = null;
    let modelRoot = null;
    const clock = new window.THREE.Clock();
    loader.load(
      modelPath,
      (gltf) => {
        modelRoot = gltf.scene;
        fitModelToStage(modelRoot, 1.18);
        scene.add(modelRoot);
        if (gltf.animations?.length) {
          mixer = new window.THREE.AnimationMixer(modelRoot);
          const action = mixer.clipAction(gltf.animations[0]);
          action.play();
        }
      },
      undefined,
      (error) => {
        console.error('Digital human preview model load failed:', error);
        holder.dataset.previewReady = 'error';
        holder.innerHTML = '<div class="digital-human-preview-status digital-human-preview-status-error">数字人动作加载失败</div>';
      },
    );

    const renderLoop = () => {
      const delta = clock.getDelta();
      if (mixer) mixer.update(delta);
      if (modelRoot && !mixer) modelRoot.rotation.y += delta * 0.55;
      renderer.render(scene, camera);
      window.requestAnimationFrame(renderLoop);
    };
    renderLoop();

    if ('ResizeObserver' in window) {
      const resizeObserver = new ResizeObserver(() => {
        const nextWidth = Math.max(220, holder.clientWidth || width);
        const nextHeight = Math.max(220, holder.clientHeight || height);
        camera.aspect = nextWidth / nextHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(nextWidth, nextHeight);
      });
      resizeObserver.observe(holder);
    }
  });
}

function getFollowingIds(uid) {
  if (state.backendMode && currentUser() && currentUser().id === uid) {
    return state.followingIds || [];
  }
  return state.followGraph[uid] || [];
}

function followersCount(uid) {
  if (state.backendMode && currentUser() && currentUser().id === uid) {
    return state.followersCountValue || 0;
  }
  const target = (state.users || []).find((user) => user.id === uid);
  if (state.backendMode && target) return target.followers_count || target.followersCount || 0;
  return Object.values(state.followGraph).filter((arr) => arr.includes(uid)).length;
}

function pairKey(a, b) {
  return [a, b].sort().join('__');
}

function renderProfileData() {
  const me = currentUser();
  const avatar = document.getElementById('profileAvatar');
  const name = document.getElementById('profileName');
  const idText = document.getElementById('profileIdText');
  const bioInput = document.getElementById('profileBioInput');
  const followingCount = document.getElementById('followingCount');
  const followers = document.getElementById('followersCount');
  const favList = document.getElementById('favList');
  const historyList = document.getElementById('historyList');
  const publishedList = document.getElementById('publishedList');
  const dmTarget = document.getElementById('dmTarget');
  const dmThread = document.getElementById('dmThread');
  const previousDmTarget = dmTarget?.value || '';

  if (!me) {
    if (avatar) avatar.src = DEFAULT_WOMAN_AVATAR;
    if (name) name.textContent = '访客用户';
    if (idText) idText.textContent = 'ID: --';
    if (bioInput) bioInput.value = '登录后可查看完整个人中心功能。';
    state.profileBioEditing = false;
    if (followingCount) followingCount.textContent = '0';
    if (followers) followers.textContent = '0';
    if (favList) favList.innerHTML = '<p>请登录后查看收藏内容</p>';
    if (historyList) historyList.innerHTML = '<p>请登录后查看历史记录</p>';
    if (publishedList) publishedList.innerHTML = '<p>请登录后查看我的发布</p>';
    if (dmTarget) dmTarget.innerHTML = '<option value="">请先登录</option>';
    if (dmThread) dmThread.innerHTML = '<p>暂无私信</p>';
    buildCommunitySidebar();
    syncProfileBioEditor();
    syncProfileAuthVisibility();
    return;
  }

  const profile = state.profiles[me.id] || { bio: '', avatar: '' };
  if (avatar) avatar.src = normalizeAvatarUrl(profile.avatar || profileAvatarForUserId(me.id));
  if (name) name.textContent = me.username;
  if (idText) idText.textContent = `ID: ${me.id}`;
  if (bioInput) bioInput.value = profile.bio || '这个人很神秘，什么都没有留下。';
  syncProfileBioEditor();

  const following = getFollowingIds(me.id);
  if (followingCount) followingCount.textContent = String(following.length);
  if (followers) followers.textContent = String(followersCount(me.id));

  const favoriteItems = state.backendMode ? state.favorites : userBucket().favorites;
  const historyItems = state.backendMode ? state.history : userBucket().history;
  if (favList) {
    favList.innerHTML = favoriteItems.length
    ? favoriteItems.map((f) => `
      <div class="favorite-item">
        <span class="favorite-category">${f.category}</span>
        <div class="favorite-copy">
          <strong>${summarizeProfileText(f.item, 18)}</strong>
          <span>${summarizeProfileText(f.time, 16)}</span>
        </div>
      </div>
    `).join('')
    : '<p>暂无收藏内容</p>';
  }

  if (historyList) {
    historyList.innerHTML = historyItems.length
    ? historyItems.map((h) => `<p>${h}</p>`).join('')
    : '<p>暂无历史记录</p>';
  }

  const sourcePosts = state.backendMode ? state.posts : userBucket().posts;
  const myPosts = sourcePosts.filter((p) => p.author === me.username || p.author_id === me.id).map((p) => `社区帖子：${p.content}`);
  const myVideos = historyItems.filter((h) => h.includes('视频') || h.includes('搜索')).map((h) => `互动记录：${h}`);
  const published = [...myPosts, ...myVideos];
  if (publishedList) {
    publishedList.innerHTML = published.length
    ? published.map((x) => `<div class="published-item">${x}</div>`).join('')
    : '<p>暂未发布内容</p>';
  }

  const partnerSource = state.backendMode
    ? (state.dmPartners.length ? state.dmPartners : following.map((fid) => state.users.find((u) => u.id === fid)))
    : following.map((fid) => state.users.find((u) => u.id === fid));
  const options = partnerSource
    .filter(Boolean)
    .map((u) => {
      const unread = state.unreadByUser?.[u.id] || u.unreadCount || 0;
      const suffix = unread > 0 ? ` · ${unread}条未读` : '';
      return `<option value="${u.id}">${u.username}（${u.id}）${suffix}</option>`;
    })
    .join('');
  if (dmTarget) {
    dmTarget.innerHTML = options || '<option value="">暂无已关注用户</option>';
    if (previousDmTarget && [...dmTarget.options].some((option) => option.value === previousDmTarget)) {
      dmTarget.value = previousDmTarget;
    }
  }
  if (dmThread) renderDmThread();
  buildCommunitySidebar();
  syncProfileAuthVisibility();
}

async function renderFriendResults(keyword = '') {
  const list = document.getElementById('friendResultList');
  const me = currentUser();
  if (!me) {
    list.innerHTML = '<p>请先登录后添加好友。</p>';
    return;
  }
  if (state.backendMode) {
    try {
      const payload = await apiRequest(`/api/users/search?q=${encodeURIComponent(keyword)}`);
      state.followingIds = payload.followingIds || [];
      const following = new Set(state.followingIds);
      const candidates = payload.users || [];
      if (!candidates.length) {
        list.innerHTML = '<p>未找到匹配用户。</p>';
        return;
      }
      list.innerHTML = candidates.map((u) => {
        const isFollow = following.has(u.id);
        return `<div class="friend-row"><img src="${normalizeAvatarUrl(u.avatar || profileAvatarForUserId(u.id))}" alt="avatar"/><div><strong>${u.username}</strong><p class="muted">ID: ${u.id}</p><p>${u.bio || '暂无简介'}</p></div><div class="friend-actions"><button class="pill-btn follow-btn" data-uid="${u.id}">${isFollow ? '已关注' : '关注'}</button><button class="pill-btn ghost dm-open-btn" data-uid="${u.id}">私信</button></div></div>`;
      }).join('');
      return;
    } catch (error) {
      console.error(error);
    }
  }
  const kw = keyword.trim().toLowerCase();
  const candidates = state.users.filter((u) => u.id !== me.id && (!kw || u.id.toLowerCase().includes(kw) || u.username.toLowerCase().includes(kw)));
  if (!candidates.length) {
    list.innerHTML = '<p>未找到匹配用户。</p>';
    return;
  }
  const following = new Set(getFollowingIds(me.id));
  list.innerHTML = candidates.map((u) => {
    const p = state.profiles[u.id] || {};
    const isFollow = following.has(u.id);
    return `<div class="friend-row"><img src="${normalizeAvatarUrl(p.avatar || profileAvatarForUserId(u.id))}" alt="avatar"/><div><strong>${u.username}</strong><p class="muted">ID: ${u.id}</p><p>${p.bio || '暂无简介'}</p></div><div class="friend-actions"><button class="pill-btn follow-btn" data-uid="${u.id}">${isFollow ? '已关注' : '关注'}</button><button class="pill-btn ghost dm-open-btn" data-uid="${u.id}">私信</button></div></div>`;
  }).join('');
}

async function toggleFollow(targetId) {
  const me = currentUser();
  if (!me) return;
  if (state.backendMode) {
    try {
      const payload = await apiRequest('/api/follows/toggle', {
        method: 'POST',
        body: JSON.stringify({ targetId }),
      });
      state.followingIds = payload.followingIds || [];
      state.followersCountValue = payload.followersCount || 0;
      await loadBootstrap();
      renderProfileData();
      renderFriendResults(document.getElementById('friendKeyword').value);
      return;
    } catch (error) {
      console.error(error);
      return;
    }
  }
  const following = new Set(getFollowingIds(me.id));
  if (following.has(targetId)) following.delete(targetId);
  else following.add(targetId);
  state.followGraph[me.id] = [...following];
  save('rehabFollowGraph', state.followGraph);
  renderProfileData();
  renderFriendResults(document.getElementById('friendKeyword').value);
}

async function openDmWith(uid) {
  const me = currentUser();
  if (!me) return;
  const following = new Set(getFollowingIds(me.id));
  if (!following.has(uid)) {
    await toggleFollow(uid);
  }
  renderProfileData();
  document.getElementById('dmTarget').value = uid;
  renderDmThread();
}

async function openPostDetail(postId) {
  if (state.backendMode) {
    try {
      const payload = await apiRequest(`/api/posts/${postId}`);
      const post = payload.post;
      if (!post) return;
      const existing = getPostById(post.id);
      if (existing) Object.assign(existing, post);
      else state.posts.unshift(post);
      state.activePostId = post.id;
    } catch (error) {
      console.error(error);
      return;
    }
  } else {
    state.activePostId = postId;
  }
  renderPosts();
  renderPostDetail();
}

function renderPostDetail() {
  const panel = document.getElementById('postDetailPanel');
  const empty = document.getElementById('postDetailEmpty');
  const content = document.getElementById('postDetailContent');
  if (!panel || !empty || !content) return;
  const post = getPostById(state.activePostId);
  if (!post) {
    panel.classList.add('hidden');
    empty.classList.remove('hidden');
    content.classList.add('hidden');
    return;
  }
  const comments = post.comments || [];
  const commentsHtml = buildCommentBranchHtml(commentTree(comments));
  const detailPostId = normalizePostId(post, state.activePostId);
  const mediaHtml = post.imageUrl
    ? `<img class="post-detail-media" src="${post.imageUrl}" alt="${escapeHtml(post.title || '帖子配图')}" />`
    : (post.videoUrl ? `<video class="post-detail-media" src="${post.videoUrl}" controls preload="metadata"></video>` : '');
  panel.classList.remove('hidden');
  empty.classList.add('hidden');
  content.classList.remove('hidden');
  content.innerHTML = `
    <div class="post-detail-thread">
      <div class="meta-line">
        <span class="tag-chip">${post.category || '社区动态'}</span>
        ${post.mood ? `<span class="tag-chip">${post.mood}</span>` : ''}
        ${(post.tags || []).filter((tag) => tag !== post.category).map((tag) => `<span class="tag-chip">#${escapeHtml(tag)}</span>`).join('')}
        <span>${formatTimeLabel(post.created_at || post.time)}</span>
      </div>
      <h3>${post.title || '帖子详情'}</h3>
      <div class="community-author">
        <img src="${profileAvatarForUserId(post.author_id)}" alt="${post.author}" />
        <div>
          <button class="secondary-btn open-user-profile" data-user-id="${post.author_id}">${post.author}</button>
          <div class="meta-line">
            <span>${post.likes} 次点赞</span>
            <span>${post.commentCount ?? comments.length} 条评论</span>
          </div>
        </div>
      </div>
      ${mediaHtml}
      <div class="post-detail-body">${post.content}</div>
      <div class="detail-actions">
        <button class="pill-btn" onclick="likePost('${detailPostId}')">点赞</button>
        <button class="pill-btn ghost" onclick="favPost('${detailPostId}')">收藏</button>
        <button class="secondary-btn start-dm-user" data-user-id="${post.author_id}">联系作者</button>
      </div>
      <div class="comment-row">
        <input id="comment-${detailPostId}" placeholder="写下你的评论" />
        <button class="pill-btn" onclick="addComment('${detailPostId}')">发表评论</button>
      </div>
      <div class="comments-tree">${commentsHtml || '<div class="community-empty">还没有评论，欢迎补上第一句回应。</div>'}</div>
    </div>
  `;
}

async function submitReply(postId, commentId, replyToUserId) {
  const input = document.getElementById(`reply-input-${commentId}`);
  const content = input?.value.trim();
  if (!content || !state.backendMode || !currentUser()) return;
  try {
    const payload = await apiRequest(`/api/posts/${postId}/comments`, {
      method: 'POST',
      body: JSON.stringify({
        content,
        parentCommentId: commentId,
        replyToUserId,
      }),
    });
    state.posts = payload.posts || state.posts;
    state.activePostId = postId;
    renderPosts();
    renderPostDetail();
  } catch (error) {
    console.error(error);
  }
}

async function openUserProfileModal(userId) {
  if (!userId || !state.backendMode) return;
  try {
    const payload = await apiRequest(`/api/users/${userId}/profile`);
    state.selectedProfile = payload.profile || null;
  } catch (error) {
    console.error(error);
    return;
  }
  const modal = document.getElementById('userProfileModal');
  const body = document.getElementById('userProfileModalBody');
  const profile = state.selectedProfile;
  if (!modal || !body || !profile) return;
  const postList = (profile.posts || []).map((post) => `
    <article class="profile-post-card">
      <div class="meta-line">
        <span class="tag-chip">${post.category || '社区动态'}</span>
        <span>${formatTimeLabel(post.created_at)}</span>
      </div>
      <h4>${post.title || summarizeText(post.content, 20)}</h4>
      <p class="community-snippet">${summarizeText(post.content, 110)}</p>
      <div class="detail-actions">
        <button class="secondary-btn open-post-detail" data-post-id="${post.id}">查看帖子</button>
      </div>
    </article>
  `).join('');
  body.innerHTML = `
    <div class="profile-summary-grid">
      <div class="profile-summary-head">
        <img src="${normalizeAvatarUrl(profile.avatar || profileAvatarForUserId(profile.id))}" alt="${profile.username}" />
        <div>
          <h3>${profile.username}</h3>
          <div class="meta-line">
            <span>ID: ${profile.id}</span>
            <span>${profile.postCount || 0} 篇帖子</span>
          </div>
          <p class="community-snippet">${profile.bio || '这个人还没有留下更多介绍。'}</p>
        </div>
      </div>
      <div class="count-row">
        <div><strong>${profile.followingCount || 0}</strong><span>关注</span></div>
        <div><strong>${profile.followersCount || 0}</strong><span>粉丝</span></div>
      </div>
      <div class="profile-summary-actions">
        ${currentUser()?.id === profile.id ? '' : `<button class="pill-btn follow-from-profile" data-user-id="${profile.id}">${profile.isFollowing ? '已关注' : '关注Ta'}</button>`}
        ${currentUser()?.id === profile.id ? '' : `<button class="secondary-btn start-dm-user" data-user-id="${profile.id}">发私信</button>`}
      </div>
      <div class="profile-summary-posts">
        ${postList || '<div class="community-empty">Ta 还没有发布帖子。</div>'}
      </div>
    </div>
  `;
  modal.classList.remove('hidden');
}

async function renderDmThread() {
  const me = currentUser();
  const target = document.getElementById('dmTarget').value;
  const box = document.getElementById('dmThread');
  if (!me || !target) {
    box.innerHTML = '<p>选择一个已关注用户开始私信。</p>';
    return;
  }
  if (state.backendMode) {
    try {
      const payload = await apiRequest(`/api/messages?withUserId=${encodeURIComponent(target)}&markRead=1`);
      const msgs = payload.messages || [];
      state.unreadDmCount = payload.unreadDmCount || 0;
      state.unreadByUser = payload.unreadByUser || {};
      state.dmPartners = state.dmPartners.map((partner) => (
        partner.id === target ? { ...partner, unreadCount: 0 } : partner
      ));
      refreshUnreadBadge();
      box.innerHTML = msgs.length
        ? msgs.map((m) => `<div class="dm-item ${m.from_id === me.id ? 'me' : ''}"><p>${m.from_id === me.id ? '我' : m.from_name}：${m.text}</p><small>${m.time}</small></div>`).join('')
        : '<p>还没有私信消息，发一条问候吧。</p>';
      return;
    } catch (error) {
      console.error(error);
    }
  }
  const key = pairKey(me.id, target);
  const msgs = state.dmThreads[key] || [];
  box.innerHTML = msgs.length
    ? msgs.map((m) => `<div class="dm-item ${m.from === me.id ? 'me' : ''}"><p>${m.from === me.id ? '我' : m.fromName}：${m.text}</p><small>${m.time}</small></div>`).join('')
    : '<p>还没有私信消息，发一条问候吧。</p>';
}


function initTherapyFilters() {
  const province = document.getElementById('provinceSelect');
  const city = document.getElementById('citySelect');
  if (!province || !city) return;
  const provinces = Object.keys(therapyMap);
  province.innerHTML = provinces.map((p) => `<option value="${p}">${p}</option>`).join('');
  function syncCities() {
    const p = province.value;
    const cities = Object.keys(therapyMap[p] || {});
    city.innerHTML = cities.map((c) => `<option value="${c}">${c}</option>`).join('');
  }
  province.addEventListener('change', syncCities);
  syncCities();
}

function renderTherapistsByRegion() {
  const province = document.getElementById('provinceSelect')?.value;
  const city = document.getElementById('citySelect')?.value;
  const list = document.getElementById('therapistList');
  if (!list || !province || !city) return;
  const data = therapyMap[province]?.[city] || [];
  if (!data.length) {
    list.innerHTML = '<p>当前地区暂无可预约理疗师。</p>';
    return;
  }
  list.innerHTML = data.map((t) => `<div class="therapist-item"><img src="https://i.pravatar.cc/90?u=${t.name}" alt="avatar"/><div><h4>${t.name}</h4><p>${t.title}</p><p>${province}·${city}｜${t.mode}</p></div><div><p class="price">${t.price}</p><button class="pill-btn">预约对接</button></div></div>`).join('');
}

function renderShop(category = '全部') {
  const wrap = document.getElementById('shopWaterfall');
  const chips = document.getElementById('shopCategory');
  if (!wrap || !chips) return;
  const categories = ['全部', ...new Set(shopItems.map((i) => i.category))];
  chips.innerHTML = categories.map((c) => `<button class="shop-chip ${c === category ? 'active' : ''}" data-category="${c}">${c}</button>`).join('');
  const list = category === '全部' ? shopItems : shopItems.filter((i) => i.category === category);
  wrap.innerHTML = list.map((i) => `<article class="shop-card"><img src="${i.img}" alt="${i.name}"/><div class="meta"><h4>${i.name}</h4><p>${i.category}</p><p class="price">${i.price}</p></div></article>`).join('');
}

function renderCareText() {
  const hour = new Date().getHours();
  let text = '愿你今天也被温柔以待。';
  if (hour < 10) text = '早安，先喝温水再训练，今天也请慢慢变强。';
  else if (hour < 18) text = '午间提醒：训练后补充蛋白质，记得适度拉伸。';
  else text = '晚上好，建议做10分钟舒缓训练帮助睡眠。';
  if (careText) careText.textContent = text;
  document.getElementById('greetingText').textContent = text;
}



function loadExternalScript(src) {
  return new Promise((resolve) => {
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.head.appendChild(s);
  });
}

async function ensureIslandEngine(maxWaitMs = 1800) {
  if (window.Island3D?.start) return true;

  if (!window.THREE) {
    const threeCandidates = [
      'https://cdn.jsdelivr.net/npm/three@0.164.1/build/three.min.js',
      'https://unpkg.com/three@0.164.1/build/three.min.js',
      'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
    ];
    for (const src of threeCandidates) {
      await loadExternalScript(src);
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
      await loadExternalScript(src);
      if (window.THREE?.GLTFLoader) break;
    }
  }

  if (!window.Island3D?.start) {
    await loadExternalScript(`island3d.js?v=${Date.now()}`);
  }

  const start = Date.now();
  while (Date.now() - start < maxWaitMs) {
    await new Promise((resolve) => window.setTimeout(resolve, 80));
    if (window.Island3D?.start) return true;
  }
  return false;
}

function enterIslandOverlay() {
  if (!islandOverlay || !islandLoadingScreen || !islandSceneScreen) return;

  if (islandCloseTimer) {
    window.clearTimeout(islandCloseTimer);
    islandCloseTimer = null;
  }

  aiFloatBtn?.classList.add('is-hidden');
  appShell?.classList.add('journey-fade-out');

  islandOverlay.classList.remove('hidden');
  islandOverlay.setAttribute('aria-hidden', 'false');
  islandLoadingScreen.classList.remove('hidden');
  islandSceneScreen.classList.add('hidden');
  islandWelcomeDialog?.classList.add('hidden');

  islandLoadingText.textContent = '正在加载您的专属健康岛屿 0%';
  void islandOverlay.offsetWidth;
  islandOverlay.classList.add('visible');
}

function exitIslandOverlay() {
  window.Island3D?.stop?.();
  aiFloatBtn?.classList.remove('is-hidden');
  appShell?.classList.remove('journey-fade-out');
  islandOverlay?.classList.remove('visible');

  if (!islandOverlay) return;
  islandOverlay.setAttribute('aria-hidden', 'true');

  islandCloseTimer = window.setTimeout(() => {
    islandOverlay.classList.add('hidden');
    islandLoadingScreen?.classList.remove('hidden');
    islandSceneScreen?.classList.add('hidden');
    islandWelcomeDialog?.classList.add('hidden');
    islandCloseTimer = null;
  }, ISLAND_FADE_MS);
}

async function openIslandExperience() {
  if (!islandOverlay || !islandLoadingScreen || !islandSceneScreen) return;

  enterIslandOverlay();

  const engineReady = await ensureIslandEngine();
  if (!engineReady) {
    islandLoadingText.textContent = '加载失败：3D 引擎未加载，请刷新后重试';
    return;
  }

  const islandApi = window.Island3D;
  if (!islandApi?.start) {
    islandLoadingText.textContent = '加载失败：3D 引擎未就绪';
    return;
  }

  const ok = await islandApi.start({
    containerId: 'island3DViewport',
    worldModelPath: './health_island/compress.glb',
    characterModelPath: './health_island/new_girl.glb',
    onProgress: (progress) => {
      const val = Math.max(0, Math.min(100, Math.round(progress)));
      islandLoadingText.textContent = `正在加载您的专属健康岛屿 ${val}%`;
    },
  });

  if (!ok) {
    islandLoadingText.textContent = '加载失败：请确认 3D 模型文件路径正确';
    return;
  }

  islandLoadingScreen.classList.add('hidden');
  islandSceneScreen.classList.remove('hidden');
  islandWelcomeDialog?.classList.remove('hidden');
}

function initIslandEntry() {
  if (!aiFloatBtn) return;

  aiFloatBtn.addEventListener('click', (e) => {
    e.preventDefault();
    openIslandExperience();
  });

  islandReadyBtn?.addEventListener('click', () => {
    islandWelcomeDialog?.classList.add('hidden');
  });

  islandExitBtn?.addEventListener('click', exitIslandOverlay);

  islandOverlay?.addEventListener('click', (e) => {
    if (e.target === islandOverlay) exitIslandOverlay();
  });
}

window.likePost = async (postId) => {
  if (state.backendMode && currentUser()) {
    try {
      const payload = await apiRequest(`/api/posts/${postId}/like`, { method: 'POST' });
      state.posts = payload.posts || [];
      renderPosts();
      if (String(state.activePostId) === String(postId)) renderPostDetail();
      return;
    } catch (error) {
      console.error(error);
    }
  }
  const posts = userBucket().posts;
  const target = posts.find((item) => String(item.id) === String(postId));
  if (!target) return;
  target.likes += 1;
  saveUserBucket();
  renderPosts();
  if (String(state.activePostId) === String(postId)) renderPostDetail();
};
window.favPost = async (postId) => {
  const posts = state.backendMode ? state.posts : userBucket().posts;
  const finalTarget = state.backendMode
    ? posts.find((item) => String(item.id) === String(postId))
    : posts.find((item) => String(item.id) === String(postId));
  if (!finalTarget) return;
  await addFavorite(finalTarget.content, '社区话题');
};
window.addComment = async (postId) => {
  const input = document.getElementById(`comment-${postId}`);
  const text = input?.value.trim();
  if (!text) return;
  if (state.backendMode && currentUser()) {
    try {
      const payload = await apiRequest(`/api/posts/${postId}/comments`, {
        method: 'POST',
        body: JSON.stringify({ content: text }),
      });
      state.posts = payload.posts || [];
      state.activePostId = postId;
      input.value = '';
      renderPosts();
      renderPostDetail();
      return;
    } catch (error) {
      console.error(error);
    }
  }
  const posts = userBucket().posts;
  const target = posts.find((item) => String(item.id) === String(postId));
  if (!target) return;
  target.comments = target.comments || [];
  target.comments.push(createLocalComment(text));
  target.commentCount = target.comments.length;
  input.value = '';
  saveUserBucket();
  renderPosts();
  if (String(state.activePostId) === String(postId)) renderPostDetail();
};

tabs.forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

document.getElementById('searchBtn').addEventListener('click', async () => {
  const keyword = document.getElementById('search').value.trim();
  await addHistory(`搜索：${keyword || '（空）'}`);
});

checkinBtn.addEventListener('click', async () => {
  const minutes = Number(checkinMinutes.value.trim());
  const type = checkinType.value.trim();
  if (!minutes || !type) {
    checkinMsg.textContent = '请填写训练时长和训练类型后再打卡。';
    return;
  }
  const d = new Date();
  const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const factor = Number(fatigueLevel?.value || 1);
  if (state.backendMode && currentUser()) {
    try {
      const payload = await apiRequest('/api/checkins', {
        method: 'POST',
        body: JSON.stringify({ date, minutes, type, fatigue: factor }),
      });
      state.checkins = payload.checkins || [];
      checkinMsg.textContent = `打卡成功：${type}，${minutes} 分钟。`;
      renderCalendar();
      return;
    } catch (error) {
      checkinMsg.textContent = error.message;
      return;
    }
  }
  const box = userBucket();
  box.checkins = box.checkins.filter((c) => c.date !== date);
  box.checkins.push({ date, minutes, type, user: currentUser()?.username || '访客' });
  const exerciseScore = Math.min(40, minutes * factor);
  const metrics = todayMetrics();
  metrics.exercise = exerciseScore;
  saveUserBucket();
  checkinMsg.textContent = `打卡成功：${type}，${minutes} 分钟，运动分 ${exerciseScore.toFixed(1)}。`;
  renderCalendar();
  renderHealthScore();
});



document.getElementById('videoCardGrid')?.addEventListener('click', (e) => {
  const card = e.target.closest('.video-tile');
  if (!card) return;
  openVideoDetail(card.dataset.videoId);
});

document.getElementById('digitalHumanCardGrid')?.addEventListener('click', (e) => {
  const card = e.target.closest('.digital-human-card');
  if (!card) return;
  const drill = digitalHumanDrills.find((item) => item.id === card.dataset.drillId);
  if (!drill) return;
  window.location.href = `./digital-human-training.html?drill=${encodeURIComponent(drill.id)}`;
});

document.getElementById('videoFavBtn')?.addEventListener('click', () => {
  const target = videoItems.find((x) => x.id === activeVideoId);
  if (!target) return;
  addFavorite(target.title, '视频专区');
});

document.getElementById('videoBackBtn')?.addEventListener('click', closeVideoDetail);

document.getElementById('startFollowTrainingBtn')?.addEventListener('click', async () => {
  const detailPlayer = document.getElementById('rehabVideo');
  detailPlayer?.pause();
  followPromptShown = true;
  await askAndOpenFollowTraining();
});

document.getElementById('rehabVideo')?.addEventListener('play', async (e) => {
  if (followPromptShown) return;
  followPromptShown = true;
  const player = e.currentTarget;
  const joined = await askAndOpenFollowTraining();
  if (!joined) return;
  player.pause();
});

document.getElementById('followTrainingBackBtn')?.addEventListener('click', () => {
  const followVideo = document.getElementById('followTrainingVideo');
  if (followVideo) {
    followVideo.pause();
    followVideo.currentTime = 0;
  }
  stopCameraStream();
  switchTab('videos');
});

document.getElementById('followTrainingVideo')?.addEventListener('ended', () => {
  document.getElementById('actionHint').textContent = '动作提示：本次跟练结束，建议放松股四头肌与臀部。';
});

document.getElementById('videoCommentBtn')?.addEventListener('click', async () => {
  const input = document.getElementById('videoCommentInput');
  if (!input) return;
  const content = input.value.trim();
  if (!content) return;
  if (state.backendMode && currentUser()) {
    try {
      await apiRequest('/api/video-comments', {
        method: 'POST',
        body: JSON.stringify({ videoId: activeVideoId, content }),
      });
      input.value = '';
      renderVideoComments();
      return;
    } catch (error) {
      console.error(error);
    }
  }
  const store = videoCommentsStore();
  store[activeVideoId] = store[activeVideoId] || [];
  store[activeVideoId].unshift(`${new Date().toLocaleTimeString('zh-CN')} · ${content}`);
  store[activeVideoId] = store[activeVideoId].slice(0, 30);
  saveVideoComments(store);
  input.value = '';
  renderVideoComments();
});

function setupCommunityLayout() {
  const community = document.getElementById('community');
  if (!community || community.dataset.layoutReady === '1') return;
  community.classList.add('community-page');
  community.innerHTML = `
    <div class="community-shell">
      <div class="community-primary">
        <div class="panel-head community-head">
          <div>
            <h2>互助社区</h2>
          </div>
        </div>
        <article class="community-composer card inset">
          <div class="community-composer-top">
            <img id="communityComposerAvatar" class="community-composer-avatar" src="./woman.png" alt="avatar" />
            <div class="community-composer-fields">
              <input id="postTitle" maxlength="40" placeholder="用一句话给这条分享起个标题" />
              <textarea id="postInput" placeholder="分享你的康复时刻、练习收获或正在遇到的小问题"></textarea>
            </div>
          </div>
          <div class="community-composer-actions">
            <div class="community-toolbar">
              <div class="community-quick-tools">
                <button id="composerImageBtn" class="community-tool-btn" type="button">图片</button>
                <button id="composerVideoBtn" class="community-tool-btn" type="button">视频</button>
                <button id="composerTagBtn" class="community-tool-btn" type="button">标签</button>
                <button id="composerMoodBtn" class="community-tool-btn" type="button">心情</button>
              </div>
            </div>
            <button id="postBtn" class="pill-btn community-publish-btn">发布帖子</button>
          </div>
          <input id="composerImageInput" class="community-hidden-input" type="file" accept="image/*" />
          <input id="composerVideoInput" class="community-hidden-input" type="file" accept="video/*" />
          <div id="communityComposerSummary" class="community-composer-summary hidden"></div>
          <div id="communityComposerPanel" class="community-composer-panel hidden"></div>
        </article>
        <div class="community-feed">
          <div id="postList" class="community-post-grid"></div>
        </div>
        <article id="postDetailPanel" class="card inset post-detail-panel hidden">
          <div id="postDetailEmpty" class="post-detail-empty">
            <h3>帖子详情</h3>
            <p>点开上面任意帖子后，这里会展示完整正文、评论和作者信息。</p>
          </div>
          <div id="postDetailContent" class="hidden"></div>
        </article>
      </div>
      <aside class="community-sidebar">
        <article class="community-side-card">
          <h3>热门话题榜</h3>
          <div id="communityTopicList" class="community-rank-list"></div>
        </article>
        <article class="community-side-card community-side-card-tall">
          <h3>活跃达人榜</h3>
          <div id="communityChampionList" class="community-user-list"></div>
          <div class="community-side-figure">
            <span>看看大家都在聊什么</span>
          </div>
        </article>
      </aside>
    </div>
  `;
  community.dataset.layoutReady = '1';
}

setupCommunityLayout();

function setupCommunityComposerInteractions() {
  document.getElementById('composerImageBtn')?.addEventListener('click', () => {
    clearComposerPanel();
    document.getElementById('composerImageInput')?.click();
  });
  document.getElementById('composerVideoBtn')?.addEventListener('click', () => {
    clearComposerPanel();
    document.getElementById('composerVideoInput')?.click();
  });
  document.getElementById('composerTagBtn')?.addEventListener('click', () => {
    const composer = composerState();
    composer.panel = composer.panel === 'tags' ? '' : 'tags';
    renderComposerAssistPanel();
  });
  document.getElementById('composerMoodBtn')?.addEventListener('click', () => {
    const composer = composerState();
    composer.panel = composer.panel === 'mood' ? '' : 'mood';
    renderComposerAssistPanel();
  });
  document.getElementById('composerImageInput')?.addEventListener('change', (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const composer = composerState();
    composer.imageUrl = URL.createObjectURL(file);
    composer.imageName = file.name;
    renderComposerSelectionSummary();
  });
  document.getElementById('composerVideoInput')?.addEventListener('change', (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const composer = composerState();
    composer.videoUrl = URL.createObjectURL(file);
    composer.videoName = file.name;
    renderComposerSelectionSummary();
  });
}

setupCommunityComposerInteractions();

function ensureAvatarPickerModal() {
  if (document.getElementById('avatarPickerModal')) return;
  const modal = document.createElement('div');
  modal.id = 'avatarPickerModal';
  modal.className = 'modal hidden';
  modal.innerHTML = `
    <div class="modal-card avatar-picker-modal-card">
      <div class="panel-head compact">
        <h3>选择头像</h3>
        <button id="closeAvatarPickerModal" class="pill-btn ghost" type="button">关闭</button>
      </div>
      <div class="avatar-picker-grid">
        <button class="avatar-choice-btn" type="button" data-avatar-choice="${DEFAULT_WOMAN_AVATAR}">
          <img src="${DEFAULT_WOMAN_AVATAR}" alt="woman avatar" />
        </button>
        <button class="avatar-choice-btn" type="button" data-avatar-choice="${DEFAULT_MAN_AVATAR}">
          <img src="${DEFAULT_MAN_AVATAR}" alt="man avatar" />
        </button>
        <button id="customAvatarUploadBtn" class="avatar-choice-btn avatar-upload-btn" type="button" aria-label="上传自定义头像">
          <span>+</span>
        </button>
      </div>
      <input id="customAvatarInput" type="file" accept="image/*" class="community-hidden-input" />
    </div>
  `;
  document.body.appendChild(modal);
}

async function applyAvatarToCurrentUser(avatarUrl) {
  const me = currentUser();
  if (!me || !avatarUrl) return;
  const safeAvatar = normalizeAvatarUrl(avatarUrl);
  if (state.backendMode) {
    try {
      await apiRequest('/api/me', {
        method: 'PATCH',
        body: JSON.stringify({ avatarUrl: safeAvatar }),
      });
      await loadBootstrap();
    } catch (error) {
      console.error(error);
      return;
    }
  } else {
    state.profiles[me.id] = {
      ...(state.profiles[me.id] || {}),
      avatar: safeAvatar,
    };
    state.users = state.users.map((user) => (
      user.id === me.id ? { ...user, avatar: safeAvatar } : user
    ));
    Object.keys(state.userStore || {}).forEach((key) => {
      const bucket = state.userStore[key];
      if (!bucket?.posts) return;
      bucket.posts = bucket.posts.map((post) => {
        if (post.author_id !== me.id) return post;
        return { ...post, authorAvatar: safeAvatar };
      });
    });
    save('rehabProfiles', state.profiles);
    save('rehabUsers', state.users);
    save('rehabUserStore', state.userStore);
  }
  renderPosts();
  renderPostDetail();
  renderProfileData();
  syncUserUI();
  buildCommunitySidebar();
  document.getElementById('avatarPickerModal')?.classList.add('hidden');
}

function setupAvatarPicker() {
  ensureAvatarPickerModal();
  const profileAvatar = document.getElementById('profileAvatar');
  const avatarUrlInput = document.getElementById('avatarUrlInput');
  const saveAvatarBtn = document.getElementById('saveAvatarBtn');
  const avatarEdit = document.querySelector('.avatar-edit');
  avatarUrlInput?.classList.add('hidden');
  saveAvatarBtn?.classList.add('hidden');
  avatarEdit?.querySelector('.avatar-edit-hint')?.remove();
  profileAvatar?.classList.add('is-clickable');
  profileAvatar?.setAttribute('title', '点击更换头像');
  profileAvatar?.addEventListener('click', () => {
    if (!currentUser()) return;
    document.getElementById('avatarPickerModal')?.classList.remove('hidden');
  });
  document.getElementById('closeAvatarPickerModal')?.addEventListener('click', () => {
    document.getElementById('avatarPickerModal')?.classList.add('hidden');
  });
  document.getElementById('avatarPickerModal')?.addEventListener('click', (event) => {
    if (event.target.id === 'avatarPickerModal') event.currentTarget.classList.add('hidden');
  });
  document.getElementById('customAvatarUploadBtn')?.addEventListener('click', () => {
    document.getElementById('customAvatarInput')?.click();
  });
  document.getElementById('customAvatarInput')?.addEventListener('change', (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      applyAvatarToCurrentUser(String(reader.result || ''));
      event.target.value = '';
    };
    reader.readAsDataURL(file);
  });
}

document.getElementById('generatePlanBtn')?.addEventListener('click', () => {
  aiPlan.innerHTML = '<p>已生成计划：每周5次轻中度训练 + 2次恢复拉伸；重点关注核心稳定、关节活动度与呼吸耐力。</p>';
});

document.getElementById('aiAsk')?.addEventListener('click', () => {
  const q = document.getElementById('aiInput').value.trim();
  document.getElementById('aiResponse').textContent = q
    ? `针对“${q}”，建议从RPE 3-4起步，每次20-30分钟，记录心率/疼痛/睡眠，7天后复盘微调。`
    : '请告诉我你的障碍情况、训练目标和可用时段，我会给你个性化建议。';
});

document.getElementById('postBtn').addEventListener('click', async () => {
  const input = document.getElementById('postInput');
  const titleInput = document.getElementById('postTitle');
  const content = input.value.trim();
  const title = titleInput?.value.trim() || '';
  const composer = composerState();
  const category = primaryCategoryFromComposer(composer.tags);
  if (!content) return;
  if (state.backendMode && currentUser()) {
    try {
      const payload = await apiRequest('/api/posts', {
        method: 'POST',
        body: JSON.stringify({ title, category, content }),
      });
      state.posts = payload.posts || [];
      input.value = '';
      if (titleInput) titleInput.value = '';
      resetComposerState();
      renderPosts();
      renderProfileData();
      if (state.posts[0]) openPostDetail(state.posts[0].id);
      return;
    } catch (error) {
      const msg = document.getElementById('authMessage');
      if (msg) msg.textContent = error.message;
      return;
    }
  }
  const box = userBucket();
  const me = currentUser();
  const postId = createLocalPostId();
  box.posts.unshift({
    id: postId,
    author: me?.username || '匿名朋友',
    author_id: me?.id || 'guest',
    authorAvatar: profileAvatarForUserId(me?.id || 'guest'),
    title: title || content.slice(0, 18),
    category,
    content,
    likes: 0,
    comments: [],
    commentCount: 0,
    created_at: new Date().toISOString(),
    tags: [...composer.tags],
    mood: composer.mood,
    imageUrl: composer.imageUrl,
    imageName: composer.imageName,
    videoUrl: composer.videoUrl,
    videoName: composer.videoName,
  });
  input.value = '';
  if (titleInput) titleInput.value = '';
  resetComposerState();
  saveUserBucket();
  renderPosts();
  state.activePostId = postId;
  renderPostDetail();
  renderProfileData();
  renderCalendar();
});

const registerBtn = document.getElementById('registerBtn');
if (registerBtn) registerBtn.addEventListener('click', async () => {
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();
  const msg = document.getElementById('authMessage') || { textContent: '' };
  if (state.backendMode) {
    try {
      const payload = await apiRequest('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });
      persistSession(payload.user, payload.token);
      await loadBootstrap();
      msg.textContent = `注册成功，欢迎 ${payload.user.username}`;
      syncUserUI();
      renderProfileData();
      renderPosts();
      renderCalendar();
      switchTab('profile');
      return;
    } catch (error) {
      msg.textContent = error.message;
      return;
    }
  }
  if (!username || !password) return (msg.textContent = '请输入手机号/用户名和密码');
  if (state.users.find((u) => u.username === username)) return (msg.textContent = '用户已存在');
  const id = `U${Math.floor(1000 + Math.random() * 9000)}`;
  state.users.push({ id, username, password, avatar: DEFAULT_WOMAN_AVATAR });
  state.profiles[id] = { bio: '这个人很神秘，什么都没有留下。', avatar: DEFAULT_WOMAN_AVATAR };
  save('rehabUsers', state.users);
  save('rehabProfiles', state.profiles);
  msg.textContent = `注册成功，你的用户ID是 ${id}`;
});

const loginBtn = document.getElementById('loginBtn');
if (loginBtn) loginBtn.addEventListener('click', async () => {
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();
  const msg = document.getElementById('authMessage') || { textContent: '' };
  if (state.backendMode) {
    try {
      const payload = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });
      persistSession(payload.user, payload.token);
      await loadBootstrap();
      msg.textContent = `登录成功，欢迎 ${username}`;
      syncUserUI();
      renderProfileData();
      renderPosts();
      renderCalendar();
      renderHealthScore();
      switchTab('profile');
      return;
    } catch (error) {
      msg.textContent = error.message;
      return;
    }
  }
  const user = state.users.find((u) => u.username === username && u.password === password);
  if (!user) return (msg.textContent = '登录失败，请检查账号或密码');
  state.user = { id: user.id, username: user.username };
  save('rehabUser', state.user);
  msg.textContent = `登录成功，欢迎 ${username}`;
  syncUserUI();
  renderProfileData();
  renderPosts();
  renderCalendar();
  renderHealthScore();
  switchTab('profile');
});

const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) logoutBtn.addEventListener('click', async () => {
  if (state.backendMode) {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch (error) {
      console.error(error);
    }
    clearSession();
  } else {
    state.user = null;
    localStorage.removeItem('rehabUser');
  }
  const msg = document.getElementById('authMessage');
  if (msg) msg.textContent = '已退出登录';
  syncUserUI();
  renderProfileData();
  renderPosts();
  renderCalendar();
  renderHealthScore();
});


const logoutBtn2 = document.getElementById('logoutBtn2');
if (logoutBtn2) logoutBtn2.addEventListener('click', async () => {
  if (state.backendMode) {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch (error) {
      console.error(error);
    }
    clearSession();
  } else {
    state.user = null;
    localStorage.removeItem('rehabUser');
  }
  const msg = document.getElementById('authMessage');
  if (msg) msg.textContent = '已退出登录';
  syncUserUI();
  renderProfileData();
  renderPosts();
  renderCalendar();
  renderHealthScore();
});

document.body.addEventListener('click', (e) => {
  const avatarChoiceBtn = e.target.closest('.avatar-choice-btn');
  if (avatarChoiceBtn?.dataset.avatarChoice) {
    applyAvatarToCurrentUser(avatarChoiceBtn.dataset.avatarChoice);
    return;
  }
  if (e.target.classList.contains('collect-btn')) addFavorite(e.target.dataset.item, e.target.dataset.category);
  if (e.target.classList.contains('read-btn')) {
    const readId = e.target.dataset.readId;
    e.target.textContent = '阅读计时中...';
    e.target.disabled = true;
    setTimeout(() => {
      const metrics = todayMetrics();
      if (!metrics.articleReads.includes(readId)) {
        metrics.articleReads.push(readId);
        saveUserBucket();
      }
      e.target.textContent = '已计分';
      renderHealthScore();
    }, 60000);
  }
  if (e.target.classList.contains('follow-btn')) toggleFollow(e.target.dataset.uid);
  if (e.target.classList.contains('dm-open-btn')) openDmWith(e.target.dataset.uid);
  if (e.target.classList.contains('open-post-detail')) openPostDetail(e.target.dataset.postId);
  if (e.target.classList.contains('open-user-profile')) openUserProfileModal(e.target.dataset.userId);
  if (e.target.classList.contains('start-dm-user')) {
    openDmWith(e.target.dataset.userId);
    switchTab('profile');
  }
  if (e.target.classList.contains('follow-from-profile')) {
    toggleFollow(e.target.dataset.userId).then(() => openUserProfileModal(e.target.dataset.userId));
  }
  if (e.target.classList.contains('reply-comment-btn')) {
    document.getElementById(`reply-form-${e.target.dataset.commentId}`)?.classList.toggle('hidden');
  }
  if (e.target.classList.contains('submit-reply-btn')) {
    submitReply(state.activePostId, e.target.dataset.commentId, e.target.dataset.replyToUserId);
  }
  if (e.target.classList.contains('composer-option-chip')) {
    const tag = e.target.dataset.tagValue;
    if (!tag) return;
    const composer = composerState();
    if (composer.tags.includes(tag)) composer.tags = composer.tags.filter((item) => item !== tag);
    else composer.tags.push(tag);
    renderComposerSelectionSummary();
    renderComposerAssistPanel();
  }
  if (e.target.classList.contains('composer-emoji-btn')) {
    const mood = e.target.dataset.moodValue;
    if (!mood) return;
    composerState().mood = mood;
    renderComposerSelectionSummary();
    renderComposerAssistPanel();
  }
  if (e.target.classList.contains('composer-remove-chip')) {
    const composer = composerState();
    const removeType = e.target.dataset.removeType;
    if (removeType === 'image') {
      composer.imageUrl = '';
      composer.imageName = '';
      const input = document.getElementById('composerImageInput');
      if (input) input.value = '';
    }
    if (removeType === 'video') {
      composer.videoUrl = '';
      composer.videoName = '';
      const input = document.getElementById('composerVideoInput');
      if (input) input.value = '';
    }
    if (removeType === 'tag') {
      const tag = e.target.dataset.tagValue;
      composer.tags = composer.tags.filter((item) => item !== tag);
    }
    if (removeType === 'mood') {
      composer.mood = '';
    }
    renderComposerSelectionSummary();
    renderComposerAssistPanel();
  }
});

const openFriendSearchBtn = document.getElementById('openFriendSearch');
if (openFriendSearchBtn) openFriendSearchBtn.addEventListener('click', () => {
  document.getElementById('friendSearchBox').classList.toggle('hidden');
});

const friendSearchBtn = document.getElementById('friendSearchBtn');
if (friendSearchBtn) friendSearchBtn.addEventListener('click', () => {
  renderFriendResults(document.getElementById('friendKeyword').value);
});

const saveAvatarBtn = document.getElementById('saveAvatarBtn');
if (saveAvatarBtn) saveAvatarBtn.addEventListener('click', async () => {
  const me = currentUser();
  if (!me) return;
  const url = document.getElementById('avatarUrlInput')?.value.trim();
  if (!url) return;
  await applyAvatarToCurrentUser(url);
});

const dmTargetEl = document.getElementById('dmTarget');
if (dmTargetEl) dmTargetEl.addEventListener('change', renderDmThread);

const saveBioBtn = document.getElementById('saveBioBtn');
if (saveBioBtn) saveBioBtn.addEventListener('click', async () => {
  const me = currentUser();
  if (!me) return;
  const bioInput = document.getElementById('profileBioInput');
  if (!state.profileBioEditing) {
    state.profileBioEditing = true;
    syncProfileBioEditor();
    bioInput?.focus();
    bioInput?.setSelectionRange?.(bioInput.value.length, bioInput.value.length);
    return;
  }
  const bio = bioInput.value.trim();
  if (state.backendMode) {
    try {
      await apiRequest('/api/me', {
        method: 'PATCH',
        body: JSON.stringify({ bio: bio || '这个人很神秘，什么都没有留下。' }),
      });
      await loadBootstrap();
      state.profileBioEditing = false;
      renderProfileData();
      return;
    } catch (error) {
      console.error(error);
      return;
    }
  }
  state.profiles[me.id] = { ...(state.profiles[me.id] || {}), bio: bio || '这个人很神秘，什么都没有留下。' };
  save('rehabProfiles', state.profiles);
  state.profileBioEditing = false;
  renderProfileData();
});

const dmSendBtn = document.getElementById('dmSendBtn');
if (dmSendBtn) dmSendBtn.addEventListener('click', async () => {
  const me = currentUser();
  const targetId = document.getElementById('dmTarget').value;
  const text = document.getElementById('dmInput').value.trim();
  if (!me || !targetId || !text) return;
  if (state.backendMode) {
    try {
      const payload = await apiRequest('/api/messages', {
        method: 'POST',
        body: JSON.stringify({ targetId, text }),
      });
      state.unreadDmCount = payload.unreadDmCount || state.unreadDmCount || 0;
      state.unreadByUser = payload.unreadByUser || state.unreadByUser || {};
      refreshUnreadBadge();
      document.getElementById('dmInput').value = '';
      renderDmThread();
      return;
    } catch (error) {
      console.error(error);
      return;
    }
  }
  const key = pairKey(me.id, targetId);
  const target = state.users.find((u) => u.id === targetId);
  state.dmThreads[key] = state.dmThreads[key] || [];
  state.dmThreads[key].push({ from: me.id, to: targetId, fromName: me.username, toName: target?.username || targetId, text, time: new Date().toLocaleString('zh-CN') });
  save('rehabDmThreads', state.dmThreads);
  document.getElementById('dmInput').value = '';
  renderDmThread();
});

const noDisturbEl = document.getElementById('noDisturb');
const limitMinutesEl = document.getElementById('limitMinutes');
if (noDisturbEl && limitMinutesEl) {
  const syncLimitEditable = () => { limitMinutesEl.disabled = !noDisturbEl.checked; };
  noDisturbEl.addEventListener('change', syncLimitEditable);
  syncLimitEditable();
}

document.getElementById('closeRestModal').addEventListener('click', () => restModal.classList.add('hidden'));
document.getElementById('closeUserProfileModal')?.addEventListener('click', () => {
  document.getElementById('userProfileModal')?.classList.add('hidden');
});
document.getElementById('userProfileModal')?.addEventListener('click', (e) => {
  if (e.target.id === 'userProfileModal') e.currentTarget.classList.add('hidden');
});

const video = document.getElementById('rehabVideo');
let watchedSeconds = 0;
let currentVideoScored = false;
setInterval(() => {
  if (!video.paused && !video.ended) {
    watchedSeconds += 1;
    if (!currentVideoScored && watchedSeconds >= 60) {
      const metrics = todayMetrics();
      const videoKey = video.currentSrc || '主视频';
      if (!metrics.videoReads.includes(videoKey)) {
        metrics.videoReads.push(videoKey);
        saveUserBucket();
        renderHealthScore();
      }
      currentVideoScored = true;
    }
  } else {
    watchedSeconds = 0;
    currentVideoScored = false;
  }
}, 1000);

const appShell = document.querySelector('.app-shell');
const aiFloatBtn = document.getElementById('aiFloatBtn');
const islandOverlay = document.getElementById('islandOverlay');
const islandLoadingScreen = document.getElementById('islandLoadingScreen');
const islandSceneScreen = document.getElementById('islandSceneScreen');
const islandLoadingText = document.getElementById('islandLoadingText');
const islandWelcomeDialog = document.getElementById('islandWelcomeDialog');
const islandReadyBtn = document.getElementById('islandReadyBtn');
const islandExitBtn = document.getElementById('islandExitBtn');
const ISLAND_FADE_MS = 420;
let islandCloseTimer = null;
function loadExternalScript(src) {
  return new Promise((resolve) => {
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.head.appendChild(s);
  });
}

async function ensureIslandEngine(maxWaitMs = 1800) {
  if (window.Island3D?.start) return true;
  if (!window.THREE) {
    const threeCandidates = [
      'https://cdn.jsdelivr.net/npm/three@0.164.1/build/three.min.js',
      'https://unpkg.com/three@0.164.1/build/three.min.js',
      'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
    ];
    for (const src of threeCandidates) {
      // eslint-disable-next-line no-await-in-loop
      await loadExternalScript(src);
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
      // eslint-disable-next-line no-await-in-loop
      await loadExternalScript(src);
      if (window.THREE?.GLTFLoader) break;
    }
  }
  if (!window.Island3D?.start) {
    await loadExternalScript(`island3d.js?v=${Date.now()}`);
  }
  const start = Date.now();
  while (Date.now() - start < maxWaitMs) {
    await new Promise((resolve) => window.setTimeout(resolve, 80));
    if (window.Island3D?.start) return true;
  }
  return false;
}

function enterIslandOverlay() {
  if (!islandOverlay || !islandLoadingScreen || !islandSceneScreen) return;
  if (islandCloseTimer) {
    window.clearTimeout(islandCloseTimer);
    islandCloseTimer = null;
  }
  aiFloatBtn?.classList.add('is-hidden');
  appShell?.classList.add('journey-fade-out');
  islandOverlay.classList.remove('hidden');
  islandOverlay.setAttribute('aria-hidden', 'false');
  islandLoadingScreen.classList.remove('hidden');
  islandSceneScreen.classList.add('hidden');
  islandWelcomeDialog?.classList.add('hidden');
  islandLoadingText.textContent = '正在加载您的专属健康岛屿 0%';
  void islandOverlay.offsetWidth;
  islandOverlay.classList.add('visible');
}

function exitIslandOverlay() {
  window.Island3D?.stop();
  aiFloatBtn?.classList.remove('is-hidden');
  appShell?.classList.remove('journey-fade-out');
  islandOverlay?.classList.remove('visible');
  if (!islandOverlay) return;
  islandOverlay.setAttribute('aria-hidden', 'true');
  islandCloseTimer = window.setTimeout(() => {
    islandOverlay.classList.add('hidden');
    islandLoadingScreen?.classList.remove('hidden');
    islandSceneScreen?.classList.add('hidden');
    islandWelcomeDialog?.classList.add('hidden');
    islandCloseTimer = null;
  }, ISLAND_FADE_MS);
}

async function openIslandExperience() {
  if (!islandOverlay || !islandLoadingScreen || !islandSceneScreen) return;
  enterIslandOverlay();
  const engineReady = await ensureIslandEngine();
  if (!engineReady) {
    islandLoadingText.textContent = '加载失败：3D引擎未加载，请刷新后重试';
    return;
  }
  const islandApi = window.Island3D;
  if (!islandApi?.start) {
    islandLoadingText.textContent = '加载失败：3D引擎未就绪';
    return;
  }
  const ok = await islandApi.start({
    containerId: 'island3DViewport',
    worldModelPath: 'https://raw.githubusercontent.com/yyyyyyyyyuh/new/main/3dground.glb',
    characterModelPath: 'https://raw.githubusercontent.com/yyyyyyyyyuh/new/main/new_girl.glb',
    onProgress: (progress) => {
      const val = Math.max(0, Math.min(100, Math.round(progress)));
      islandLoadingText.textContent = `正在加载您的专属健康岛屿 ${val}%`;
    },
  });
  if (!ok) {
    islandLoadingText.textContent = '加载失败：请确认 3dground.glb / new_girl.glb 已上传到可公网访问地址';
    return;
  }
  islandLoadingScreen.classList.add('hidden');
  islandSceneScreen.classList.remove('hidden');
  islandWelcomeDialog?.classList.remove('hidden');
}

['click', 'pointerup', 'touchend'].forEach((eventName) => {
  aiFloatBtn?.addEventListener(eventName, (event) => {
    event.preventDefault();
    openIslandExperience();
  });
});

islandExitBtn?.addEventListener('click', exitIslandOverlay);
islandReadyBtn?.addEventListener('click', () => {
  islandWelcomeDialog?.classList.add('hidden');
  window.Island3D?.enterExploreMode();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && islandOverlay && !islandOverlay.classList.contains('hidden')) {
    exitIslandOverlay();
  }
});

async function init() {
  ensureUserModel();
  await loadBootstrap();
  cleanupProfilePanels();
  setupAvatarPicker();
  todayDate.textContent = new Date().toLocaleDateString('zh-CN');
  renderPlans();
  renderCalendar();
  renderCareText();
  renderList('knowledgeList', knowledgeData, '健康知识');
  renderSportsSection();
  renderVideoCards();
  renderDigitalHumanCards();
  closeVideoDetail();
  initTherapyFilters();
  renderTherapistsByRegion();
  renderShop('全部');
  document.getElementById('searchTherapistBtn')?.addEventListener('click', renderTherapistsByRegion);
  document.getElementById('citySelect')?.addEventListener('change', renderTherapistsByRegion);
  document.getElementById('shopCategory')?.addEventListener('click', (e) => {
    if (!e.target.classList.contains('shop-chip')) return;
    renderShop(e.target.dataset.category);
  });
  renderPosts();
  renderPostDetail();
  syncUserUI();
  renderHealthScore();
  renderFriendResults();
  renderProfileData();
  syncProfileAuthVisibility();
  refreshUnreadBadge();
  initIslandEntry();
}

init();
