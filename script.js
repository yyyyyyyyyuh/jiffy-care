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

const state = {
  user: JSON.parse(localStorage.getItem('rehabUser') || 'null'),
  users: JSON.parse(localStorage.getItem('rehabUsers') || '[]'),
  posts: JSON.parse(localStorage.getItem('rehabPosts') || '[]'),
  favorites: JSON.parse(localStorage.getItem('rehabFavorites') || '[]'),
  history: JSON.parse(localStorage.getItem('rehabHistory') || '[]'),
  checkins: JSON.parse(localStorage.getItem('rehabCheckins') || '[]'),
  followGraph: JSON.parse(localStorage.getItem('rehabFollowGraph') || '{}'),
  dmThreads: JSON.parse(localStorage.getItem('rehabDmThreads') || '{}'),
  profiles: JSON.parse(localStorage.getItem('rehabProfiles') || '{}'),
  userStore: JSON.parse(localStorage.getItem('rehabUserStore') || '{}'),
};

const knowledgeData = [
  '楗绠＄悊锛氬悍澶嶆湡浼樺厛楂樿泲鐧姐€佷綆鐐庢€чギ椋熴€?,
  '鐫＄湢鎭㈠锛氬浐瀹氱潯鐪犳椂娈垫湁鍔╀簬绁炵粡淇銆?,
  '鐤肩棝骞查锛氭寔缁柤鐥涙椂浼樺厛瀵绘眰涓撲笟鐞嗙枟璇勪及銆?,
];
const sportsData = [
  '2026 鍏ㄥ浗娈嬬柧浜虹ぞ鍖鸿繍鍔ㄤ細鏂板杞绡悆浣撻獙缁勩€?,
  '澶氬湴浣撹偛棣嗗畬鎴愭棤闅滅鍗囩骇骞跺紑鏀惧悍澶嶆椂娈点€?,
  '鍏泭鏈烘瀯鑱斿悎楂樻牎涓惧姙鈥滆繍鍔ㄥ悍澶嶅紑鏀惧懆鈥濄€?,
];
const sportsFeatureArticles = [
  {
    id: 'sports-a66',
    title: '涓尰鍖婚櫌鎻愪緵鈥滀綇鍏诲尰鎶ゅ悍鈥濈患鍚堟湇鍔?,
    cover: 'https://kangfu.app/wp-content/uploads/2025/02/661bc6eb75900af511933b2cf18d4d02.jpg',
    sourceUrl: 'https://kangfu.app/archives/66',
    publishDate: '2021骞?鏈?鏃?,
    paragraphs: [
      '鈥滃綋鏃跺懡淇濅綇灏卞凡缁忓緢濂戒簡锛岄兘瑕佸喅瀹氭斁寮冧簡锛岀粡鏈嬪弸浠嬬粛鎵嶆潵鍒颁簡杩欓噷銆傗€濆彛榻挎竻鏅般€佽璇濇祦鍒╃殑浣曞厛鐢熷畬鍏ㄨ浜烘兂涓嶅埌涓€涓鏈堝墠鐨勪粬鍒氱粡鍘嗕簡涓€鍦衡€滅敓姝绘悘鏂椻€濄€?,
      '杩欓噷鎸囩殑鏄敱涓崕鑰佸瓧鍙蜂節鍜屽爞鍦ㄩ噾灞卞紑璁剧殑绗竴瀹剁患鍚堟€т腑鍖诲尰闄⑩€斺€斾笂娴蜂節鍜屽爞涓尰鍖婚櫌銆傝瘯钀ヤ笟浠ユ潵锛岃澶氭偅鑰呮厱鍚嶈€屾潵锛岀洰鍓嶅凡鏈夊ぇ閲忓簥浣嶆姇鍏ヤ娇鐢ㄣ€?,
      '鍓嶆鏃堕棿锛屼綍鍏堢敓鍦ㄤ笂鐝矾涓婄獊鍙戣剳鍑鸿锛屽叏韬鍣ㄥ畼鎹熶激锛岀粡杩囧洓鍗佸澶?ICU 娌荤枟鍚庤浆鍏ヤ節鍜屽爞涓尰鍖婚櫌杩涜搴峰娌荤枟銆?,
      '鍖婚櫌涓撳涓轰粬鍒跺畾浜嗗叏闈㈠悍澶嶈鍒掞紝搴峰娌荤枟甯堜篃鎸佺画杩涜蹇冪悊鐤忓銆傜粡杩囦竴涓鏈堝悍澶嶏紝浣曞厛鐢熸槑鏄炬劅瑙夎韩浣撳湪閫愭鎭㈠銆?,
      '鈥滀節鍜屽爞鈥濆巻缁忓骞村彂灞曪紝浠ヨ嵂鏉愰亾鍦般€佽揣鐪熶环瀹炪€佹湇鍔″懆鍒拌€岄椈鍚嶏紝涓嶄粎鑾峰緱鈥滀腑鍗庤€佸瓧鍙封€濈О鍙凤紝涔熻耽寰椾簡绀句細淇¤禆銆?,
      '鍖婚櫌绉夋壙浼犵粺涓尰鑽吇鐢熸枃鍖栵紝鑱氱劍涓尰瀛︺€佽€佸勾鍖诲銆佸悍澶嶅尰瀛︾瓑鏂瑰悜锛屼负灞呮皯灏ゅ叾鑰佸勾缇や綋鎻愪緵鈥滀綇銆佸吇銆佸尰銆佹姢銆佸悍鈥濅簲浣嶄竴浣撶患鍚堟湇鍔°€?,
      '鎹粙缁嶏紝鍖婚櫌浣嶄簬鏉窞婀惧ぇ閬擄紝璁炬湁涓尰绉戙€佸唴绉戙€佸悍澶嶅尰瀛︾绛変复搴婄瀹わ紝骞堕厤澶囪緝瀹屽杽鐨勬楠屼笌璇婄枟璁惧锛屽彲婊¤冻澶氭牱鍖栧悍澶嶅氨鍖婚渶姹傘€?,
    ],
  },
  {
    id: 'sports-a12',
    title: '涓浗搴峰鍖荤枟闇€姹傚ぇ澧?涓撶鍖婚櫌鑳藉惁鐮磋В鈥滀竴搴婇毦姹傗€濓紵',
    cover: 'https://kangfu.app/wp-content/uploads/2025/01/a393022c7f4a81c778ec23b184519dbb.jpg',
    sourceUrl: 'https://kangfu.app/archives/12',
    publishDate: '2025骞?鏈?,
    paragraphs: [
      '杩囧幓锛屽浜庝富娴佸叕绔嬪尰闄㈣€岃█锛岀敱浜庡垱鏀跺皯銆佺梾搴婂懆杞參锛屽悍澶嶅尰瀛︾閫氬父琚涓烘瘮杈冭竟缂樼殑绉戝銆備絾涓庝箣褰㈡垚瀵规瘮鐨勬槸锛屼腑鍥藉搴峰鏈嶅姟闇€姹備笉鏂闀匡紝渚涢渶鐭涚浘浜熷緟鐮磋В銆?,
      '鎹叕寮€鎶ラ亾锛屾垜鍥芥槸鍏ㄧ悆搴峰闇€姹傝緝澶х殑鍥藉锛屽悍澶嶉渶姹傛€讳汉鏁拌秴4.6浜夸汉锛屽寘鍚け鑳藉け鏅鸿€佸勾缇や綋銆佹畫鐤句汉缇や綋涓庢參鎬х梾鎮ｈ€呯瓑銆?,
      '浠ヨ剳鍗掍腑涓轰緥锛?0宀佸強浠ヤ笂浜虹兢鐜版湁鎮ｈ€呰妯¤緝澶э紝璁稿鎮ｈ€呭湪鎬ユ€ф湡鍚庝粛闇€瑕佹洿涓撲笟銆佹洿闀挎湡鐨勫悍澶嶆不鐤椼€?,
      '涓村簥涓撳鎸囧嚭锛屾偅鑰呮槸鍚﹁幏寰椾笓涓氬悍澶嶆不鐤楋紝浼氭樉钁楀奖鍝嶅洖褰掓甯哥敓娲荤殑姒傜巼锛涘悓鏃朵粠韬綋鍒板績鐞嗙殑鍏ㄦ柟浣嶆敮鎸佷篃闈炲父鍏抽敭銆?,
      '鐜板疄涓紝鍙楅檺浜庡叕绔嬪尰鐤楁満鏋勮祫婧愶紝涓嶅彲鑳借鐩栨墍鏈夋偅鑰呯殑宸紓鍖栧悍澶嶉渶姹傦紝搴婁綅涓庢湇鍔′緵缁欑煕鐩句粛鐒跺瓨鍦ㄣ€?,
      '鏀跨瓥灞傞潰宸查紦鍔卞拰寮曞绀句細鍔涢噺涓惧姙瑙勬ā鍖栥€佽繛閿佸寲搴峰鍖荤枟涓績锛屽鍔犲彲鎻愪緵搴峰鍖荤枟鏈嶅姟鐨勬満鏋勪笌搴婁綅鏁伴噺銆?,
      '鍦ㄥ叕绔嬩綋绯讳箣澶栵紝闈炲叕绔嬪悍澶嶅尰鐤楁満鏋勪笌鍏珛鍖婚櫌褰㈡垚浜掕ˉ锛屾鍦ㄦ垚涓虹紦瑙ｄ緵闇€鐭涚浘鐨勯噸瑕佽矾寰勪箣涓€銆?,
      '鏈湀锛屽寳浜仴鍢夊悍澶嶅尰闄㈡寮忓紑涓氾紝璁″垝鑱氱劍鑴戜績閱掑悍澶嶃€佽剳鍗掍腑搴峰銆侀噸鐥囧悍澶嶇瓑鏂瑰悜锛屼綋鐜颁簡涓撶鍖栧彂灞曡秼鍔裤€?,
      '浠庣粺璁″勾閴寸湅锛岃繎骞村悍澶嶅尰闄㈡€婚噺鎸佺画澧為暱锛屽叾涓潪鍏珛鏈烘瀯澧為€熸槑鏄撅紝甯傚満缂哄彛姝ｅ湪琚洿蹇～琛ャ€?,
      '涓氬唴瑙傜偣璁や负锛屽湪鎬ユ€ф湡鏁戞不鍚庤浆鍏ヤ笓涓氬悍澶嶅尰闄紝鑳藉褰㈡垚鏇撮『鐣呯殑杩炵画娌荤枟琛旀帴锛屽苟浜х敓绀鸿寖鏁堝簲銆?,
      '涓庢鍚屾椂锛屽悍澶嶅尰甯堜笌娌荤枟甯堟暟閲忎笉瓒充粛鏄叧閿寫鎴橈紝闇€瑕佺户缁畬鍠勫煿鍏讳綋绯伙紝鎺ㄨ繘鏃㈡噦涓村簥鍙堟噦搴峰鐨勫鍚堝瀷浜烘墠寤鸿銆?,
      '鎬讳綋鏉ョ湅锛屽悍澶嶅尰鐤楁浠庘€滃彲閫夐」鈥濊蛋鍚戔€滃垰闇€椤光€濓紝鎻愬崌鏈嶅姟鍙強鎬т笌涓撲笟鍖栨按骞冲皢鏄笅涓€闃舵閲嶇偣銆?,
    ],
  },
];

const videoItems = [
  {
    id: 'v1',
    title: '鍋ヨ韩60绉掞細闈犲闈欒共鐨勬纭Э鍔匡紝鈥滆共鈥濋敊浜嗚啙鐩栨崯浼や笉鍙€嗭紒',
    src: './video.mp4',
    cover: 'https://images.pexels.com/photos/6455777/pexels-photo-6455777.jpeg?auto=compress&cs=tinysrgb&w=1200',
    duration: '01:00',
  },
  {
    id: 'v2',
    title: '涓€棣栭煶涔愭寫鎴樺紑鍚堣烦锛岀湅鐪嬩綘鑳藉仛澶氬皯锛?,
    src: './video1.mp4',
    cover: 'https://images.pexels.com/photos/4498606/pexels-photo-4498606.jpeg?auto=compress&cs=tinysrgb&w=1200',
    duration: '03:14',
  },
  {
    id: 'v3',
    title: '涓嬭偄搴峰蹇呭仛鐨?涓姩浣滐紒蹇潵鍜屾垜浠粌璧锋潵鍚?,
    src: './video2.mp4',
    cover: 'https://images.unsplash.com/photo-1549576490-b0b4831ef60a?w=900&auto=format&fit=crop',
    duration: '02:32',
  },
  {
    id: 'v4',
    title: '涓嬭偄鎭㈠璁粌锛氬畨鍏ㄦ彁鍗囪啙韪濈ǔ瀹氭€?,
    src: './video.mp4',
    cover: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=900&auto=format&fit=crop',
    duration: '04:06',
  },
  {
    id: 'v5',
    title: '鍛煎惛鑺傚緥璁粌锛?0绉掓仮澶嶄綋鑳界姸鎬?,
    src: './video1.mp4',
    cover: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=900&auto=format&fit=crop',
    duration: '01:20',
  },
  {
    id: 'v6',
    title: '鐫″墠鏀炬澗鎷変几锛氭敼鍠勭潯鐪犺川閲忕殑杞昏缁?,
    src: './video2.mp4',
    cover: 'https://images.unsplash.com/photo-1574680096145-d05b474e2155?w=900&auto=format&fit=crop',
    duration: '02:48',
  },
];
const video2Override = {
  title: '涓€棣栭煶涔愭寫鎴樺紑鍚堣烦锛岀湅鐪嬩綘鑳藉仛澶氬皯锛?,
  src: './video1.mp4',
  duration: '00:53',
};

const video3Override = {
  title: '涓嬭偄搴峰蹇呭仛鐨?涓姩浣滐紒蹇潵鍜屾垜浠粌璧锋潵鍚?,
  src: './video2.mp4',
  duration: '02:32',
};

const videoSourceCandidates = {
  v1: ['./video.mp4', 'https://www.w3schools.com/html/mov_bbb.mp4'],
  v2: ['./video1.mp4', 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4'],
  v3: ['./video2.mp4', 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4'],
};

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
  ['鏅ㄩ棿鎷変几', '15鍒嗛挓', '鍛煎惛涓庝笂鑲㈡斁鏉?],
  ['鏍稿績绋冲畾', '20鍒嗛挓', '鍧愬Э骞宠　璁粌'],
  ['姝ユ€佽緟鍔?, '25鍒嗛挓', '姝ユ€佺煫姝ｄ笌鑰愬姏'],
  ['鐫″墠鑸掔紦', '12鍒嗛挓', '鑲╅涓庢儏缁斁鏉?],
];

const therapyMap = {
  娴欐睙: {
    鏉窞: [
      { name: '鍛ㄦ櫒', title: '绁炵粡搴峰鐞嗙枟甯?, price: '楼198/娆?, mode: '鏀寔涓婇棬' },
      { name: '鏋楁偊', title: '杩愬姩搴峰娌荤枟甯?, price: '楼228/娆?, mode: '鏀寔涓婇棬' },
    ],
    瀹佹尝: [{ name: '椤惧畞', title: '鍏宠妭搴峰鐞嗙枟甯?, price: '楼188/娆?, mode: '鏀寔涓婇棬' }],
  },
  涓婃捣: {
    涓婃捣甯? [
      { name: '闄堝嘲', title: '鑴婃煴搴峰鐞嗙枟甯?, price: '楼260/娆?, mode: '鏀寔涓婇棬' },
      { name: '寰愭櫞', title: '鍎跨搴峰娌荤枟甯?, price: '楼230/娆?, mode: '鏈烘瀯/涓婇棬' },
    ],
  },
  骞夸笢: {
    骞垮窞: [{ name: '榛勬澃', title: '鏈悗搴峰鐞嗙枟甯?, price: '楼210/娆?, mode: '鏀寔涓婇棬' }],
    娣卞湷: [{ name: '鑻忛泤', title: '濮挎€佺煫姝ｇ悊鐤楀笀', price: '楼240/娆?, mode: '鏀寔涓婇棬' }],
  },
};

const shopItems = [
  { category: '鍔╄璁惧', name: '杞婚噺鍔╄鍣?, price: '楼299', img: 'https://images.unsplash.com/photo-1542816417-0983678b9c7b?w=600' },
  { category: '搴峰璁粌', name: '寮瑰姏璁粌甯﹀瑁?, price: '楼69', img: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600' },
  { category: '鐞嗙枟鍣ㄦ', name: '渚挎惡绛嬭啘鏀炬澗浠?, price: '楼199', img: 'https://images.unsplash.com/photo-1593079831268-3381b0db4a77?w=600' },
  { category: '搴峰璁粌', name: '骞宠　璁粌鍨?, price: '楼159', img: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600' },
  { category: '鐞嗙枟鍣ㄦ', name: '鐑暦鐞嗙枟鎶よ啙', price: '楼129', img: 'https://images.unsplash.com/photo-1584467735871-10c1a977fd2c?w=600' },
  { category: '鍔╄璁惧', name: '鎶樺彔闃叉粦鎷愭潠', price: '楼89', img: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?w=600' },
];

function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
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
      return { ...u, id: `U${1000 + idx}` };
    }
    return u;
  });
  const seed = [
    { id: 'U2001', username: '闃冲厜灏忓畤', password: '123456' },
    { id: 'U2002', username: '搴峰灏忔灄', password: '123456' },
  ];
  seed.forEach((u) => {
    if (!state.users.find((x) => x.id === u.id || x.username === u.username)) {
      state.users.push(u);
      changed = true;
    }
  });
  state.users.forEach((u) => {
    if (!state.profiles[u.id]) {
      state.profiles[u.id] = {
        bio: '鐑埍搴峰璁粌涓庝簰鍔╀氦娴併€?,
        avatar: `https://i.pravatar.cc/120?u=${u.id}`,
      };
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
  const name = user?.username || '鏈嬪弸';
  document.getElementById('welcomeName').textContent = name;
  document.getElementById('sideName').textContent = user?.username || '璁垮鐢ㄦ埛';
  document.getElementById('sideState').textContent = user ? `ID:${user.id}` : '鏈櫥褰?;
}

function syncProfileAuthVisibility() {
  const block = document.getElementById('profileAuthBlock');
  const logout2 = document.getElementById('logoutBtn2');
  const loggedIn = Boolean(currentUser());
  if (block) block.classList.toggle('hidden', loggedIn);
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
  const weekLabels = ['涓€', '浜?, '涓?, '鍥?, '浜?, '鍏?, '鏃?];
  calendarWeek.innerHTML = weekLabels.map((w) => `<div>${w}</div>`).join('');

  const monthPrefix = `${y}-${String(m + 1).padStart(2, '0')}-`;
  const checkins = userBucket().checkins;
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
  document.getElementById(elId).innerHTML = list
    .map((item) => {
      return `<div>${item} <button class="hub-btn collect-btn" data-category="${category}" data-item="${item}">鏀惰棌</button></div>`;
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
          <p>${article.publishDate} 路 鐐瑰嚮闃呰姝ｆ枃</p>
        </div>
      </article>
    `)
    .join('');

  const openDetail = (articleId) => {
    const target = sportsFeatureArticles.find((x) => x.id === articleId);
    if (!target) return;
    const paragraphs = target.paragraphs.map((p) => `<p>${p}</p>`).join('');
    detail.innerHTML = `
      <button id="sportsArticleBack" class="pill-btn ghost">杩斿洖璧勮鍒楄〃</button>
      <h3>${target.title}</h3>
      <img src="${target.cover}" alt="${target.title}" />
      ${paragraphs}
      <p>鍘熸枃閾炬帴锛?a href="${target.sourceUrl}" target="_blank" rel="noopener noreferrer">${target.sourceUrl}</a></p>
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

function addFavorite(item, category) {
  const box = userBucket();
  box.favorites.unshift({ item, category, time: new Date().toLocaleString('zh-CN') });
  box.favorites = box.favorites.slice(0, 50);
  saveUserBucket();
  renderProfileData();
}

function addHistory(item) {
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

function renderVideoComments() {
  const list = document.getElementById('videoCommentList');
  if (!list) return;
  const store = videoCommentsStore();
  const comments = store[activeVideoId] || [];
  list.innerHTML = comments.length ? comments.map((x) => `<p>${x}</p>`).join('') : '<p>鏆傛棤璇勮锛屾潵鍙戝竷绗竴鏉″惂銆?/p>';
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

function describeCameraError(err) {
  const name = err?.name || '';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') return '鎽勫儚澶存潈闄愯鎷掔粷';
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') return '鏈壘鍒板彲鐢ㄦ憚鍍忓ご';
  if (name === 'NotReadableError' || name === 'TrackStartError') return '鎽勫儚澶磋鍗犵敤鎴栨棤娉曡鍙?;
  if (name === 'OverconstrainedError' || name === 'ConstraintNotSatisfiedError') return '鎽勫儚澶翠笉鏀寔褰撳墠鍒嗚鲸鐜?鍓嶅悗缃姹?;
  if (name === 'SecurityError') return '褰撳墠椤甸潰涓嶆槸瀹夊叏鐜锛堥渶 https 鎴?localhost锛?;
  if (name === 'AbortError') return '鎽勫儚澶村惎鍔ㄨ涓柇';
  return err?.message || '鏈煡閿欒';
}

function waitForVideoReady(videoEl, timeoutMs = 7000) {
  return new Promise((resolve, reject) => {
    if (!videoEl) return reject(new Error('no-video-el'));

    const isReady = () =>
      Number(videoEl.videoWidth) > 0 &&
      Number(videoEl.videoHeight) > 0 &&
      videoEl.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA;

    if (isReady()) return resolve();

    let rafId = null;
    const timer = window.setTimeout(() => {
      cleanup();
      reject(new Error('camera-no-frames'));
    }, timeoutMs);

    const onMaybeReady = () => {
      if (!isReady()) return;
      cleanup();
      resolve();
    };

    const tick = () => {
      if (isReady()) {
        cleanup();
        resolve();
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    function cleanup() {
      window.clearTimeout(timer);
      if (rafId) window.cancelAnimationFrame(rafId);
      videoEl.removeEventListener('loadedmetadata', onMaybeReady);
      videoEl.removeEventListener('loadeddata', onMaybeReady);
      videoEl.removeEventListener('canplay', onMaybeReady);
      videoEl.removeEventListener('playing', onMaybeReady);
    }

    videoEl.addEventListener('loadedmetadata', onMaybeReady);
    videoEl.addEventListener('loadeddata', onMaybeReady);
    videoEl.addEventListener('canplay', onMaybeReady);
    videoEl.addEventListener('playing', onMaybeReady);
    rafId = window.requestAnimationFrame(tick);
  });
}

async function startCameraStreamForVideo(videoEl) {
  if (!navigator.mediaDevices?.getUserMedia) {
    const e = new Error('unsupported');
    e.name = 'UnsupportedError';
    throw e;
  }

  videoEl.autoplay = true;
  videoEl.muted = true;
  videoEl.playsInline = true;
  videoEl.setAttribute('playsinline', '');
  videoEl.setAttribute('muted', '');
  videoEl.setAttribute('autoplay', '');

  const candidates = [
    { video: { facingMode: { ideal: 'user' }, width: { ideal: 640 }, height: { ideal: 480 } }, audio: false },
    { video: { facingMode: { ideal: 'user' } }, audio: false },
    { video: true, audio: false },
  ];

  let lastErr = null;
  for (const constraints of candidates) {
    try {
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      const track = stream.getVideoTracks?.()[0];
      if (!track) {
        stream.getTracks?.().forEach((t) => t.stop());
        throw new Error('no-video-track');
      }

      videoEl.srcObject = stream;
      // 涓嶈璁?play() 鐨勫け璐ラ樆鏂細閮ㄥ垎娴忚鍣?鍐呭祵 WebView 浼氬洜涓衡€滅敤鎴锋墜鍔库€濅涪澶辫€屾嫆缁濄€?      videoEl.play?.().catch(() => {});
      await waitForVideoReady(videoEl, 7000);
      return stream;
    } catch (e) {
      lastErr = e;
      if (e?.name === 'OverconstrainedError' || e?.name === 'ConstraintNotSatisfiedError') continue;
      throw e;
    }
  }

  throw lastErr || new Error('camera-failed');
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
    return ['璇嗗埆鍒扮殑浜轰綋鍏抽敭鐐逛笉瓒筹紝璇峰畬鏁磋繘鍏ョ敾闈€?];
  }

  const shoulder = { x: (lShoulder.x + rShoulder.x) / 2, y: (lShoulder.y + rShoulder.y) / 2 };
  const hip = { x: (lHip.x + rHip.x) / 2, y: (lHip.y + rHip.y) / 2 };
  const knee = { x: (lKnee.x + rKnee.x) / 2, y: (lKnee.y + rKnee.y) / 2 };
  const ankle = { x: (lAnkle.x + rAnkle.x) / 2, y: (lAnkle.y + rAnkle.y) / 2 };

  const hints = [];
  const trunkOffset = Math.abs(shoulder.x - hip.x);
  if (trunkOffset > 0.065) hints.push('韬綋鍓嶅€捐繃澶氾細鑳岄儴涓嶈兘绂诲澶繙锛岃鑲╄儗鍜屼笅鑳屽悓鏃惰创澧欍€?);

  const hipKneeDelta = Math.abs(hip.y - knee.y);
  if (hipKneeDelta > 0.085) hints.push('韫插緱涓嶅浣庯細璇风户缁笅韫茶嚦澶ц吙鎺ヨ繎姘村钩銆?);

  const leftKneeAngle = calcAngle(lHip, lKnee, lAnkle);
  const rightKneeAngle = calcAngle(rHip, rKnee, rAnkle);
  if (leftKneeAngle < 80 || leftKneeAngle > 110 || rightKneeAngle < 80 || rightKneeAngle > 110) hints.push('鑶濊涓嶅悎閫傦細寤鸿缁存寔鍦ㄧ害 90掳 闄勮繎銆?);

  const pelvisTilt = hip.x - knee.x;
  if (Math.abs(pelvisTilt) > 0.055) hints.push('楂嬮儴鎺у埗涓嶈冻锛氬熬楠ㄥ井寰唴鍗凤紝淇濇寔楠ㄧ泦涓珛銆?);

  const leftRightKneeDelta = Math.abs(lKnee.y - rKnee.y);
  const leftRightHipDelta = Math.abs(lHip.y - rHip.y);
  if (leftRightKneeDelta > 0.035 || leftRightHipDelta > 0.035) hints.push('宸﹀彸楂樹綆涓嶄竴鑷达細璇蜂繚鎸佸弻渚ч珛鑶濆悓楂橈紝鍧囧寑鍙楀姏銆?);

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
  // 寮€鍚堣烦璁℃暟闇€瑕佹瘮闈欒共鏇寸伒鏁忥紝杩欓噷鎻愰珮骞虫粦鏇存柊閫熷害锛屽噺灏戔€滃姩浣滃埌浜嗗嵈涓嶈鏁扳€濈殑婊炲悗銆?  const jumpAlpha = 0.52;
  jumpJackSmooth.ankleNorm = smoothMetric(jumpJackSmooth.ankleNorm, ankleNormRaw, jumpAlpha);
  jumpJackSmooth.leftRaise = smoothMetric(jumpJackSmooth.leftRaise, leftRaiseRaw, jumpAlpha);
  jumpJackSmooth.rightRaise = smoothMetric(jumpJackSmooth.rightRaise, rightRaiseRaw, jumpAlpha);
  jumpJackSmooth.armSync = smoothMetric(jumpJackSmooth.armSync, armSyncRaw, jumpAlpha);
  jumpJackSmooth.kneeSync = smoothMetric(jumpJackSmooth.kneeSync, kneeSyncRaw, jumpAlpha);
  jumpJackSmooth.hipSync = smoothMetric(jumpJackSmooth.hipSync, hipSyncRaw, jumpAlpha);
  jumpJackSmooth.torsoTilt = smoothMetric(jumpJackSmooth.torsoTilt, torsoTiltRaw, jumpAlpha);

  const metrics = jumpJackSmooth;
  // 鐣ュ井鏀惧闃堝€硷細淇濇寔鈥滃畬鏁村紑鍚堚€濊姹傦紝鍚屾椂鎻愬崌璁℃暟鐏垫晱搴︺€?  const openCond = metrics.ankleNorm > 1.7 && metrics.leftRaise > 0.22 && metrics.rightRaise > 0.22 && metrics.armSync < 0.34 && metrics.torsoTilt < 0.3;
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
    if (liftStrength <= 0.34) hints.push('鎶ぇ鑵挎洿楂樹竴鐐癸紝鐩爣鎺ヨ繎楂嬮儴楂樺害銆?);
    if (kneeAngle >= 122) hints.push('灞堣啙鍐嶆槑鏄句竴浜涳紝淇濇寔鍗曡吙灞堥珛灞堣啙銆?);
    if (trunkTilt >= 0.26) hints.push('韬共淇濇寔绋冲畾锛岄伩鍏嶈韩浣撲晶鍊俱€?);
    return {
      phaseName: '灞堥珛鎶ぇ鑵匡紙鍗曡吙灞堥珛灞堣啙锛?,
      good,
      hints: hints.length ? hints : ['鍔ㄤ綔姝ｇ‘锛岃淇濇寔褰撳墠鎶吙鑺傚銆?],
    };
  }

  if (phaseIndex === 1) {
    const rearLift = (hipY - Math.min(lAnkle.y, rAnkle.y)) / shoulderWidth;
    const good = rearLift > 0.25 && trunkTilt < 0.3;
    const hints = [];
    if (rearLift <= 0.25) hints.push('鍚庝晶鎶吙骞呭害鍐嶅ぇ涓€鐐广€?);
    if (trunkTilt >= 0.3) hints.push('鏍稿績鏀剁揣锛屼繚鎸佽函骞茬ǔ瀹氥€?);
    return {
      phaseName: '鍚庝晶鎶吙',
      good,
      hints: hints.length ? hints : ['鍔ㄤ綔姝ｇ‘锛岃淇濇寔鍚庝晶鍙戝姏銆?],
    };
  }

  if (phaseIndex === 2) {
    const good = heelToHip < 1.02 && kneeAngle < 96 && trunkTilt < 0.3;
    const hints = [];
    if (heelToHip >= 1.02) hints.push('鑴氬悗璺熷啀璐磋繎鑷€閮ㄤ竴浜涖€?);
    if (kneeAngle >= 96) hints.push('鍚庤宫鏃跺眻鑶濆啀鍏呭垎銆?);
    if (trunkTilt >= 0.3) hints.push('淇濇寔涓婅韩鐩寸珛锛屼笉瑕佸墠鍊俱€?);
    return {
      phaseName: '鍚庤宫鑵匡紙鑴氬悗璺熻创杩戣噣閮級',
      good,
      hints: hints.length ? hints : ['鍔ㄤ綔姝ｇ‘锛岃淇濇寔鍚庤宫鑺傚銆?],
    };
  }

  const kickGood = (leftKneeAngle > 152 || rightKneeAngle > 152) && (leftAnkleFlex < 138 || rightAnkleFlex < 138);
  const hints = [];
  if (!(leftKneeAngle > 152 || rightKneeAngle > 152)) hints.push('浼歌啙鍐嶅厖鍒嗕竴浜涳紝鑵垮敖閲忚涪鐩淬€?);
  if (!(leftAnkleFlex < 138 || rightAnkleFlex < 138)) hints.push('鍕捐剼灏栨洿鏄庢樉涓€浜涳紝淇濇寔韪濊儗灞堛€?);
  if (trunkTilt >= 0.3) hints.push('鍧愪綅韪㈣吙鏃惰函骞蹭繚鎸佺ǔ瀹氥€?);
  return {
    phaseName: '鍧愪綅韪㈣吙锛堜几鑶濆嬀鑴氬皷锛?,
    good: kickGood && trunkTilt < 0.3,
    hints: hints.length ? hints : ['鍔ㄤ綔姝ｇ‘锛岃淇濇寔韪㈣吙骞呭害銆?],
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
  const exerciseMode = item.id === 'v2' ? 'jumpingJack' : (item.id === 'v3' ? 'rehabSequence' : 'wallSquat');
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

  followTitle.textContent = `${followItem.title}锛堣窡缁冩ā寮忥級`;
  loadVideoWithFallback(followVideo, followSource, followItem.id);
  switchTab('followTraining');

  correctionList.innerHTML = '<li>鍔ㄤ綔寤鸿锛氱偣鍑烩€滃紑濮嬫娴嬧€濆悗灏嗗紑鍚憚鍍忓ご骞惰繘琛岄鏋惰瘑鍒€?/li>';
  humanDetectedText.textContent = '浜轰綋璇嗗埆锛氭湭妫€娴嬪埌';
  currentPoseState.textContent = '褰撳墠鍔ㄤ綔鐘舵€侊細鏈紑濮嬫娴?;
  actionHint.textContent = exerciseMode === 'jumpingJack'
    ? '鍔ㄤ綔鎻愮ず锛氬紑鍚堣烦妫€娴嬪皢闅忚棰戞挱鏀剧珛鍗冲紑濮?
    : (exerciseMode === 'rehabSequence' ? '鍔ㄤ綔鎻愮ず锛氬厛妫€娴嬪眻楂嬫姮澶ц吙锛堝崟鑵垮眻楂嬪眻鑶濓級' : '鍔ㄤ綔鎻愮ず锛氱瓑寰呰棰戣繘鍏モ€滈潬澧欓潤韫测€濋樁娈碘€?);
  squatTimerText.textContent = exerciseMode === 'jumpingJack' ? '寮€鍚堣烦璁℃暟锛? 娆? : (exerciseMode === 'rehabSequence' ? '闃舵瀹屾垚锛? / 4' : '闈犲闈欒共璁℃椂锛?0:00');
  poseEngineStatus.textContent = '璇嗗埆鐘舵€侊細寰呭惎鍔ㄦ憚鍍忓ご';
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
    squatTimerText.textContent = exerciseMode === 'jumpingJack' ? '寮€鍚堣烦璁℃暟锛? 娆? : (exerciseMode === 'rehabSequence' ? '闃舵瀹屾垚锛? / 4' : '闈犲闈欒共璁℃椂锛?0:00');
    correctionList.innerHTML = exerciseMode === 'rehabSequence'
      ? '<li>闃舵宸查噸缃紝璇蜂粠灞堥珛鎶ぇ鑵垮姩浣滃紑濮嬨€?/li>'
      : '<li>璁℃暟宸查噸缃紝璇峰厛鍥炲埌鍚堟嫝鐘舵€佸啀寮€濮嬪姩浣溿€?/li>';
  };
  startDetectBtn.onclick = async () => {
    if (detectionRunning) return;
    poseEngineStatus.textContent = '璇嗗埆鐘舵€侊細姝ｅ湪寮€鍚憚鍍忓ご涓?Pose Landmarker...';
    try {
      stopCameraStream();
      poseEngineStatus.textContent = '璇嗗埆鐘舵€侊細姝ｅ湪寮€鍚憚鍍忓ご...';
      cameraStream = await startCameraStreamForVideo(postureCamera);
      poseEngineStatus.textContent = '璇嗗埆鐘舵€侊細鎽勫儚澶村凡寮€鍚紝姝ｅ湪鍔犺浇濮挎€佸紩鎿?..';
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
        ? '璇嗗埆鐘舵€侊細Pose Landmarker 杩愯涓?
        : '璇嗗埆鐘舵€侊細宸插垏鎹㈠埌 MediaPipe Pose 鍏煎妯″紡';
      currentPoseState.textContent = exerciseMode === 'jumpingJack'
        ? '褰撳墠鍔ㄤ綔鐘舵€侊細妫€娴嬩腑锛堝紑鍚堣烦锛?
        : (exerciseMode === 'rehabSequence' ? '褰撳墠鍔ㄤ綔鐘舵€侊細妫€娴嬩腑锛堝垎闃舵搴峰璁粌锛? : '褰撳墠鍔ㄤ綔鐘舵€侊細妫€娴嬩腑锛堢瓑寰呮爣鍑嗛潬澧欎笅韫诧級');
    } catch (err) {
      stopCameraStream();
      const reason = err?.message === 'camera-no-frames'
        ? '宸叉巿鏉冧絾娌℃湁杈撳嚭鐢婚潰锛堝父瑙佷簬璁惧鍗犵敤/娴忚鍣ㄧ瓥鐣?鍐呭祵 WebView锛?
        : (err?.message === 'unsupported' ? '褰撳墠娴忚鍣ㄤ笉鏀寔鎽勫儚澶? : describeCameraError(err));
      const errName = err?.name ? `锛?{err.name}锛塦 : '';
      poseEngineStatus.textContent = `璇嗗埆鐘舵€侊細鍚姩澶辫触锛?{reason}${errName}`;
      correctionList.innerHTML = '<li>鏃犳硶鍚姩鍔ㄤ綔妫€娴嬶細璇风‘璁ゅ凡鍏佽鎽勫儚澶存潈闄愶紝骞堕€氳繃 https 鎴?localhost 鎵撳紑椤甸潰锛涜嫢浠嶉粦灞忚鍏抽棴鍗犵敤鎽勫儚澶寸殑杞欢锛堝井淇?QQ/Zoom/OBS 绛夛級鍚庨噸璇曘€?/li>';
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
        humanDetectedText.textContent = '浜轰綋璇嗗埆锛氬凡妫€娴嬪埌';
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
          actionHint.textContent = '鍔ㄤ綔鎻愮ず锛氬紑鍚堣烦锛堝悎鎷?鈫?寮犲紑 鈫?鍚堟嫝 涓?1 娆★級';
          if (!ana) {
            hints = ['璇峰畬鏁磋繘鍏ョ敾闈互杩涜寮€鍚堣烦妫€娴嬨€?];
          } else {
            const { metrics, openCond, closeCond, synced } = ana;
            jumpStateFrameAge += 1;
            jumpOpenStableFrames = openCond ? jumpOpenStableFrames + 1 : 0;
            jumpCloseStableFrames = closeCond ? jumpCloseStableFrames + 1 : 0;

            if (jumpJackState === 'ready') {
              currentPoseState.textContent = '褰撳墠鍔ㄤ綔鐘舵€侊細鍑嗗闃舵锛堝厛鍥炲埌鍚堟嫝锛?;
              if (jumpCloseStableFrames >= 3) {
                jumpJackState = 'closed_ready';
                jumpStateFrameAge = 0;
              } else {
                hints.push('鍏堝洖鍒板悎鎷㈠Э鍔匡細鍙岃剼骞舵嫝銆佸弻鎵嬭嚜鐒朵笅鍨傘€?);
              }
            } else if (jumpJackState === 'closed_ready') {
              currentPoseState.textContent = '褰撳墠鍔ㄤ綔鐘舵€侊細鍚堟嫝濮挎€?;
              if (jumpOpenStableFrames >= 2) {
                jumpJackState = 'opened';
                jumpStateFrameAge = 0;
              }
            } else if (jumpJackState === 'opened') {
              currentPoseState.textContent = '褰撳墠鍔ㄤ綔鐘舵€侊細寮犲紑濮挎€?;
              if (jumpCloseStableFrames >= 2) {
                jumpJackCount += 1;
                jumpJackState = 'closed_ready';
                jumpStateFrameAge = 0;
                hints.push('鍔ㄤ綔姝ｇ‘锛岃淇濇寔銆?);
              } else if (jumpStateFrameAge > 120) {
                hints.push('鍔ㄤ綔鍋氬畬鏁达細璇蜂粠寮犲紑鍥炲埌鍚堟嫝鍐嶈鏁般€?);
              }
            }

            if (metrics.leftRaise < 0.22 || metrics.rightRaise < 0.22) hints.push('鎵嬭噦鎶珮涓€鐐广€?);
            if (metrics.ankleNorm < 1.7 && jumpJackState !== 'ready') hints.push('鍙岃剼鍐嶆墦寮€涓€鐐广€?);
            if (!synced) hints.push('娉ㄦ剰宸﹀彸鍚屾銆?);
            if (metrics.torsoTilt > 0.3) hints.push('淇濇寔韬綋绋冲畾銆?);
            if (!hints.length && jumpJackState !== 'ready') hints.push('鍔ㄤ綔姝ｇ‘锛岃淇濇寔銆?);

            squatTimerText.textContent = `寮€鍚堣烦璁℃暟锛?{jumpJackCount} 娆;
          }
        } else if (exerciseMode === 'rehabSequence') {
          let timelinePhase = 0;
          if (t >= 29) timelinePhase = 3;
          else if (t >= 19) timelinePhase = 2;
          else if (t >= 11) timelinePhase = 1;

          rehabPhaseIndex = Math.max(rehabPhaseIndex, timelinePhase);
          const phaseAnalysis = analyzeRehabSequence(lm, rehabPhaseIndex);
          const phaseNames = [
            '灞堥珛鎶ぇ鑵匡紙鍗曡吙灞堥珛灞堣啙锛?,
            '鍚庝晶鎶吙',
            '鍚庤宫鑵匡紙鑴氬悗璺熻创杩戣噣閮級',
            '鍧愪綅韪㈣吙锛堜几鑶濆嬀鑴氬皷锛?,
          ];
          actionHint.textContent = `鍔ㄤ綔鎻愮ず锛氬綋鍓嶉樁娈?- ${phaseNames[rehabPhaseIndex]}`;

          if (!phaseAnalysis) {
            hints = ['璇峰畬鏁磋繘鍏ョ敾闈互杩涜鍔ㄤ綔璇嗗埆銆?];
          } else {
            currentPoseState.textContent = `褰撳墠鍔ㄤ綔鐘舵€侊細${phaseAnalysis.phaseName}`;
            if (phaseAnalysis.good) {
              rehabPhaseStableFrames += 1;
              hints = ['鍔ㄤ綔姝ｇ‘锛岃淇濇寔銆?];
              if (rehabPhaseStableFrames >= 10 && rehabPhaseIndex < 3) {
                rehabPhaseIndex += 1;
                rehabPhaseStableFrames = 0;
                hints = [`寰堝ソ锛佽繘鍏ヤ笅涓€闃舵锛?{phaseNames[rehabPhaseIndex]}`];
              }
            } else {
              rehabPhaseStableFrames = 0;
              hints = phaseAnalysis.hints;
            }
          }
          squatTimerText.textContent = `闃舵瀹屾垚锛?{Math.min(4, rehabPhaseIndex + (rehabPhaseStableFrames >= 10 ? 1 : 0))} / 4`;
        } else if (t >= 20) {
          actionHint.textContent = '鍔ㄤ綔鎻愮ず锛氶潬澧欓潤韫诧紙鑳岃创澧欍€佽啙绾?0掳銆佸ぇ鑵挎帴杩戞按骞筹級';
          const analysis = detectWallSquatCorrections(lm);
          if (analysis.standard) {
            hints = ['鍔ㄤ綔姝ｇ‘锛岃淇濇寔銆?];
            currentPoseState.textContent = '褰撳墠鍔ㄤ綔鐘舵€侊細鏍囧噯闈犲闈欒共';
            if (!squatStartAt) squatStartAt = Date.now();
            const ms = accumulatedHoldMs + (Date.now() - squatStartAt);
            squatTimerText.textContent = `闈犲闈欒共璁℃椂锛?{formatClock(ms)}`;
          } else {
            hints = analysis.hints;
            currentPoseState.textContent = '褰撳墠鍔ㄤ綔鐘舵€侊細濮垮娍寰呰皟鏁?;
            if (squatStartAt) {
              accumulatedHoldMs += Date.now() - squatStartAt;
              squatStartAt = null;
            }
            squatTimerText.textContent = `闈犲闈欒共璁℃椂锛?{formatClock(accumulatedHoldMs)}`;
          }
        } else {
          actionHint.textContent = '鍔ㄤ綔鎻愮ず锛氬噯澶囬樁娈碉紝20 绉掑悗寮€濮嬮潬澧欓潤韫叉娴?;
          currentPoseState.textContent = '褰撳墠鍔ㄤ綔鐘舵€侊細鍑嗗涓?;
          hints = ['璇峰厛鑳岄潬澧欑珯濂斤紝鍙岃剼涓庤偐鍚屽锛屽噯澶囦笅韫层€?];
          if (squatStartAt) {
            accumulatedHoldMs += Date.now() - squatStartAt;
            squatStartAt = null;
          }
          squatTimerText.textContent = `闈犲闈欒共璁℃椂锛?{formatClock(accumulatedHoldMs)}`;
        }
      } else {
        humanDetectedText.textContent = '浜轰綋璇嗗埆锛氭湭妫€娴嬪埌';
        hints = ['鏈娴嬪埌瀹屾暣浜轰綋鍏抽敭鐐癸紝璇峰畬鏁磋繘鍏ラ暅澶村苟淇濇寔鍏夌嚎鍏呰冻銆?];
      }

      correctionList.innerHTML = hints.map((h) => `<li>${h}</li>`).join('');
      detectRafId = window.requestAnimationFrame(() => { drawLoop(); });
    };

    detectRafId = window.requestAnimationFrame(() => { drawLoop(); });
  };
}

async function askAndOpenFollowTraining() {
  const join = window.confirm('鏄惁寮€鍚憚鍍忓ご杩涜瑙嗛璺熺粌?\n寮€鍚悗浼氳繘鍏ヨ窡缁冮〉闈細宸︿晶鎾斁鏁欏瑙嗛锛屽彸渚ч€氳繃鍔ㄤ綔鎹曟崏瀹炴椂鎻愮ず浣犺皟鏁村Э鍔?);
  if (!join) return false;
  await openFollowTrainingPage();
  return true;
}

function renderPosts() {
  const list = document.getElementById('postList');
  const posts = userBucket().posts;
  if (!posts.length) {
    list.innerHTML = '<p>杩樻病鏈夊笘瀛愶紝鏉ュ彂甯冪涓€鏉￠紦鍔卞惂锛?/p>';
    return;
  }
  list.innerHTML = posts
    .map((p, i) => `<div class="post-item"><h4>${p.author}</h4><div>${p.content}</div><div class="post-meta"><span>馃憤 ${p.likes}</span><span>馃挰 ${p.comments.length}</span></div><div class="post-actions"><button onclick="likePost(${i})">鐐硅禐</button><button onclick="favPost(${i})">鏀惰棌</button></div><div>${p.comments.map((c) => `<p>鈥?${c}</p>`).join('')}</div><div class="comment-row"><input id="comment-${i}" placeholder="鍐欎笅璇勮..."/><button class="pill-btn" onclick="addComment(${i})">璇勮</button></div></div>`)
    .join('');
}

function getFollowingIds(uid) {
  return state.followGraph[uid] || [];
}

function followersCount(uid) {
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

  if (!me) {
    avatar.src = 'https://i.pravatar.cc/120?u=guest';
    name.textContent = '璁垮鐢ㄦ埛';
    idText.textContent = 'ID: --';
    if (bioInput) bioInput.value = '鐧诲綍鍚庡彲鏌ョ湅瀹屾暣涓汉涓績鍔熻兘銆?;
    followingCount.textContent = '0';
    followers.textContent = '0';
    favList.innerHTML = '<p>璇风櫥褰曞悗鏌ョ湅鏀惰棌鍐呭</p>';
    historyList.innerHTML = '<p>璇风櫥褰曞悗鏌ョ湅鍘嗗彶璁板綍</p>';
    publishedList.innerHTML = '<p>璇风櫥褰曞悗鏌ョ湅鎴戠殑鍙戝竷</p>';
    dmTarget.innerHTML = '<option value="">璇峰厛鐧诲綍</option>';
    document.getElementById('dmThread').innerHTML = '<p>鏆傛棤绉佷俊</p>';
    syncProfileAuthVisibility();
    return;
  }

  const profile = state.profiles[me.id] || { bio: '', avatar: '' };
  avatar.src = profile.avatar || `https://i.pravatar.cc/120?u=${me.id}`;
  name.textContent = me.username;
  idText.textContent = `ID: ${me.id}`;
  if (bioInput) bioInput.value = profile.bio || '杩欎釜浜哄緢绁炵锛屼粈涔堥兘娌℃湁鐣欎笅銆?;

  const following = getFollowingIds(me.id);
  followingCount.textContent = String(following.length);
  followers.textContent = String(followersCount(me.id));

  const box = userBucket();
  favList.innerHTML = box.favorites.length
    ? box.favorites.map((f) => `<p>${f.time} 路 [${f.category}] ${f.item}</p>`).join('')
    : '<p>鏆傛棤鏀惰棌鍐呭</p>';

  historyList.innerHTML = box.history.length
    ? box.history.map((h) => `<p>${h}</p>`).join('')
    : '<p>鏆傛棤鍘嗗彶璁板綍</p>';

  const myPosts = box.posts.filter((p) => p.author === me.username).map((p) => `绀惧尯甯栧瓙锛?{p.content}`);
  const myVideos = box.history.filter((h) => h.includes('瑙傜湅闄勮繎瑙嗛')).map((h) => `瑙嗛璁板綍锛?{h}`);
  const published = [...myPosts, ...myVideos];
  publishedList.innerHTML = published.length
    ? published.map((x) => `<div class="published-item">${x}</div>`).join('')
    : '<p>鏆傛湭鍙戝竷鍐呭</p>';

  const options = following
    .map((fid) => state.users.find((u) => u.id === fid))
    .filter(Boolean)
    .map((u) => `<option value="${u.id}">${u.username}锛?{u.id}锛?/option>`)
    .join('');
  dmTarget.innerHTML = options || '<option value="">鏆傛棤宸插叧娉ㄧ敤鎴?/option>';
  renderDmThread();
  syncProfileAuthVisibility();
}

function renderFriendResults(keyword = '') {
  const list = document.getElementById('friendResultList');
  const me = currentUser();
  if (!me) {
    list.innerHTML = '<p>璇峰厛鐧诲綍鍚庢坊鍔犲ソ鍙嬨€?/p>';
    return;
  }
  const kw = keyword.trim().toLowerCase();
  const candidates = state.users.filter((u) => u.id !== me.id && (!kw || u.id.toLowerCase().includes(kw) || u.username.toLowerCase().includes(kw)));
  if (!candidates.length) {
    list.innerHTML = '<p>鏈壘鍒板尮閰嶇敤鎴枫€?/p>';
    return;
  }
  const following = new Set(getFollowingIds(me.id));
  list.innerHTML = candidates.map((u) => {
    const p = state.profiles[u.id] || {};
    const isFollow = following.has(u.id);
    return `<div class="friend-row"><img src="${p.avatar || `https://i.pravatar.cc/120?u=${u.id}`}" alt="avatar"/><div><strong>${u.username}</strong><p class="muted">ID: ${u.id}</p><p>${p.bio || '鏆傛棤绠€浠?}</p></div><div class="friend-actions"><button class="pill-btn follow-btn" data-uid="${u.id}">${isFollow ? '宸插叧娉? : '鍏虫敞'}</button><button class="pill-btn ghost dm-open-btn" data-uid="${u.id}">绉佷俊</button></div></div>`;
  }).join('');
}

function toggleFollow(targetId) {
  const me = currentUser();
  if (!me) return;
  const following = new Set(getFollowingIds(me.id));
  if (following.has(targetId)) following.delete(targetId);
  else following.add(targetId);
  state.followGraph[me.id] = [...following];
  save('rehabFollowGraph', state.followGraph);
  renderProfileData();
  renderFriendResults(document.getElementById('friendKeyword').value);
}

function openDmWith(uid) {
  const me = currentUser();
  if (!me) return;
  const following = new Set(getFollowingIds(me.id));
  if (!following.has(uid)) {
    toggleFollow(uid);
  }
  renderProfileData();
  document.getElementById('dmTarget').value = uid;
  renderDmThread();
}

function renderDmThread() {
  const me = currentUser();
  const target = document.getElementById('dmTarget').value;
  const box = document.getElementById('dmThread');
  if (!me || !target) {
    box.innerHTML = '<p>閫夋嫨涓€涓凡鍏虫敞鐢ㄦ埛寮€濮嬬淇°€?/p>';
    return;
  }
  const key = pairKey(me.id, target);
  const msgs = state.dmThreads[key] || [];
  box.innerHTML = msgs.length
    ? msgs.map((m) => `<div class="dm-item ${m.from === me.id ? 'me' : ''}"><p>${m.from === me.id ? '鎴? : m.fromName}锛?{m.text}</p><small>${m.time}</small></div>`).join('')
    : '<p>杩樻病鏈夌淇℃秷鎭紝鍙戜竴鏉￠棶鍊欏惂銆?/p>';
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
    list.innerHTML = '<p>褰撳墠鍦板尯鏆傛棤鍙绾︾悊鐤楀笀銆?/p>';
    return;
  }
  list.innerHTML = data.map((t) => `<div class="therapist-item"><img src="https://i.pravatar.cc/90?u=${t.name}" alt="avatar"/><div><h4>${t.name}</h4><p>${t.title}</p><p>${province}路${city}锝?{t.mode}</p></div><div><p class="price">${t.price}</p><button class="pill-btn">棰勭害瀵规帴</button></div></div>`).join('');
}

function renderShop(category = '鍏ㄩ儴') {
  const wrap = document.getElementById('shopWaterfall');
  const chips = document.getElementById('shopCategory');
  if (!wrap || !chips) return;
  const categories = ['鍏ㄩ儴', ...new Set(shopItems.map((i) => i.category))];
  chips.innerHTML = categories.map((c) => `<button class="shop-chip ${c === category ? 'active' : ''}" data-category="${c}">${c}</button>`).join('');
  const list = category === '鍏ㄩ儴' ? shopItems : shopItems.filter((i) => i.category === category);
  wrap.innerHTML = list.map((i) => `<article class="shop-card"><img src="${i.img}" alt="${i.name}"/><div class="meta"><h4>${i.name}</h4><p>${i.category}</p><p class="price">${i.price}</p></div></article>`).join('');
}

function renderCareText() {
  const hour = new Date().getHours();
  let text = '鎰夸綘浠婂ぉ涔熻娓╂煍浠ュ緟銆?;
  if (hour < 10) text = '鏃╁畨锛屽厛鍠濇俯姘村啀璁粌锛屼粖澶╀篃璇锋參鎱㈠彉寮恒€?;
  else if (hour < 18) text = '鍗堥棿鎻愰啋锛氳缁冨悗琛ュ厖铔嬬櫧璐紝璁板緱閫傚害鎷変几銆?;
  else text = '鏅氫笂濂斤紝寤鸿鍋?0鍒嗛挓鑸掔紦璁粌甯姪鐫＄湢銆?;
  if (careText) careText.textContent = text;
  document.getElementById('greetingText').textContent = text;
}

window.likePost = (i) => {
  const posts = userBucket().posts;
  if (!posts[i]) return;
  posts[i].likes += 1;
  saveUserBucket();
  renderPosts();
};
window.favPost = (i) => { const posts = userBucket().posts; if (!posts[i]) return; addFavorite(posts[i].content, '绀惧尯璇濋'); };
window.addComment = (i) => {
  const input = document.getElementById(`comment-${i}`);
  if (!input.value.trim()) return;
  const posts = userBucket().posts;
  if (!posts[i]) return;
  posts[i].comments.push(input.value.trim());
  saveUserBucket();
  renderPosts();
};

tabs.forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

document.getElementById('searchBtn').addEventListener('click', () => {
  const keyword = document.getElementById('search').value.trim();
  addHistory(`鎼滅储锛?{keyword || '锛堢┖锛?}`);
});

checkinBtn.addEventListener('click', () => {
  const minutes = Number(checkinMinutes.value.trim());
  const type = checkinType.value.trim();
  if (!minutes || !type) {
    checkinMsg.textContent = '璇峰～鍐欒缁冩椂闀垮拰璁粌绫诲瀷鍚庡啀鎵撳崱銆?;
    return;
  }
  const d = new Date();
  const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const box = userBucket();
  box.checkins = box.checkins.filter((c) => c.date !== date);
  box.checkins.push({ date, minutes, type, user: currentUser()?.username || '璁垮' });
  const factor = Number(fatigueLevel?.value || 1);
  const exerciseScore = Math.min(40, minutes * factor);
  const metrics = todayMetrics();
  metrics.exercise = exerciseScore;
  saveUserBucket();
  checkinMsg.textContent = `鎵撳崱鎴愬姛锛?{type}锛?{minutes} 鍒嗛挓锛岃繍鍔ㄥ垎 ${exerciseScore.toFixed(1)}銆俙;
  renderCalendar();
  renderHealthScore();
});



document.getElementById('videoCardGrid')?.addEventListener('click', (e) => {
  const card = e.target.closest('.video-tile');
  if (!card) return;
  openVideoDetail(card.dataset.videoId);
});

document.getElementById('videoFavBtn')?.addEventListener('click', () => {
  const target = videoItems.find((x) => x.id === activeVideoId);
  if (!target) return;
  addFavorite(target.title, '瑙嗛涓撳尯');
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
  document.getElementById('actionHint').textContent = '鍔ㄤ綔鎻愮ず锛氭湰娆¤窡缁冪粨鏉燂紝寤鸿鏀炬澗鑲″洓澶磋倢涓庤噣閮ㄣ€?;
});

document.getElementById('videoCommentBtn')?.addEventListener('click', () => {
  const input = document.getElementById('videoCommentInput');
  if (!input) return;
  const content = input.value.trim();
  if (!content) return;
  const store = videoCommentsStore();
  store[activeVideoId] = store[activeVideoId] || [];
  store[activeVideoId].unshift(`${new Date().toLocaleTimeString('zh-CN')} 路 ${content}`);
  store[activeVideoId] = store[activeVideoId].slice(0, 30);
  saveVideoComments(store);
  input.value = '';
  renderVideoComments();
});

document.getElementById('generatePlanBtn')?.addEventListener('click', () => {
  aiPlan.innerHTML = '<p>宸茬敓鎴愯鍒掞細姣忓懆5娆¤交涓害璁粌 + 2娆℃仮澶嶆媺浼革紱閲嶇偣鍏虫敞鏍稿績绋冲畾銆佸叧鑺傛椿鍔ㄥ害涓庡懠鍚歌€愬姏銆?/p>';
});

document.getElementById('aiAsk')?.addEventListener('click', () => {
  const q = document.getElementById('aiInput').value.trim();
  document.getElementById('aiResponse').textContent = q
    ? `閽堝鈥?{q}鈥濓紝寤鸿浠嶳PE 3-4璧锋锛屾瘡娆?0-30鍒嗛挓锛岃褰曞績鐜?鐤肩棝/鐫＄湢锛?澶╁悗澶嶇洏寰皟銆俙
    : '璇峰憡璇夋垜浣犵殑闅滅鎯呭喌銆佽缁冪洰鏍囧拰鍙敤鏃舵锛屾垜浼氱粰浣犱釜鎬у寲寤鸿銆?;
});

document.getElementById('postBtn').addEventListener('click', () => {
  const input = document.getElementById('postInput');
  const content = input.value.trim();
  if (!content) return;
  const box = userBucket();
  box.posts.unshift({ author: currentUser()?.username || '鍖垮悕鏈嬪弸', content, likes: 0, comments: [] });
  input.value = '';
  saveUserBucket();
  renderPosts();
  renderProfileData();
  renderCalendar();
});

const registerBtn = document.getElementById('registerBtn');
if (registerBtn) registerBtn.addEventListener('click', () => {
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();
  const msg = document.getElementById('authMessage') || { textContent: '' };
  if (!username || !password) return (msg.textContent = '璇疯緭鍏ユ墜鏈哄彿/鐢ㄦ埛鍚嶅拰瀵嗙爜');
  if (state.users.find((u) => u.username === username)) return (msg.textContent = '鐢ㄦ埛宸插瓨鍦?);
  const id = `U${Math.floor(1000 + Math.random() * 9000)}`;
  state.users.push({ id, username, password });
  state.profiles[id] = { bio: '杩欎釜浜哄緢绁炵锛屼粈涔堥兘娌℃湁鐣欎笅銆?, avatar: `https://i.pravatar.cc/120?u=${id}` };
  save('rehabUsers', state.users);
  save('rehabProfiles', state.profiles);
  msg.textContent = `娉ㄥ唽鎴愬姛锛屼綘鐨勭敤鎴稩D鏄?${id}`;
});

const loginBtn = document.getElementById('loginBtn');
if (loginBtn) loginBtn.addEventListener('click', () => {
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();
  const msg = document.getElementById('authMessage') || { textContent: '' };
  const user = state.users.find((u) => u.username === username && u.password === password);
  if (!user) return (msg.textContent = '鐧诲綍澶辫触锛岃妫€鏌ヨ处鍙锋垨瀵嗙爜');
  state.user = { id: user.id, username: user.username };
  save('rehabUser', state.user);
  msg.textContent = `鐧诲綍鎴愬姛锛屾杩?${username}`;
  syncUserUI();
  renderProfileData();
  renderPosts();
  renderCalendar();
  renderHealthScore();
  switchTab('profile');
});

const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) logoutBtn.addEventListener('click', () => {
  state.user = null;
  localStorage.removeItem('rehabUser');
  const msg = document.getElementById('authMessage');
  if (msg) msg.textContent = '宸查€€鍑虹櫥褰?;
  syncUserUI();
  renderProfileData();
  renderPosts();
  renderCalendar();
  renderHealthScore();
});


const logoutBtn2 = document.getElementById('logoutBtn2');
if (logoutBtn2) logoutBtn2.addEventListener('click', () => {
  state.user = null;
  localStorage.removeItem('rehabUser');
  const msg = document.getElementById('authMessage');
  if (msg) msg.textContent = '宸查€€鍑虹櫥褰?;
  syncUserUI();
  renderProfileData();
  renderPosts();
  renderCalendar();
  renderHealthScore();
});

document.body.addEventListener('click', (e) => {
  if (e.target.classList.contains('collect-btn')) addFavorite(e.target.dataset.item, e.target.dataset.category);
  if (e.target.classList.contains('read-btn')) {
    const readId = e.target.dataset.readId;
    e.target.textContent = '闃呰璁℃椂涓?..';
    e.target.disabled = true;
    setTimeout(() => {
      const metrics = todayMetrics();
      if (!metrics.articleReads.includes(readId)) {
        metrics.articleReads.push(readId);
        saveUserBucket();
      }
      e.target.textContent = '宸茶鍒?;
      renderHealthScore();
    }, 60000);
  }
  if (e.target.classList.contains('follow-btn')) toggleFollow(e.target.dataset.uid);
  if (e.target.classList.contains('dm-open-btn')) openDmWith(e.target.dataset.uid);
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
if (saveAvatarBtn) saveAvatarBtn.addEventListener('click', () => {
  const me = currentUser();
  if (!me) return;
  const url = document.getElementById('avatarUrlInput').value.trim();
  if (!url) return;
  state.profiles[me.id] = { ...(state.profiles[me.id] || {}), avatar: url };
  save('rehabProfiles', state.profiles);
  renderProfileData();
});

const dmTargetEl = document.getElementById('dmTarget');
if (dmTargetEl) dmTargetEl.addEventListener('change', renderDmThread);

const saveBioBtn = document.getElementById('saveBioBtn');
if (saveBioBtn) saveBioBtn.addEventListener('click', () => {
  const me = currentUser();
  if (!me) return;
  const bio = document.getElementById('profileBioInput').value.trim();
  state.profiles[me.id] = { ...(state.profiles[me.id] || {}), bio: bio || '杩欎釜浜哄緢绁炵锛屼粈涔堥兘娌℃湁鐣欎笅銆? };
  save('rehabProfiles', state.profiles);
  renderProfileData();
});

const dmSendBtn = document.getElementById('dmSendBtn');
if (dmSendBtn) dmSendBtn.addEventListener('click', () => {
  const me = currentUser();
  const targetId = document.getElementById('dmTarget').value;
  const text = document.getElementById('dmInput').value.trim();
  if (!me || !targetId || !text) return;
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

const video = document.getElementById('rehabVideo');
let watchedSeconds = 0;
let currentVideoScored = false;
setInterval(() => {
  if (!video.paused && !video.ended) {
    watchedSeconds += 1;
    if (!currentVideoScored && watchedSeconds >= 60) {
      const metrics = todayMetrics();
      const videoKey = video.currentSrc || '涓昏棰?;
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
  islandLoadingText.textContent = '姝ｅ湪鍔犺浇鎮ㄧ殑涓撳睘鍋ュ悍宀涘笨 0%';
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
    islandLoadingText.textContent = '鍔犺浇澶辫触锛?D寮曟搸鏈姞杞斤紝璇峰埛鏂板悗閲嶈瘯';
    return;
  }
  const islandApi = window.Island3D;
  if (!islandApi?.start) {
    islandLoadingText.textContent = '鍔犺浇澶辫触锛?D寮曟搸鏈氨缁?;
    return;
  }
  const ok = await islandApi.start({
    containerId: 'island3DViewport',
    worldModelPath: 'https://raw.githubusercontent.com/yyyyyyyyyuh/new/main/3dground.glb',
    characterModelPath: 'https://raw.githubusercontent.com/yyyyyyyyyuh/new/main/new_girl.glb',
    onProgress: (progress) => {
      const val = Math.max(0, Math.min(100, Math.round(progress)));
      islandLoadingText.textContent = `姝ｅ湪鍔犺浇鎮ㄧ殑涓撳睘鍋ュ悍宀涘笨 ${val}%`;
    },
  });
  if (!ok) {
    islandLoadingText.textContent = '鍔犺浇澶辫触锛氳纭 3dground.glb / new_girl.glb 宸蹭笂浼犲埌鍙叕缃戣闂湴鍧€';
    return;
  }
  islandLoadingScreen.classList.add('hidden');
  islandSceneScreen.classList.remove('hidden');
  islandWelcomeDialog?.classList.remove('hidden');
}

// 鎸夐渶姹傦細鍙充笅瑙掑皬濂冲鐐瑰嚮鍚庝笉瑙﹀彂浠讳綍璺宠浆/鍔犺浇閫昏緫銆?
function init() {
  ensureUserModel();
  todayDate.textContent = new Date().toLocaleDateString('zh-CN');
  renderPlans();
  renderCalendar();
  renderCareText();
  renderList('knowledgeList', knowledgeData, '鍋ュ悍鐭ヨ瘑');
  renderSportsSection();
  renderVideoCards();
  closeVideoDetail();
  initTherapyFilters();
  renderTherapistsByRegion();
  renderShop('鍏ㄩ儴');
  document.getElementById('searchTherapistBtn')?.addEventListener('click', renderTherapistsByRegion);
  document.getElementById('citySelect')?.addEventListener('change', renderTherapistsByRegion);
  document.getElementById('shopCategory')?.addEventListener('click', (e) => {
    if (!e.target.classList.contains('shop-chip')) return;
    renderShop(e.target.dataset.category);
  });
  renderPosts();
  syncUserUI();
  renderHealthScore();
  renderFriendResults();
  renderProfileData();
  syncProfileAuthVisibility();
}

init();
