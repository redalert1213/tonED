'use strict';
// ═══════════════════════════════════════════════
//  tonED — Skeleton v1
//  Structure: globals → storage → clients →
//             screen flow → app bootstrap
// ═══════════════════════════════════════════════

// ── CANVAS BG ────────────────────────────────
(function initBg() {
  const c = document.getElementById('bg');
  if (!c) return;
  const ctx = c.getContext('2d');
  let W, H, blobs = [];
  const mkBlob = () => ({
    x: Math.random() * W, y: Math.random() * H,
    r: 120 + Math.random() * 160,
    vx: (Math.random() - .5) * .22,
    vy: (Math.random() - .5) * .22,
    a: 0.03 + Math.random() * 0.04
  });
  const resize = () => { W = c.width = innerWidth; H = c.height = innerHeight; };
  const build  = () => { blobs = Array.from({length:5}, mkBlob); };
  const draw   = () => {
    ctx.clearRect(0,0,W,H);
    blobs.forEach(b => {
      b.x += b.vx; b.y += b.vy;
      if (b.x < -b.r || b.x > W+b.r) b.vx *= -1;
      if (b.y < -b.r || b.y > H+b.r) b.vy *= -1;
      const g = ctx.createRadialGradient(b.x,b.y,0,b.x,b.y,b.r);
      g.addColorStop(0, `rgba(200,244,0,${b.a})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.beginPath(); ctx.arc(b.x,b.y,b.r,0,Math.PI*2);
      ctx.fillStyle = g; ctx.fill();
    });
    requestAnimationFrame(draw);
  };
  addEventListener('resize', () => { resize(); build(); });
  resize(); build(); draw();
})();

// ── STORAGE ──────────────────────────────────
const S = {
  get(k, fb = null) {
    try { const v = localStorage.getItem(k); return v !== null ? JSON.parse(v) : fb; }
    catch { return fb; }
  },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  del(k)    { try { localStorage.removeItem(k); } catch {} }
};

const KEYS = {
  water:    (id, d) => `water_${id}_${d}`,
  intake:   (id, d) => `intake_${id}_${d}`,
  supp:     (id, s, d) => `supp_${id}_${s}_${d}`,
  meal:     (id, d) => `meal_${id}_${d}`,
  timein:   (id, d) => `timein_${id}_${d}`,
  timeout:  (id, d) => `timeout_${id}_${d}`,
  done:     (id, dy, d) => `done_${id}_${dy}_${d}`,
  restcheck:(id, d) => `restcheck_${id}_${d}`,
  mood:     (id, d) => `mood_${id}_${d}`,
  streak:   id      => `streak_${id}`,
  wt:       (id, d) => `wt_${id}_${d}`,
  meas:     (id, k) => `meas_${id}_${k}`,
  pr:       (id, k) => `pr_${id}_${k}`,
  photos:   id      => `photos_${id}`,
  attend:   id      => `attend_${id}`,
  goal:     id      => `goal_${id}`,
  ann:      ()      => `announcement`,
  avifoto:  id      => `avifoto_${id}`,
  pin:      id      => `pin_${id}`,
  onboard:  id      => `onboard_${id}`,
};

const fmtD = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const today = () => fmtD(new Date());

// ── CLIENTS ──────────────────────────────────
const COACH_PIN = '0000';
const CLIENTS = {
  jemimah: { id:'jemimah', name:'Jemimah Keziah Isipin', short:'Jemimah', gender:'female', pin:'1111', h:157.48, w:50,  age:22 },
  anjelina: { id:'anjelina', name:'Anjelina Gozo',         short:'Anjelina', gender:'female', pin:'2222', h:152,    w:64,  age:23 },
  bryan:    { id:'bryan',    name:'Bryan Dave Semania',    short:'Bryan',    gender:'male',   pin:'3333', h:167.64, w:75,  age:24 },
  imie:     { id:'imie',     name:'Imie Catalan Batuyong', short:'Imie',     gender:'female', pin:'4444', h:175,    w:101, age:25 },
};
const CLIENT_IDS = Object.keys(CLIENTS);
const DEAD_HANG_CLIENTS = ['bryan','anjelina','imie'];

function calcMacros(h, w, gender, goal = 'cut', age = 24) {
  const bmr  = gender === 'male'
    ? 10*w + 6.25*h - 5*age + 5
    : 10*w + 6.25*h - 5*age - 161;
  const tdee  = Math.round(bmr * 1.55);
  const cal   = goal === 'cut'  ? Math.round(tdee * .80)
              : goal === 'bulk' ? Math.round(tdee * 1.10)
              : tdee;
  const protein = goal === 'bulk' ? Math.round(w * 2.2) : Math.round(w * 2);
  const fat     = Math.round(w * .9);
  const carbs   = Math.max(0, Math.round((cal - protein*4 - fat*9) / 4));
  return { tdee, calories: cal, protein, fat, carbs };
}
const getGoal   = id => S.get(KEYS.goal(id), 'cut');
const getMacros = id => { const c = CLIENTS[id]; return calcMacros(c.h, c.w, c.gender, getGoal(id), c.age); };
const getBMI    = (h, w) => (w / Math.pow(h/100, 2)).toFixed(1);
const getBMIInfo = bmi => {
  const b = parseFloat(bmi);
  if (b < 18.5) return { label:'Underweight', color:'#0A84FF', cls:'slim' };
  if (b < 25)   return { label:'Normal',       color:'#30D158', cls:'normal' };
  if (b < 30)   return { label:'Overweight',   color:'#FF9500', cls:'over' };
  return               { label:'Obese',         color:'#FF3B30', cls:'obese' };
};

// ── QUOTES ───────────────────────────────────
const QUOTES = [
  { t:"Discipline is built on the days when motivation is nowhere to be found.", a:"tonED" },
  { t:"The hardest part is starting. Once you begin, your body will follow.", a:"tonED" },
  { t:"Your future self will either thank you or wish you had started earlier.", a:"tonED" },
  { t:"Every rep is a promise you keep to yourself.", a:"tonED" },
  { t:"Energy doesn't come before the workout. It comes because of the workout.", a:"tonED" },
  { t:"You will rarely regret a workout you finished. But you will often regret the one you skipped.", a:"tonED" },
  { t:"You said you wanted change. Change only happens when you move.", a:"tonED" },
  { t:"Someone out there has the same goal as you. The difference is they chose to show up today.", a:"tonED" },
  { t:"The body you want is waiting on the other side of the effort you're avoiding.", a:"tonED" },
  { t:"One hour of effort today can change how you feel about yourself tomorrow.", a:"tonED" },
  { t:"Hindi mo kailangang maging motivated araw-araw. Kailangan mo lang magpakita at magsimula.", a:"tonED" },
  { t:"Ang pag-aalaga sa katawan mo ay pag-aalaga rin sa future mo.", a:"tonED" },
  { t:"Ang consistency ang tunay na nagbabago ng tao.", a:"tonED" },
  { t:"Hindi kailangang perpekto ang simula. Ang mahalaga ay nagsisimula ka.", a:"tonED" },
  { t:"Sa huli, hindi mo pagsisisihan ang effort. Ang pagsisisihan mo ay ang mga pagkakataong hindi mo sinubukan.", a:"tonED" },
  { t:"Darating ang araw na gugustuhin mong nagsimula ka nang mas maaga. Bakit hindi ngayon?", a:"tonED" },
  { t:"Bawat araw na pinipili mong kumilos ay hakbang palapit sa taong gusto mong maging.", a:"tonED" },
  { t:"Ang lakas na hinahanap mo sa gym ay makakatulong din sa mga laban mo sa buhay.", a:"tonED" },
];

// ── FOOD CAPTCHA DATA ─────────────────────────
const CAPTCHA_ROUNDS = [
  {
    instruction: 'TAP ALL <span>JUNK FOODS</span>',
    items: [
      { emoji:'🍦', label:'Ice Cream',   junk:true  },
      { emoji:'🥦', label:'Broccoli',    junk:false },
      { emoji:'🍫', label:'Chocolate',   junk:true  },
      { emoji:'🥚', label:'Eggs',        junk:false },
      { emoji:'🍟', label:'French Fries',junk:true  },
      { emoji:'🍗', label:'Chicken',     junk:false },
    ]
  },
  {
    instruction: 'TAP ALL <span>SUGARY DRINKS</span>',
    items: [
      { emoji:'🥤', label:'Soda',         junk:true  },
      { emoji:'💧', label:'Water',        junk:false },
      { emoji:'🧃', label:'Juice Box',    junk:true  },
      { emoji:'🥛', label:'Milk',         junk:false },
      { emoji:'🍹', label:'Energy Drink', junk:true  },
      { emoji:'🍵', label:'Green Tea',    junk:false },
    ]
  },
  {
    instruction: 'TAP ALL <span>PROCESSED FOODS</span>',
    items: [
      { emoji:'🌭', label:'Hot Dog',       junk:true  },
      { emoji:'🥑', label:'Avocado',       junk:false },
      { emoji:'🍕', label:'Pizza',         junk:true  },
      { emoji:'🐟', label:'Tuna',          junk:false },
      { emoji:'🍩', label:'Donuts',        junk:true  },
      { emoji:'🍚', label:'Rice',          junk:false },
    ]
  },
];

// ── MOOD OPTIONS ─────────────────────────────
const MOOD_OPTIONS = [
  { emoji:'🔥', label:'BEAST MODE',    desc:'Fully energized, ready to crush it',           bar:100, val:'beast' },
  { emoji:'💪', label:'FEELING GOOD',  desc:'Solid energy, confident today',                bar:75,  val:'good'  },
  { emoji:'😐', label:'JUST SHOWING UP',desc:'Not feeling it, but I\'m here',              bar:50,  val:'meh'   },
  { emoji:'😴', label:'LOW ENERGY',    desc:'Tired but committed to trying',                bar:25,  val:'low'   },
  { emoji:'🤕', label:'NOT 100%',      desc:'Injured / sick — will take it easy',           bar:10,  val:'hurt'  },
];

// ── REST DAY CHECKLIST ────────────────────────
const REST_CHECKS = [
  { k:'sleep',  label:'8+ hours of sleep',                  emoji:'😴' },
  { k:'protein',label:'Hit protein goal today',             emoji:'🥩' },
  { k:'water',  label:'Drink 10 glasses of water',          emoji:'💧' },
  { k:'stretch',label:'10 min stretching / mobility work',  emoji:'🧘' },
  { k:'steps',  label:'7,000+ steps (light walk)',           emoji:'🚶' },
  { k:'ice',    label:'Ice bath or cold shower (optional)', emoji:'🧊' },
];

// ── SUPPLEMENTS ──────────────────────────────
const SUPPS_DATA = [
  {
    id:'creatine', ico:'🧪', name:'Creatine Monohydrate', dose:'5g daily',
    time:'Any time — consistency is what matters', stack:'Mix in water or protein shake',
    warn:'Stay hydrated — drink extra water on creatine',
    facts:['Increases ATP regeneration for strength','5g/day is the proven dose — no loading needed','Most studied supplement in existence','Safe for long-term use']
  },
  {
    id:'whey', ico:'🥛', name:'Whey Protein', dose:'1–2 scoops (25–50g protein)',
    time:'Post-workout within 30–60 min, or any time to hit protein goal',
    stack:'Mix with water or low-fat milk',
    warn:'Supplement food — don\'t rely on it to replace real meals',
    facts:['Fast-digesting — ideal post-workout','Complete amino acid profile','Leucine triggers muscle protein synthesis','Aim for 25–30g protein per shake']
  },
];

// ── MEASUREMENTS & PRs ───────────────────────
const MEAS_LIST = [
  { k:'chest',  l:'Chest',        i:'📏', u:'cm' },
  { k:'waist',  l:'Waist',        i:'📏', u:'cm' },
  { k:'hips',   l:'Hips',         i:'📏', u:'cm' },
  { k:'r_arm',  l:'Right Arm',    i:'💪', u:'cm' },
  { k:'l_arm',  l:'Left Arm',     i:'💪', u:'cm' },
  { k:'r_thigh',l:'Right Thigh',  i:'🦵', u:'cm' },
  { k:'l_thigh',l:'Left Thigh',   i:'🦵', u:'cm' },
  { k:'neck',   l:'Neck',         i:'↔️', u:'cm' },
];
const PR_EXERCISES = ['Incline DB Press','Flat Bench Press','Deadlift','Barbell Squat','Bulgarian Split Squat','Pull-ups','Hip Thrust','OHP'];

// ── PROGRAM DATA ─────────────────────────────
const WARMUPS = {
  push:  ['Arm circles — 20 fwd / 20 bwd','Light DB lateral raise — 2×15','Push-up to downward dog — 10 reps','Band pull-aparts — 2×15','Shoulder rotations — 30 sec each'],
  pull:  ['Dead hang — 30 seconds','Cat-cow stretch — 10 reps','Scapular push-ups — 2×10','Band pull-aparts — 2×20','Shoulder dislocates — 10 reps'],
  legs:  ['Walking lunges — 2×10 each leg','Leg swings fwd/bwd — 15 each','Hip circles — 10 each direction','Bodyweight squats — 2×15','Calf raises — 2×20 (full stretch)'],
  upper: ['Jumping jacks — 2 minutes','Arm circles — 20 each direction','Band pull-aparts — 2×15','Bodyweight push-ups — 2×10','Shoulder rotations — 30 sec each way'],
};

// exercise library (id → data)
const EX = {
  incline_db:      { name:'Incline DB Press',       muscle:'Upper Chest',             emoji:'🏋️', sets:[{l:'SET 1',r:'12 reps',c:'s1'},{l:'SET 2',r:'10 reps',c:'s2'},{l:'SET 3',r:'8 reps',c:'s3'}], desc:'30–45° bench. Press from chest overhead. Full stretch at bottom.', tips:['Shoulder blades pinched','2–3 sec descent','Elbows at 45°'], img:'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=500&q=80' },
  flat_barbell:    { name:'Flat Barbell Bench Press',muscle:'Mid Chest',               emoji:'🏋️', sets:[{l:'SET 1',r:'12 reps',c:'s1'},{l:'SET 2',r:'10 reps',c:'s2'},{l:'SET 3',r:'8 reps',c:'s3'}], desc:'Lie flat. Grip wider than shoulders. Lower to lower chest, press explosively.', tips:['Drive feet into floor','Wrists over elbows','Bar to nipple line'], img:'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=500&q=80' },
  decline_dips:    { name:'Decline Push-ups / Dips',muscle:'Lower Chest',             emoji:'💪', sets:[{l:'SET 1',r:'12 reps',c:'s1'},{l:'SET 2',r:'10 reps',c:'s2'},{l:'SET 3',r:'8 reps',c:'s3'}], desc:'Feet elevated for decline push-up, or lean fwd 15–20° on parallel bars.', tips:['Forward lean = chest','Full ROM','Add weight via vest'], img:'https://images.unsplash.com/photo-1598971639058-fab3c3109a73?w=500&q=80' },
  db_press:        { name:'DB Shoulder Press',       muscle:'Front & Side Delts',     emoji:'💪', sets:[{l:'SET 1',r:'12 reps',c:'s1'},{l:'SET 2',r:'10 reps',c:'s2'},{l:'SET 3',r:'8 reps',c:'s3'}], desc:'Sit upright. Dumbbells at ear level. Press to full extension overhead.', tips:['Core braced','Don\'t fully lock out','Control descent'], img:'https://images.unsplash.com/photo-1532029837206-abbe2b7620e3?w=500&q=80' },
  cable_lateral:   { name:'Cable Lateral Raise',     muscle:'Side Delts',             emoji:'🎯', sets:[{l:'SET 1',r:'12 reps',c:'s1'},{l:'SET 2',r:'10 reps',c:'s2'},{l:'SET 3',r:'8 reps',c:'s3'}], desc:'Stand sideways to low cable. Cross-body grip. Raise arm to shoulder height.', tips:['Lean slightly away','Lead with elbow','Pause 1 sec at top'], img:'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=500&q=80' },
  concentration_curl:{ name:'Concentration Curl',    muscle:'Biceps Peak',            emoji:'💪', sets:[{l:'SET 1',r:'12 reps',c:'s1'},{l:'SET 2',r:'10 reps',c:'s2'},{l:'SET 3',r:'8 reps',c:'s3'}], desc:'Sit, brace elbow on inner thigh. Curl with full supination at top.', tips:['Elbow stays on thigh','Rotate palm upward at top','Full extension at bottom'], img:'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=500&q=80' },
  cable_curl:      { name:'Single-Arm Cable Curl',   muscle:'Biceps Long Head',       emoji:'🎯', sets:[{l:'SET 1',r:'12 reps',c:'s1'},{l:'SET 2',r:'10 reps',c:'s2'},{l:'SET 3',r:'8 reps',c:'s3'}], desc:'Low cable D-handle. Pin upper arm to side. Curl to vertical forearm.', tips:['Upper arm cannot move','Squeeze 1 sec at top','2–3 sec lowering'], img:'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=500&q=80' },
  wrist_pronate:   { name:'Cable Wrist Curl (Pronation)',muscle:'Forearm Flexors',    emoji:'🤜', sets:[{l:'SET 1',r:'15 reps',c:'s1'},{l:'SET 2',r:'15 reps',c:'s2'},{l:'SET 3',r:'15 reps',c:'s3'}], desc:'Kneeling, overhand grip low cable. Forearm rested. Full wrist curl ROM.', tips:['Only wrist moves','Light weight','Equal work both sides'], img:'https://images.unsplash.com/photo-1616803689943-5601631c7fec?w=500&q=80' },
  wrist_supinate:  { name:'Cable Wrist Curl (Supination)',muscle:'Forearm Extensors', emoji:'🤛', sets:[{l:'SET 1',r:'15 reps',c:'s1'},{l:'SET 2',r:'15 reps',c:'s2'},{l:'SET 3',r:'15 reps',c:'s3'}], desc:'Underhand grip version. Full range wrist extension.', tips:['Superset with pronation','Elbow stays still','High reps 15–20'], img:'https://images.unsplash.com/photo-1616803689943-5601631c7fec?w=500&q=80' },
  dead_hang:       { name:'Dead Hang',                muscle:'Lat Activation & Grip', emoji:'🧗', sets:[{l:'SET 1',r:'60 seconds',c:'s1'},{l:'SET 2',r:'60 seconds',c:'s2'},{l:'SET 3',r:'60 seconds',c:'s3'}], desc:'Hang from pull-up bar, straight arms, overhand grip. Decompress spine. Slight scapular depression.', tips:['Breathe slowly and deeply','Slight shoulder blade depression','Build to 60s progressively'], img:'https://images.unsplash.com/photo-1598971639058-fab3c3109a73?w=500&q=80' },
  pullups:         { name:'Pull-ups',                 muscle:'Lats & Upper Back',     emoji:'🧗', sets:[{l:'SET 1',r:'Max reps',c:'s1'},{l:'SET 2',r:'Max reps',c:'s2'},{l:'SET 3',r:'Max reps',c:'s3'}], desc:'Overhand grip. Depress shoulder blades. Pull chest to bar, drive elbows down.', tips:['Start with scapular depression','Drive elbows to back pockets','Full dead hang at bottom'], img:'https://images.unsplash.com/photo-1598971639058-fab3c3109a73?w=500&q=80' },
  lat_pulldown:    { name:'Lat Pulldown',             muscle:'Lats',                  emoji:'🏋️', sets:[{l:'SET 1',r:'12 reps',c:'s1'},{l:'SET 2',r:'10 reps',c:'s2'},{l:'SET 3',r:'8 reps',c:'s3'}], desc:'Wide overhand grip. Lean 10–15° back. Pull to upper chest, elbows to floor.', tips:['Lean back slightly','Elbows to back pockets','Squeeze 1 sec at bottom'], img:'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=500&q=80' },
  deadlift:        { name:'Deadlift',                 muscle:'Full Posterior Chain',  emoji:'💀', sets:[{l:'SET 1',r:'10 reps',c:'s1'},{l:'SET 2',r:'8 reps',c:'s2'},{l:'SET 3',r:'6 reps',c:'s3'}], desc:'Bar over mid-foot. Hip hinge. Neutral spine. Big breath, brace, push floor away.', tips:['Bar travels vertical','Valsalva brace throughout','Glutes locked at top'], img:'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?w=500&q=80' },
  rear_delt_mach:  { name:'Reverse Pec Deck',         muscle:'Rear Delts',            emoji:'🔄', sets:[{l:'SET 1',r:'15 reps',c:'s1'},{l:'SET 2',r:'15 reps',c:'s2'},{l:'SET 3',r:'12 reps',c:'s3'}], desc:'Sit reversed on pec deck. Spread arms wide squeezing rear delts.', tips:['Shoulders depressed','Wide arc not a row','Light weight'], img:'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=500&q=80' },
  tri_rope:        { name:'Triceps Rope Pushdown',    muscle:'Triceps Lateral Head',  emoji:'💪', sets:[{l:'SET 1',r:'15 reps',c:'s1'},{l:'SET 2',r:'12 reps',c:'s2'},{l:'SET 3',r:'10 reps',c:'s3'}], desc:'High cable, rope. Elbows pinned. Flare ends apart at bottom.', tips:['Elbows CANNOT move','Flare ends apart at lockout','Lean slightly forward'], img:'https://images.unsplash.com/photo-1598971639058-fab3c3109a73?w=500&q=80' },
  db_overhead_tri: { name:'DB Overhead Tri Extension',muscle:'Triceps Long Head',     emoji:'🏋️', sets:[{l:'SET 1',r:'12 reps',c:'s1'},{l:'SET 2',r:'10 reps',c:'s2'},{l:'SET 3',r:'8 reps',c:'s3'}], desc:'Both hands on one dumbbell overhead. Lower behind head, extend up.', tips:['Elbows point fwd','Full stretch = long head','Move only at elbow'], img:'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=500&q=80' },
  smith_shrug:     { name:'Smith Machine Shrug',      muscle:'Trapezius',             emoji:'🏔️', sets:[{l:'SET 1',r:'15 reps',c:'s1'},{l:'SET 2',r:'12 reps',c:'s2'},{l:'SET 3',r:'10 reps',c:'s3'}], desc:'Bar at hip height. Shrug straight up. Hold 1 second. Lower fully.', tips:['Straight up — no rolling','Use straps','2-sec lowering'], img:'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=500&q=80' },
  barbell_squat:   { name:'Barbell Squat',            muscle:'Quads, Glutes, Hams',   emoji:'🦵', sets:[{l:'SET 1',r:'12 reps',c:'s1'},{l:'SET 2',r:'10 reps',c:'s2'},{l:'SET 3',r:'8 reps',c:'s3'}], desc:'Bar on traps. Feet shoulder-width, toes out. Squat to parallel or below.', tips:['Knees track over toes','Chest tall','Push floor away'], img:'https://images.unsplash.com/photo-1574680096145-d05b474e2155?w=500&q=80' },
  leg_extension:   { name:'Leg Extension',            muscle:'Quadriceps',            emoji:'🦵', sets:[{l:'SET 1',r:'15 reps',c:'s1'},{l:'SET 2',r:'12 reps',c:'s2'},{l:'SET 3',r:'10 reps',c:'s3'}], desc:'Extend legs until straight. Squeeze quads at top. Lower slowly 3 seconds.', tips:['Hold peak 1–2 sec','Full ROM','Don\'t slam weight down'], img:'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=500&q=80' },
  leg_curl:        { name:'Leg Curl Machine',         muscle:'Hamstrings',            emoji:'🦵', sets:[{l:'SET 1',r:'15 reps',c:'s1'},{l:'SET 2',r:'12 reps',c:'s2'},{l:'SET 3',r:'10 reps',c:'s3'}], desc:'Face down. Curl heels toward glutes. Lower SLOWLY — 3 full seconds.', tips:['3-sec negative','Don\'t lift hips','Toes slightly inward'], img:'https://images.unsplash.com/photo-1599058917765-a780eda07a3e?w=500&q=80' },
  hip_thrust:      { name:'Hip Thrust',               muscle:'Glutes',                emoji:'🍑', sets:[{l:'SET 1',r:'15 reps',c:'s1'},{l:'SET 2',r:'12 reps',c:'s2'},{l:'SET 3',r:'10 reps',c:'s3'}], desc:'Upper back on bench, barbell on hips. Drive through heels to full extension.', tips:['2-sec squeeze at top','Shins vertical','Chin tucked'], img:'https://images.unsplash.com/photo-1616803689943-5601631c7fec?w=500&q=80' },
  calf_raises:     { name:'Calf Raises',              muscle:'Gastrocnemius & Soleus',emoji:'🦵', sets:[{l:'SET 1',r:'20 reps',c:'s1'},{l:'SET 2',r:'20 reps',c:'s2'},{l:'SET 3',r:'20 reps',c:'s3'}], desc:'Stand on edge. Full stretch at bottom. Rise to tiptoes, 1 sec pause.', tips:['Full stretch at bottom','Pause at top','Bent knee = soleus'], img:'https://images.unsplash.com/photo-1598971639058-fab3c3109a73?w=500&q=80' },
  cable_crunch:    { name:'Cable Crunch',             muscle:'Rectus Abdominis',      emoji:'🎯', sets:[{l:'SET 1',r:'15 reps',c:'s1'},{l:'SET 2',r:'15 reps',c:'s2'},{l:'SET 3',r:'12 reps',c:'s3'}], desc:'Kneeling, rope at top cable. Crunch elbows to knees rounding spine fully.', tips:['Hips stay still','Hold crunched 1 sec','Best weighted ab exercise'], img:'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=500&q=80' },
  dumbbell_side_bend:{name:'Dumbbell Side Bend',      muscle:'Obliques',              emoji:'↔️', sets:[{l:'SET 1',r:'15 reps',c:'s1'},{l:'SET 2',r:'15 reps',c:'s2'},{l:'SET 3',r:'12 reps',c:'s3'}], desc:'Dumbbell one side. Bend directly sideways. Contract obliques to pull back.', tips:['Lateral only — no forward lean','Avoid very heavy','Control return'], img:'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=500&q=80' },
  plank:           { name:'Plank',                    muscle:'Full Core Stability',   emoji:'🪵', sets:[{l:'SET 1',r:'60 seconds',c:'s1'},{l:'SET 2',r:'60 seconds',c:'s2'},{l:'SET 3',r:'60 seconds',c:'s3'}], desc:'Forearm plank. Straight line head to heels. Squeeze abs, glutes, quads.', tips:['No hip sag or piking','Breathe steadily','Add 5 sec each week'], img:'https://images.unsplash.com/photo-1599058917765-a780eda07a3e?w=500&q=80' },
  cable_fly:       { name:'Single-Arm Cable Fly',     muscle:'Chest Isolation',       emoji:'🦋', sets:[{l:'SET 1',r:'12 reps',c:'s1'},{l:'SET 2',r:'12 reps',c:'s2'}], desc:'Cable at chest height. Wide arc, slight elbow bend.', tips:['Elbow angle constant','Slow return','Squeeze at peak'], img:'https://images.unsplash.com/photo-1581009137042-c552e485697a?w=500&q=80' },
  pec_deck:        { name:'Pec Deck Machine',         muscle:'Chest Isolation',       emoji:'🦋', sets:[{l:'SET 1',r:'12 reps',c:'s1'},{l:'SET 2',r:'12 reps',c:'s2'}], desc:'Forearms on pads. Squeeze together, hold 1 sec every rep.', tips:['Back flat on pad','Hold every rep','Don\'t let stack touch between reps'], img:'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=500&q=80' },
  smith_press:     { name:'Smith Machine Shoulder Press',muscle:'Front & Side Delts', emoji:'💪', sets:[{l:'SET 1',r:'10 reps',c:'s1'},{l:'SET 2',r:'10 reps',c:'s2'}], desc:'Inside Smith machine. Press bar from chin to overhead.', tips:['Slightly wider than shoulder','Core braced, sit tall','Vertical bar path'], img:'https://images.unsplash.com/photo-1532029837206-abbe2b7620e3?w=500&q=80' },
  cable_single_raise:{name:'Cable Single Raise',      muscle:'Side Delts',            emoji:'🎯', sets:[{l:'SET 1',r:'12 reps',c:'s1'},{l:'SET 2',r:'12 reps',c:'s2'}], desc:'Single arm, low cable. Cross-body start for best stretch.', tips:['Lean slightly away','Cross-body start','Pause 1 sec at top'], img:'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=500&q=80' },
  cross_body_hammer:{name:'Cross-Body Hammer Curl',   muscle:'Biceps & Brachialis',   emoji:'🔨', sets:[{l:'SET 1',r:'10 reps',c:'s1'},{l:'SET 2',r:'10 reps',c:'s2'}], desc:'Neutral grip. Curl diagonally across body toward opposite shoulder.', tips:['Neutral grip throughout','Targets brachialis','Control the lowering'], img:'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=500&q=80' },
  explosive_hammer:{ name:'Explosive Hammer Curl',    muscle:'Biceps & Power',        emoji:'⚡', sets:[{l:'SET 1',r:'10 reps',c:'s1'},{l:'SET 2',r:'10 reps',c:'s2'}], desc:'Curl explosively up. Lower VERY SLOWLY — 3 full seconds.', tips:['Explosive UP — slow 3-sec DOWN','Elbows pinned','Count 3 sec on descent'], img:'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=500&q=80' },
  single_tri_cable:{ name:'Single-Arm Tri Pushdown',  muscle:'Triceps Isolation',     emoji:'💪', sets:[{l:'SET 1',r:'12 reps',c:'s1'},{l:'SET 2',r:'12 reps',c:'s2'}], desc:'D-handle, one arm. Elbow pinned. Squeeze at full extension.', tips:['Elbow must not drift fwd','Squeeze at lockout','Fixes arm imbalances'], img:'https://images.unsplash.com/photo-1598971639058-fab3c3109a73?w=500&q=80' },
  skull_crusher:   { name:'Skull Crusher (EZ Bar)',   muscle:'Triceps Long Head',     emoji:'💀', sets:[{l:'SET 1',r:'12 reps',c:'s1'},{l:'SET 2',r:'10 reps',c:'s2'}], desc:'EZ-bar over chest. Bend elbows only. Lower toward forehead.', tips:['Upper arms stay vertical','EZ-bar reduces wrist strain','Stop short of forehead'], img:'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=500&q=80' },
  lat_pulldown_fri:{ name:'Cable Lat Pulldown',       muscle:'Lats & Mid Back',       emoji:'🏋️', sets:[{l:'SET 1',r:'10 reps',c:'s1'},{l:'SET 2',r:'10 reps',c:'s2'}], desc:'Wide overhand grip. Pull to upper chest, elbows driving to floor.', tips:['Scapular retraction first','Elbows down and back','Full extension at top'], img:'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=500&q=80' },
  close_grip_row:  { name:'Close-Grip Cable Row',     muscle:'Mid Back & Rhomboids',  emoji:'🚣', sets:[{l:'SET 1',r:'10 reps',c:'s1'},{l:'SET 2',r:'10 reps',c:'s2'}], desc:'V-bar, sit upright 90°. Row to navel, squeeze shoulder blades.', tips:['Torso stays vertical','Row to navel','Full arm extension every rep'], img:'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=500&q=80' },
  rear_delt_fri:   { name:'Reverse Pec Deck',         muscle:'Rear Delts',            emoji:'🔄', sets:[{l:'SET 1',r:'15 reps',c:'s1'},{l:'SET 2',r:'15 reps',c:'s2'}], desc:'Reversed pec deck for rear delts.', tips:['Shoulders depressed','Wide arc','Light weight'], img:'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=500&q=80' },
  smith_shrug_fri: { name:'Smith Machine Shrug',      muscle:'Trapezius',             emoji:'🏔️', sets:[{l:'SET 1',r:'15 reps',c:'s1'},{l:'SET 2',r:'12 reps',c:'s2'}], desc:'Smith machine shrug.', tips:['Straight up only','Hold at top','Use straps'], img:'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=500&q=80' },
  bulgarian_squat: { name:'Bulgarian Split Squat',    muscle:'Quads, Glutes, Hams',   emoji:'🦵', sets:[{l:'SET 1',r:'10 reps',c:'s1'},{l:'SET 2',r:'10 reps',c:'s2'}], desc:'Rear foot elevated. Lower back knee toward floor.', tips:['Weight on front leg','Upright = quad. Lean = glute','Bodyweight first'], img:'https://images.unsplash.com/photo-1574680096145-d05b474e2155?w=500&q=80' },
  treadmill:       { name:'30-Min Treadmill Run',     muscle:'Cardiovascular · Fat Burn',emoji:'🏃', sets:[{l:'1 SESSION',r:'30 minutes',c:'s1'}], desc:'3-min warm-up walk, run at conversational pace 24 min, 3-min cool down.', tips:['Arms at 90°','Breathe in 2 steps out 2','Increase speed 0.5 km/h each week'], img:'https://images.unsplash.com/photo-1554284126-aa88f22d8b74?w=500&q=80' },
};

const PROGRAM = {
  monday:    { label:'PUSH',    day:'MONDAY PUSH',    focus:'Chest · Shoulders · Biceps · Forearms',    warmup:'push',  sets:'3 sets · 12 / 10 / 8',
    sections:[ {n:'CHEST',ids:['incline_db','flat_barbell','decline_dips']}, {n:'SHOULDERS',ids:['db_press','cable_lateral']}, {n:'BICEPS',ids:['concentration_curl','cable_curl']}, {n:'FOREARMS',ids:['wrist_pronate','wrist_supinate']} ] },
  tuesday:   { label:'PULL',    day:'TUESDAY PULL',   focus:'Back · Rear Delts · Triceps · Traps',       warmup:'pull',  sets:'3 sets · 12 / 10 / 8',
    sections:[ {n:'BACK',ids:['pullups','lat_pulldown','deadlift']}, {n:'REAR DELTS',ids:['rear_delt_mach']}, {n:'TRICEPS',ids:['tri_rope','db_overhead_tri']}, {n:'TRAPS',ids:['smith_shrug']} ] },
  wednesday: { label:'LEGS',    day:'WEDNESDAY LEGS', focus:'Quads · Hams · Glutes · Core · Cardio',    warmup:'legs',  sets:'3 sets · 12 / 10 / 8', cardio:true,
    sections:[ {n:'LEGS',ids:['barbell_squat','leg_extension','leg_curl','hip_thrust','calf_raises']}, {n:'CORE',ids:['cable_crunch','dumbbell_side_bend','plank']} ] },
  thursday:  { label:'REST',    day:'THURSDAY',       focus:'Rest & Recovery',                           rest:true },
  friday:    { label:'UPPER',   day:'FRIDAY UPPER',   focus:'Full Upper Body — 2 sets each',            warmup:'upper', sets:'2 sets only',
    sections:[ {n:'CHEST',ids:['cable_fly','pec_deck']}, {n:'SHOULDERS',ids:['smith_press','cable_single_raise']}, {n:'BICEPS',ids:['cross_body_hammer','explosive_hammer']}, {n:'TRICEPS',ids:['single_tri_cable','skull_crusher']}, {n:'BACK',ids:['lat_pulldown_fri','close_grip_row']}, {n:'REAR DELTS',ids:['rear_delt_fri']}, {n:'TRAPS',ids:['smith_shrug_fri']} ] },
  saturday:  { label:'LEGS',    day:'SATURDAY LEGS',  focus:'Quads · Hams · Glutes · Core · Cardio',   warmup:'legs',  sets:'2 sets only', cardio:true,
    sections:[ {n:'LEGS',ids:['bulgarian_squat','leg_extension','leg_curl','hip_thrust','calf_raises']}, {n:'CORE',ids:['cable_crunch','dumbbell_side_bend','plank']} ] },
  sunday:    { label:'REST',    day:'SUNDAY',         focus:'Rest & Recovery',                           rest:true },
};
const DAYS = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'];

// ── STATE ─────────────────────────────────────
let CU = null;           // current user id (null = coach)
let isCoach = false;
let currentTab   = 'home';
let currentDay   = null;
let currentExIdx = 0;
let allExIds     = [];
let doneExIds    = new Set();
let setTimerInt  = null;
let exTimerInt   = null;
let setTimerVal  = 120;
let exTimerVal   = 300;
let setTimerOn   = false;
let exTimerOn    = false;
let captchaRound  = 0;
let captchaSelected = new Set();
let captchaPassed   = false;
let moodChosen    = null;
let pendingUser   = null;  // user selected before captcha/mood

// ── SCREEN HELPERS ────────────────────────────
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}
function showSplash()   { showScreen('splashScreen'); }
function showLogin()    { backToAcc(); showScreen('loginScreen'); }

// ── SPLASH ────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  showScreen('splashScreen');
});

// ── LOGIN FLOW ────────────────────────────────
let pinBuffer = '';
let pickingId = '';

function pickAcc(id) {
  pickingId = id;
  pinBuffer = '';
  document.getElementById('accList').classList.add('hidden');
  document.getElementById('pinWrap').classList.remove('hidden');
  const tag = document.getElementById('pinUserTag');
  if (id === 'coach') {
    tag.innerHTML = '👑 COACH';
  } else {
    const c = CLIENTS[id];
    tag.innerHTML = c.name;
  }
  updateDots();
  document.getElementById('pinErr').textContent = '';
}

function backToAcc() {
  pinBuffer = '';
  document.getElementById('accList').classList.remove('hidden');
  document.getElementById('pinWrap').classList.add('hidden');
  document.getElementById('pinErr').textContent = '';
}

function pp(n) {
  if (pinBuffer.length >= 4) return;
  pinBuffer += n;
  updateDots();
  if (pinBuffer.length === 4) setTimeout(checkPin, 120);
}

function pinDel() {
  pinBuffer = pinBuffer.slice(0,-1);
  updateDots();
}

function pinClear() {
  pinBuffer = '';
  updateDots();
  document.getElementById('pinErr').textContent = '';
}

function updateDots() {
  document.querySelectorAll('.pd').forEach((d,i) => {
    d.classList.toggle('on', i < pinBuffer.length);
  });
}

function checkPin() {
  // Use saved PIN from localStorage if exists, else fall back to default
  const defaultPin = pickingId === 'coach' ? COACH_PIN : CLIENTS[pickingId]?.pin;
  const savedPin   = pickingId !== 'coach' ? S.get(KEYS.pin(pickingId)) : null;
  const correct    = savedPin || defaultPin;

  if (pinBuffer === correct) {
    pendingUser = pickingId;
    // Coach skips captcha and mood — straight to app
    if (pickingId === 'coach') {
      bootApp('coach');
    } else if (!S.get(KEYS.onboard(pickingId))) {
      // First-time login for clients → onboarding
      startOnboarding();
    } else {
      startCaptcha();
    }
  } else {
    document.getElementById('pinErr').textContent = 'INCORRECT PIN — TRY AGAIN';
    pinBuffer = '';
    updateDots();
  }
}

// ── ONBOARDING ────────────────────────────────
// Shown once on very first login per client
// Collects: nickname preference, goal, new PIN

let onboardStep = 0;
const ONBOARD_STEPS = ['welcome','goal','pin','done'];

function startOnboarding() {
  onboardStep = 0;
  const c = CLIENTS[pendingUser];
  // inject onboarding screen if not in DOM
  if (!document.getElementById('onboardScreen')) {
    const div = document.createElement('div');
    div.id        = 'onboardScreen';
    div.className = 'screen';
    div.innerHTML = `
      <div class="onboard-wrap">
        <div class="onboard-logo">ton<span>ED</span></div>
        <div id="onboardBody"></div>
      </div>`;
    document.body.appendChild(div);
  }
  renderOnboardStep();
  showScreen('onboardScreen');
}

function renderOnboardStep() {
  const c    = CLIENTS[pendingUser];
  const body = document.getElementById('onboardBody');
  const step = ONBOARD_STEPS[onboardStep];

  if (step === 'welcome') {
    body.innerHTML = `
      <div class="ob-step">
        <div class="ob-avi">${buildAvi(pendingUser, 80, false)}</div>
        <div class="ob-eyebrow">FIRST TIME HERE</div>
        <div class="ob-title">WELCOME,<br>${c.short.toUpperCase()}!</div>
        <div class="ob-sub">Let's set up your profile before we begin.<br>This only takes 30 seconds.</div>
        <div class="ob-stats-row">
          <div class="ob-stat"><div class="ob-sv">${c.w} kg</div><div class="ob-sl">Weight</div></div>
          <div class="ob-stat"><div class="ob-sv">${Math.round(c.h)} cm</div><div class="ob-sl">Height</div></div>
          <div class="ob-stat"><div class="ob-sv">${c.age} yrs</div><div class="ob-sl">Age</div></div>
        </div>
        <button class="ob-btn" onclick="nextOnboard()">LET'S GO →</button>
      </div>`;

  } else if (step === 'goal') {
    const cur = getGoal(pendingUser);
    body.innerHTML = `
      <div class="ob-step">
        <div class="ob-step-num">STEP 1 OF 2</div>
        <div class="ob-title">WHAT'S YOUR<br>MAIN GOAL?</div>
        <div class="ob-sub">This sets your daily calorie and macro targets.</div>
        <div class="ob-goal-cards">
          <div class="ob-goal-card ${cur==='cut'?'sel':''}" onclick="obPickGoal('cut',this)">
            <div class="ob-gc-ico">🔥</div>
            <div class="ob-gc-name">CUT</div>
            <div class="ob-gc-sub">Lose fat, keep muscle</div>
          </div>
          <div class="ob-goal-card ${cur==='maintain'?'sel':''}" onclick="obPickGoal('maintain',this)">
            <div class="ob-gc-ico">⚖️</div>
            <div class="ob-gc-name">MAINTAIN</div>
            <div class="ob-gc-sub">Stay lean, stay strong</div>
          </div>
          <div class="ob-goal-card ${cur==='bulk'?'sel':''}" onclick="obPickGoal('bulk',this)">
            <div class="ob-gc-ico">💪</div>
            <div class="ob-gc-name">BULK</div>
            <div class="ob-gc-sub">Build size and strength</div>
          </div>
        </div>
        <button class="ob-btn" id="obGoalBtn" onclick="nextOnboard()" style="opacity:.3;pointer-events:none">NEXT →</button>
      </div>`;
    if (cur) {
      document.getElementById('obGoalBtn').style.cssText = 'opacity:1;pointer-events:auto';
    }

  } else if (step === 'pin') {
    body.innerHTML = `
      <div class="ob-step">
        <div class="ob-step-num">STEP 2 OF 2</div>
        <div class="ob-title">SET YOUR<br>SECRET PIN</div>
        <div class="ob-sub">Choose a new 4-digit PIN. Your coach can see this in the admin panel if you forget it.</div>
        <div class="ob-pin-row" id="obPinDots">
          <div class="pd"></div><div class="pd"></div><div class="pd"></div><div class="pd"></div>
        </div>
        <div id="obPinErr" style="font-family:var(--fo);font-size:.72rem;color:#FF3B30;letter-spacing:1px;min-height:18px;margin-bottom:8px;text-align:center"></div>
        <div class="ob-confirm-row" id="obConfirmDots" style="display:none">
          <div class="ob-confirm-lbl">CONFIRM PIN</div>
          <div style="display:flex;gap:8px;justify-content:center;margin-top:8px">
            <div class="pd"></div><div class="pd"></div><div class="pd"></div><div class="pd"></div>
          </div>
        </div>
        <div class="numpad">
          ${[1,2,3,4,5,6,7,8,9,'',0,'⌫'].map(n =>
            n === '' ? `<div></div>` :
            n === '⌫' ? `<button class="np-btn del" onclick="obPinDel()">⌫</button>` :
            `<button class="np-btn" onclick="obPinTap(${n})">${n}</button>`
          ).join('')}
        </div>
        <button class="ob-btn ob-skip-btn" onclick="skipPinSetup()">SKIP — USE DEFAULT PIN</button>
      </div>`;
    obPinBuffer = '';
    obPinConfirm = '';
    obPinPhase = 'set'; // 'set' or 'confirm'

  } else if (step === 'done') {
    const macros = getMacros(pendingUser);
    body.innerHTML = `
      <div class="ob-step ob-done-step">
        <div class="ob-done-avi">${buildAvi(pendingUser, 90, false)}</div>
        <div class="ob-done-title">YOU'RE ALL SET,<br>${CLIENTS[pendingUser].short.toUpperCase()}!</div>
        <div class="ob-done-macros">
          <div class="ob-macro-row">
            <span style="color:var(--lime)">🎯 DAILY CALORIES</span>
            <span style="font-family:var(--fd);font-size:1.3rem">${macros.calories} kcal</span>
          </div>
          <div class="ob-macro-row">
            <span style="color:#30D158">🥩 PROTEIN</span>
            <span>${macros.protein}g / day</span>
          </div>
          <div class="ob-macro-row">
            <span style="color:#0A84FF">🍚 CARBS</span>
            <span>${macros.carbs}g / day</span>
          </div>
          <div class="ob-macro-row">
            <span style="color:#FF9500">🥑 FAT</span>
            <span>${macros.fat}g / day</span>
          </div>
        </div>
        <div class="ob-done-sub">These are your targets based on your goal.<br>You can change them anytime in the Nutrition tab.</div>
        <button class="ob-btn ob-done-btn" onclick="finishOnboarding()">START TRAINING →</button>
      </div>`;
  }
}

let obPinBuffer  = '';
let obPinConfirm = '';
let obPinPhase   = 'set';

function obPickGoal(g, el) {
  document.querySelectorAll('.ob-goal-card').forEach(c => c.classList.remove('sel'));
  el.classList.add('sel');
  S.set(KEYS.goal(pendingUser), g);
  const btn = document.getElementById('obGoalBtn');
  if (btn) { btn.style.opacity = '1'; btn.style.pointerEvents = 'auto'; }
}

function obPinTap(n) {
  const target = obPinPhase === 'set' ? obPinBuffer : obPinConfirm;
  if (target.length >= 4) return;
  if (obPinPhase === 'set') {
    obPinBuffer += n;
  } else {
    obPinConfirm += n;
  }
  updateObDots();
  if (obPinPhase === 'set' && obPinBuffer.length === 4) {
    setTimeout(() => {
      // show confirm phase
      obPinPhase = 'confirm';
      document.getElementById('obConfirmDots').style.display = 'block';
      document.getElementById('obPinErr').textContent = 'Now re-enter to confirm.';
      document.getElementById('obPinErr').style.color = 'rgba(255,255,255,.4)';
    }, 200);
  }
  if (obPinPhase === 'confirm' && obPinConfirm.length === 4) {
    setTimeout(checkObPin, 200);
  }
}

function obPinDel() {
  if (obPinPhase === 'set') {
    obPinBuffer = obPinBuffer.slice(0, -1);
  } else {
    obPinConfirm = obPinConfirm.slice(0, -1);
  }
  updateObDots();
}

function updateObDots() {
  const allDots = document.querySelectorAll('#onboardScreen .pd');
  if (obPinPhase === 'set') {
    allDots.forEach((d, i) => {
      if (i < 4) d.classList.toggle('on', i < obPinBuffer.length);
    });
  } else {
    // second row (confirm)
    allDots.forEach((d, i) => {
      if (i >= 4) d.classList.toggle('on', (i - 4) < obPinConfirm.length);
    });
  }
}

function checkObPin() {
  if (obPinBuffer === obPinConfirm) {
    S.set(KEYS.pin(pendingUser), obPinBuffer);
    document.getElementById('obPinErr').textContent = '✅ PIN SET SUCCESSFULLY!';
    document.getElementById('obPinErr').style.color = 'var(--lime)';
    setTimeout(() => { onboardStep++; renderOnboardStep(); }, 800);
  } else {
    document.getElementById('obPinErr').textContent = '❌ PINs DON\'T MATCH — TRY AGAIN';
    document.getElementById('obPinErr').style.color = '#FF3B30';
    obPinBuffer = ''; obPinConfirm = ''; obPinPhase = 'set';
    document.getElementById('obConfirmDots').style.display = 'none';
    updateObDots();
  }
}

function skipPinSetup() {
  // Keep using default PIN
  onboardStep++;
  renderOnboardStep();
}

function nextOnboard() {
  onboardStep++;
  renderOnboardStep();
}

function finishOnboarding() {
  S.set(KEYS.onboard(pendingUser), true);
  startCaptcha();
}

// ── CAPTCHA ───────────────────────────────────
function startCaptcha() {
  captchaRound    = 0;
  captchaPassed   = false;
  captchaSelected = new Set();
  buildCaptchaRound();
  showScreen('captchaScreen');
}

function buildCaptchaRound() {
  const round = CAPTCHA_ROUNDS[captchaRound];
  captchaSelected = new Set();

  document.getElementById('captchaTitle').textContent = `ROUND ${captchaRound+1} / ${CAPTCHA_ROUNDS.length}`;
  document.getElementById('captchaSub').textContent   = 'Select the items you should AVOID.';
  document.getElementById('captchaInstruction') && (document.getElementById('captchaInstruction').innerHTML = round.instruction);
  document.querySelector('.captcha-instruction').innerHTML = `TAP ALL ${round.instruction.split('<span>')[1] || 'JUNK FOODS'}`;
  document.getElementById('captchaErr').textContent = '';
  document.getElementById('captchaSubmitBtn').classList.remove('visible');

  // progress dots
  const prog = document.getElementById('captchaProgress');
  prog.innerHTML = CAPTCHA_ROUNDS.map((_,i) =>
    `<div class="cap-dot ${i < captchaRound ? 'done' : i === captchaRound ? 'active' : ''}"></div>`
  ).join('');

  // grid
  const grid = document.getElementById('captchaGrid');
  grid.innerHTML = round.items.map((item, i) => `
    <div class="captcha-card" data-i="${i}" onclick="toggleCaptchaCard(this,${i})">
      <div class="captcha-emoji">${item.emoji}</div>
      <div class="captcha-label">${item.label}</div>
    </div>
  `).join('');
}

function toggleCaptchaCard(el, i) {
  if (captchaSelected.has(i)) {
    captchaSelected.delete(i);
    el.classList.remove('selected');
  } else {
    captchaSelected.add(i);
    el.classList.add('selected');
  }
  document.getElementById('captchaSubmitBtn').classList.toggle('visible', captchaSelected.size > 0);
  document.getElementById('captchaErr').textContent = '';
}

function submitCaptcha() {
  const round = CAPTCHA_ROUNDS[captchaRound];
  const correctSet = new Set(round.items.map((item,i) => item.junk ? i : null).filter(v => v !== null));
  const cards = document.querySelectorAll('.captcha-card');
  let allRight = captchaSelected.size === correctSet.size;
  if (allRight) correctSet.forEach(i => { if (!captchaSelected.has(i)) allRight = false; });

  if (allRight) {
    // show correct flash
    cards.forEach((card, i) => {
      if (correctSet.has(i)) card.classList.add('correct-reveal');
    });
    setTimeout(() => {
      captchaRound++;
      if (captchaRound >= CAPTCHA_ROUNDS.length) {
        // passed all rounds
        startMoodCheck();
      } else {
        buildCaptchaRound();
      }
    }, 700);
  } else {
    // mark wrong selections
    captchaSelected.forEach(i => {
      if (!correctSet.has(i)) cards[i].classList.add('wrong');
    });
    correctSet.forEach(i => {
      if (!captchaSelected.has(i)) cards[i].classList.add('correct-reveal');
    });
    document.getElementById('captchaErr').textContent = 'WRONG! The highlighted ones were correct.';
    captchaSelected = new Set();
    setTimeout(() => buildCaptchaRound(), 1200);
  }
}

// ── MOOD CHECK-IN ─────────────────────────────
function startMoodCheck() {
  moodChosen = null;
  const isC = pendingUser === 'coach';
  const name = isC ? 'Coach' : CLIENTS[pendingUser]?.short || '';
  document.getElementById('moodUserTag').textContent = `WELCOME, ${name.toUpperCase()}`;
  const scale = document.getElementById('moodScale');
  scale.innerHTML = MOOD_OPTIONS.map(m => `
    <div class="mood-option" data-val="${m.val}" onclick="pickMood(this,'${m.val}')">
      <div class="mood-emoji">${m.emoji}</div>
      <div class="mood-info">
        <div class="mood-label">${m.label}</div>
        <div class="mood-desc">${m.desc}</div>
        <div class="mood-bar"><div class="mood-bar-fill" style="width:${m.bar}%"></div></div>
      </div>
    </div>
  `).join('');
  document.getElementById('moodBtn').classList.remove('active');
  showScreen('moodScreen');
}

function pickMood(el, val) {
  document.querySelectorAll('.mood-option').forEach(o => o.classList.remove('selected'));
  el.classList.add('selected');
  moodChosen = val;
  document.getElementById('moodBtn').classList.add('active');
}

function submitMood() {
  if (!moodChosen) return;
  // Save mood to localStorage immediately (synced to Firestore after auth)
  if (pendingUser && pendingUser !== 'coach') {
    S.set(KEYS.mood(pendingUser, today()), moodChosen);
    // Trigger Google sign-in — firebase.js will call __onGoogleAuthSuccess
    window.triggerGoogleSignIn(pendingUser);
  } else {
    bootApp(pendingUser);
  }
}

// Called by firebase.js after successful Google auth
window.__onGoogleAuthSuccess = async function(userId) {
  if (userId === 'coach') {
    bootApp('coach');
    return;
  }
  // Sync pending mood to Firestore now that we're authenticated
  const d = today();
  if (moodChosen) {
    await window.DB.setDaily(userId, d, 'mood', moodChosen);
  }
  // Migrate any existing localStorage data to Firestore (first-time sync)
  await syncLocalToFirestore(userId);
  bootApp(userId);
};

// Called when session is restored on page refresh
window.__onSignOut = function() {
  CU = null; isCoach = false;
  moodChosen = null; pendingUser = null;
  showScreen('loginScreen');
};

// ── MIGRATE localStorage → Firestore (first login) ──
async function syncLocalToFirestore(id) {
  const d = today();
  const daily = {};

  // Daily data
  const tin    = S.get(KEYS.timein(id, d));
  const tout   = S.get(KEYS.timeout(id, d));
  const water  = S.get(KEYS.water(id, d));
  const intake = S.get(KEYS.intake(id, d));
  const meal   = S.get(KEYS.meal(id, d));
  const mood   = S.get(KEYS.mood(id, d));
  const done   = S.get(KEYS.done(id, today(), d));
  const rest   = S.get(KEYS.restcheck(id, d));

  if (tin)    daily.timein  = tin;
  if (tout)   daily.timeout = tout;
  if (water)  daily.water   = water;
  if (intake) daily.intake  = intake;
  if (meal)   daily.meal    = meal;
  if (mood)   daily.mood    = mood;
  if (done)   daily.done    = done;
  if (rest)   daily.restcheck = rest;

  // Supps
  ['creatine','whey'].forEach(s => {
    const v = S.get(KEYS.supp(id, s, d));
    if (v !== null) daily[`supp_${s}`] = v;
  });

  if (Object.keys(daily).length) {
    await window.DB.setDaily(id, d, 'all', daily);
  }

  // Progress data
  const progress = {};
  const photos   = S.get(KEYS.photos(id));
  const attend   = S.get(KEYS.attend(id));
  const avifoto  = S.get(KEYS.avifoto(id));
  const goal     = S.get(KEYS.goal(id));
  const pin      = S.get(KEYS.pin(id));

  if (photos)  progress.photos  = photos;
  if (attend)  progress.attend  = attend;

  // Measurements
  ['weight','chest','waist','hips','arms','thighs'].forEach(k => {
    const v = S.get(KEYS.meas(id, k));
    if (v) progress[`meas_${k}`] = v;
  });

  if (Object.keys(progress).length) {
    await window.DB.setProgress(id, progress);
  }

  // Profile
  const profileData = {};
  if (goal)    profileData.goal    = goal;
  if (pin)     profileData.pin     = pin;
  if (avifoto) profileData.avifoto = avifoto;
  profileData.onboarded = S.get(KEYS.onboard(id)) || false;

  if (Object.keys(profileData).length) {
    await window.DB.setProfile(id, profileData);
  }
}

// ── APP BOOT ──────────────────────────────────
function bootApp(userId) {
  CU      = userId === 'coach' ? null : userId;
  isCoach = userId === 'coach';
  showScreen('appScreen');
  renderDrawer();
  renderTopbar();
  const tod = new Date();
  currentDay = DAYS[tod.getDay() === 0 ? 6 : tod.getDay() - 1];
  renderHome();
  renderWorkout();
  renderNutrition();
  renderFood();
  renderAlmanac();
  renderProgress();
  renderSupps();
  if (isCoach) renderAdmin();
  goTo('home');
  loadAnnouncement();
  initKots();
  setTimeout(injectGPSWidget, 200);
  injectChangePinBtn();
  // Show logout button in drawer for authenticated users
  injectLogoutBtn();
}

function injectLogoutBtn() {
  if (document.getElementById('dpLogoutBtn')) return;
  const logoutArea = document.querySelector('.drawer-logout');
  if (!logoutArea) return;
  const btn = document.createElement('button');
  btn.id = 'dpLogoutBtn';
  btn.style.cssText = `
    width:100%;padding:14px;background:transparent;border:1.5px solid rgba(255,69,58,.3);
    color:rgba(255,69,58,.7);font-family:var(--fo);font-size:.8rem;letter-spacing:2px;
    text-transform:uppercase;border-radius:var(--r-sm);cursor:pointer;margin-top:8px;
    transition:all .2s;
  `;
  btn.textContent = '⏻ SIGN OUT';
  btn.onclick = () => window.tonedSignOut && window.tonedSignOut();
  logoutArea.appendChild(btn);
}

function injectChangePinBtn() {
  if (document.getElementById('dpChangePinBtn')) {
    document.getElementById('dpChangePinBtn').style.display = CU ? 'flex' : 'none';
    return;
  }
  // Find the logout button in drawer and insert above it
  const logoutBtn = document.querySelector('.drawer-logout');
  if (!logoutBtn) return;
  const btn = document.createElement('button');
  btn.id = 'dpChangePinBtn';
  btn.onclick = openChangePinModal;
  btn.style.cssText = `
    display:${CU ? 'flex' : 'none'};
    align-items:center;gap:10px;width:100%;
    background:rgba(200,244,0,.05);
    border:1px solid rgba(200,244,0,.15);
    border-radius:10px;padding:13px 16px;
    color:var(--lime);font-family:var(--fo);
    font-size:.75rem;letter-spacing:2px;
    cursor:pointer;margin-bottom:8px;
    text-transform:uppercase;
  `;
  btn.innerHTML = `🔑 <span>CHANGE MY PIN</span>`;
  logoutBtn.parentNode.insertBefore(btn, logoutBtn);
}

// ── AVATAR THEMES ─────────────────────────────
const AVI_THEMES = {
  jemimah:  { grad:'135deg,#0d4a1f,#22c55e', ring:'#22c55e', glow:'rgba(34,197,94,0.55)'   },
  anjelina: { grad:'135deg,#0f2a4a,#3b82f6', ring:'#3b82f6', glow:'rgba(59,130,246,0.55)'  },
  bryan:    { grad:'135deg,#5c1a05,#f97316', ring:'#f97316', glow:'rgba(249,115,22,0.55)'   },
  imie:     { grad:'135deg,#2e0a5e,#a855f7', ring:'#a855f7', glow:'rgba(168,85,247,0.55)'   },
  coach:    { grad:'135deg,#0a0a0a,#C8F400', ring:'#C8F400', glow:'rgba(200,244,0,0.55)'    },
};
function aviTheme(id) { return AVI_THEMES[id || 'coach']; }

// Build the animated avatar HTML (reusable)
function buildAvi(id, size = 72, showEdit = false) {
  const t        = aviTheme(id);
  const savedPic = id ? S.get(KEYS.avifoto(id)) : null;
  const c        = id ? CLIENTS[id] : null;
  const initial  = !id ? '👑' : c.short[0].toUpperCase();
  const fontSize = Math.round(size * 0.38);
  const inner    = savedPic
    ? `<img src="${savedPic}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%;display:block"/>`
    : `<span style="font-family:'Bebas Neue',sans-serif;font-size:${fontSize}px;color:#fff;line-height:1;user-select:none">${initial}</span>`;
  const editBtn  = showEdit ? `
    <label style="position:absolute;bottom:-2px;right:-4px;width:26px;height:26px;
      background:var(--lime);border-radius:50%;display:flex;align-items:center;
      justify-content:center;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,0.6);z-index:2">
      <input type="file" accept="image/*" onchange="changeProfilePic(this)" style="display:none"/>
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2.5">
        <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/>
        <circle cx="12" cy="13" r="4"/>
      </svg>
    </label>` : '';
  return `
    <div style="position:relative;width:${size}px;height:${size}px;margin:0 auto">
      <!-- outer glow ring -->
      <div style="position:absolute;inset:-6px;border-radius:50%;
        border:2px solid ${t.ring};
        box-shadow:0 0 16px ${t.glow},inset 0 0 8px ${t.glow};
        animation:aviPulse 2.6s ease-in-out infinite"></div>
      <!-- spinning arc -->
      <div style="position:absolute;inset:-6px;border-radius:50%;
        border:2.5px solid transparent;
        border-top-color:${t.ring};border-right-color:${t.ring}55;
        animation:aviSpin 2.8s linear infinite"></div>
      <!-- core -->
      <div style="width:${size}px;height:${size}px;border-radius:50%;
        background:linear-gradient(${t.grad});
        display:flex;align-items:center;justify-content:center;
        overflow:hidden;position:relative;
        box-shadow:0 4px 18px ${t.glow};
        animation:aviBreath 3.8s ease-in-out infinite">
        ${inner}
      </div>
      ${editBtn}
    </div>`;
}

// ── DRAWER ────────────────────────────────────
function openDrawer()  { document.getElementById('drawer').classList.add('open'); document.getElementById('drawerOverlay').classList.add('open'); }
function closeDrawer() { document.getElementById('drawer').classList.remove('open'); document.getElementById('drawerOverlay').classList.remove('open'); }

function renderDrawer() {
  const client = CU ? CLIENTS[CU] : null;
  const name   = isCoach ? 'Coach' : client.short;
  const role   = isCoach ? 'Coach · Admin Access' : `${client.gender === 'male' ? 'Male' : 'Female'} · ${client.w} kg · ${Math.round(client.h)} cm`;
  const goal   = isCoach ? '' : getGoal(CU).toUpperCase();

  // Inject animated avatar into dp-avi-wrap
  const dpWrap = document.querySelector('.dp-avi-wrap');
  if (dpWrap) dpWrap.innerHTML = buildAvi(CU, 72, true);

  document.getElementById('dpName').textContent = name.toUpperCase();
  document.getElementById('dpRole').textContent = role;
  const goalTag = document.getElementById('dpGoalTag');
  goalTag.textContent = isCoach ? '' : `GOAL: ${goal}`;
  goalTag.style.display = isCoach ? 'none' : '';

  document.querySelectorAll('.coach-only').forEach(el => el.classList.toggle('hidden', !isCoach));

  // Hide client-only tabs from coach
  const clientOnlyTabs = ['workout','nutrition','food','anatomy','almanac','supps'];
  clientOnlyTabs.forEach(tab => {
    const btn = document.querySelector(`.dn-btn[data-tab="${tab}"]`);
    if (btn) btn.style.display = isCoach ? 'none' : '';
  });

  // Show change PIN button for clients
  const pinChangeBtn = document.getElementById('dpChangePinBtn');
  if (pinChangeBtn) pinChangeBtn.style.display = CU ? 'flex' : 'none';
}

// ── CHANGE PIN MODAL ──────────────────────────
function openChangePinModal() {
  if (!CU) return;
  // inject modal if not exists
  if (!document.getElementById('changePinModal')) {
    const m = document.createElement('div');
    m.id = 'changePinModal';
    m.style.cssText = `position:fixed;inset:0;background:rgba(0,0,0,.85);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px`;
    m.innerHTML = `
      <div style="background:var(--surface1);border:1.5px solid rgba(255,255,255,.08);border-radius:16px;width:100%;max-width:340px;padding:28px 24px">
        <div style="font-family:var(--fd);font-size:1.4rem;color:#fff;margin-bottom:4px">CHANGE YOUR PIN</div>
        <div style="font-family:var(--fo);font-size:.72rem;color:rgba(255,255,255,.4);letter-spacing:1px;margin-bottom:20px">Your coach can see your PIN in the admin panel.</div>

        <div style="font-family:var(--fo);font-size:.65rem;letter-spacing:2px;color:rgba(255,255,255,.4);margin-bottom:6px">CURRENT PIN</div>
        <div style="display:flex;gap:8px;margin-bottom:16px" id="cpCurDots">
          <div class="pd"></div><div class="pd"></div><div class="pd"></div><div class="pd"></div>
        </div>

        <div style="font-family:var(--fo);font-size:.65rem;letter-spacing:2px;color:rgba(255,255,255,.4);margin-bottom:6px" id="cpNewLbl" class="hidden">NEW PIN</div>
        <div style="display:flex;gap:8px;margin-bottom:16px" id="cpNewDots" class="hidden">
          <div class="pd"></div><div class="pd"></div><div class="pd"></div><div class="pd"></div>
        </div>

        <div style="font-family:var(--fo);font-size:.65rem;letter-spacing:2px;color:rgba(255,255,255,.4);margin-bottom:6px" id="cpConLbl" class="hidden">CONFIRM NEW PIN</div>
        <div style="display:flex;gap:8px;margin-bottom:16px" id="cpConDots" class="hidden">
          <div class="pd"></div><div class="pd"></div><div class="pd"></div><div class="pd"></div>
        </div>

        <div id="cpMsg" style="font-family:var(--fo);font-size:.72rem;min-height:18px;margin-bottom:12px;text-align:center;letter-spacing:1px"></div>

        <div class="numpad">
          ${[1,2,3,4,5,6,7,8,9,'',0,'⌫'].map(n =>
            n === '' ? `<div></div>` :
            n === '⌫' ? `<button class="np-btn del" onclick="cpDel()">⌫</button>` :
            `<button class="np-btn" onclick="cpTap(${n})">${n}</button>`
          ).join('')}
        </div>

        <button onclick="closeChangePinModal()" style="width:100%;margin-top:12px;padding:12px;background:transparent;border:1px solid rgba(255,255,255,.12);border-radius:8px;color:rgba(255,255,255,.4);font-family:var(--fo);font-size:.75rem;letter-spacing:2px;cursor:pointer">CANCEL</button>
      </div>`;
    document.body.appendChild(m);
  }
  cpPhase = 'current'; cpCur = ''; cpNew = ''; cpCon = '';
  document.getElementById('cpMsg').textContent = 'Enter your current PIN first.';
  document.getElementById('cpMsg').style.color = 'rgba(255,255,255,.3)';
  ['cpNewLbl','cpNewDots','cpConLbl','cpConDots'].forEach(id => document.getElementById(id).classList.add('hidden'));
  document.querySelectorAll('#changePinModal .pd').forEach(d => d.classList.remove('on'));
  document.getElementById('changePinModal').style.display = 'flex';
  closeDrawer();
}

function closeChangePinModal() {
  const m = document.getElementById('changePinModal');
  if (m) m.style.display = 'none';
}

let cpPhase = 'current', cpCur = '', cpNew = '', cpCon = '';

function cpTap(n) {
  const map = { current: [cpCur, 'cpCurDots'], new: [cpNew, 'cpNewDots'], confirm: [cpCon, 'cpConDots'] };
  const [buf] = map[cpPhase];
  if (buf.length >= 4) return;
  if (cpPhase === 'current') cpCur += n;
  else if (cpPhase === 'new') cpNew += n;
  else cpCon += n;
  cpUpdateDots();
  if (cpPhase === 'current' && cpCur.length === 4) setTimeout(cpCheckCurrent, 200);
  if (cpPhase === 'new'     && cpNew.length === 4) setTimeout(() => {
    cpPhase = 'confirm';
    document.getElementById('cpConLbl').classList.remove('hidden');
    document.getElementById('cpConDots').classList.remove('hidden');
    cpMsg('Re-enter new PIN to confirm.', 'rgba(255,255,255,.3)');
  }, 200);
  if (cpPhase === 'confirm' && cpCon.length === 4) setTimeout(cpSave, 200);
}

function cpDel() {
  if (cpPhase === 'current') cpCur = cpCur.slice(0,-1);
  else if (cpPhase === 'new') cpNew = cpNew.slice(0,-1);
  else cpCon = cpCon.slice(0,-1);
  cpUpdateDots();
}

function cpUpdateDots() {
  const rows = { current:'cpCurDots', new:'cpNewDots', confirm:'cpConDots' };
  const bufs = { current:cpCur, new:cpNew, confirm:cpCon };
  Object.entries(rows).forEach(([phase, rowId]) => {
    const dots = document.querySelectorAll(`#${rowId} .pd`);
    dots.forEach((d,i) => d.classList.toggle('on', i < bufs[phase].length));
  });
}

function cpMsg(text, color) {
  const el = document.getElementById('cpMsg');
  el.textContent = text; el.style.color = color;
}

function cpCheckCurrent() {
  const savedPin   = S.get(KEYS.pin(CU));
  const defaultPin = CLIENTS[CU]?.pin;
  const correct    = savedPin || defaultPin;
  if (cpCur === correct) {
    cpPhase = 'new';
    document.getElementById('cpNewLbl').classList.remove('hidden');
    document.getElementById('cpNewDots').classList.remove('hidden');
    cpMsg('✅ Correct! Now enter your new PIN.', 'var(--lime)');
  } else {
    cpMsg('❌ Wrong current PIN. Try again.', '#FF3B30');
    cpCur = ''; cpUpdateDots();
  }
}

function cpSave() {
  if (cpNew !== cpCon) {
    cpMsg('❌ PINs don\'t match. Try again.', '#FF3B30');
    cpNew = ''; cpCon = ''; cpPhase = 'new';
    cpUpdateDots();
    return;
  }
  if (cpNew.length !== 4) { cpMsg('PIN must be 4 digits.', '#FF3B30'); return; }
  S.set(KEYS.pin(CU), cpNew);
  if (window.DB) window.DB.setProfile(CU, { pin: cpNew });
  cpMsg('✅ PIN CHANGED SUCCESSFULLY!', 'var(--lime)');
  setTimeout(closeChangePinModal, 1200);
}

function renderTopbar() {
  const t        = aviTheme(CU);
  const savedPic = CU ? S.get(KEYS.avifoto(CU)) : null;
  const initial  = isCoach ? '👑' : (CLIENTS[CU]?.short[0] || 'C');
  const avi      = document.getElementById('tbAvi');
  avi.style.cssText = `
    width:32px;height:32px;border-radius:50%;overflow:hidden;cursor:pointer;
    background:linear-gradient(${t.grad});
    border:2px solid ${t.ring};
    box-shadow:0 0 10px ${t.glow};
    display:flex;align-items:center;justify-content:center;
    animation:aviPulse 2.6s ease-in-out infinite;
    font-family:'Bebas Neue',sans-serif;font-size:0.95rem;color:#fff;
  `;
  avi.innerHTML = savedPic
    ? `<img src="${savedPic}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%"/>`
    : `<span style="font-family:'Bebas Neue',sans-serif;font-size:.95rem;color:#fff">${initial}</span>`;

  const streak = CU ? getStreak(CU) : 0;
  document.getElementById('tbStreak').textContent = CU ? `🔥 ${streak} DAY${streak !== 1 ? 'S' : ''}` : '👑 COACH';
}

function getStreak(id) {
  const attend = S.get(KEYS.attend(id), []);
  if (!attend.length) return 0;
  const sorted = [...new Set(attend)].sort().reverse();
  let streak = 0; let cur = new Date();
  for (const d of sorted) {
    const diff = Math.round((cur - new Date(d)) / 86400000);
    if (diff > 1) break;
    streak++; cur = new Date(d);
  }
  return streak;
}

// Profile pic upload
function changeProfilePic(input) {
  const file = input.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    const data = e.target.result;
    if (CU) {
      S.set(KEYS.avifoto(CU), data);
      if (window.DB) window.DB.setProfile(CU, { avifoto: data });
    }
    renderDrawer(); renderTopbar();
  };
  reader.readAsDataURL(file);
}

// ── NAVIGATION ────────────────────────────────
function goTo(tab) {
  currentTab = tab;
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.dn-btn').forEach(b => b.classList.remove('active'));
  const tabEl = document.getElementById('tab' + tab.charAt(0).toUpperCase() + tab.slice(1));
  if (tabEl) tabEl.classList.add('active');
  const navBtn = document.querySelector(`.dn-btn[data-tab="${tab}"]`);
  if (navBtn) navBtn.classList.add('active');
  closeDrawer();
  window.scrollTo(0,0);
}

// ── LOGOUT ────────────────────────────────────
function doLogout() {
  if (!confirm('Log out?')) return;
  CU = null; isCoach = false;
  showLogin();
}

// ── ANNOUNCEMENT ─────────────────────────────
async function loadAnnouncement() {
  // Try Firestore first, fall back to localStorage
  let ann = S.get(KEYS.ann());
  let ts  = S.get('ann_timestamp') || '';
  if (window.DB) {
    const fsAnn = await window.DB.getAnnouncement();
    if (fsAnn && fsAnn.text) { ann = fsAnn.text; ts = fsAnn.timestamp || ''; }
  }
  const banner = document.getElementById('annBanner');
  if (!banner) return;
  if (ann && !isCoach) {
    banner.innerHTML = `
      <div style="display:flex;gap:12px;align-items:flex-start">
        <div style="font-size:1.4rem;flex-shrink:0">📢</div>
        <div style="flex:1">
          <div style="font-family:var(--fo);font-size:.58rem;letter-spacing:3px;color:var(--lime);margin-bottom:4px">MESSAGE FROM COACH</div>
          <div style="font-family:var(--fo);font-size:.88rem;color:#fff;line-height:1.5">${ann}</div>
          ${ts ? `<div style="font-family:var(--fo);font-size:.62rem;color:rgba(255,255,255,.25);margin-top:6px;letter-spacing:.5px">${ts}</div>` : ''}
        </div>
        <button onclick="dismissAnn()" style="background:none;border:none;color:rgba(255,255,255,.3);font-size:1.1rem;cursor:pointer;padding:0;flex-shrink:0;line-height:1">✕</button>
      </div>`;
    banner.style.cssText = `
      display:block;margin:0 16px 12px;padding:16px;
      background:linear-gradient(135deg,rgba(200,244,0,.06),rgba(200,244,0,.02));
      border:1.5px solid rgba(200,244,0,.25);border-radius:14px;
      box-shadow:0 0 20px rgba(200,244,0,.08);`;
  } else {
    banner.style.display = 'none';
  }
}

function dismissAnn() {
  const banner = document.getElementById('annBanner');
  if (banner) banner.style.display = 'none';
}

function sendAnn() {
  const inp = document.getElementById('annInput');
  const txt = inp ? inp.value.trim() : '';
  if (!txt) return;
  const ts = new Date().toLocaleString('en-PH', {
    weekday:'short', month:'short', day:'numeric',
    hour:'2-digit', minute:'2-digit'
  });
  S.set(KEYS.ann(), txt);
  S.set('ann_timestamp', ts);
  // sync to Firestore so all clients see it
  if (window.DB) window.DB.setAnnouncement({ text: txt, timestamp: ts });
  inp.value = '';
  const btn = document.getElementById('annSendBtn');
  if (btn) {
    const orig = btn.textContent;
    btn.textContent = '✓ SENT!';
    btn.style.background = 'rgba(48,209,88,.15)';
    btn.style.borderColor = 'rgba(48,209,88,.4)';
    btn.style.color = '#30D158';
    setTimeout(() => {
      btn.textContent = orig;
      btn.style.background = '';
      btn.style.borderColor = '';
      btn.style.color = '';
    }, 2000);
  }
  renderAdmin();
}

function clearAnn() {
  S.del(KEYS.ann()); S.del('ann_timestamp');
  if (window.DB) window.DB.setAnnouncement({ text: '', timestamp: '' });
  renderAdmin();
}

// ═══════════════════════════════════════════════
//  HOME TAB
// ═══════════════════════════════════════════════
function renderHome() {
  if (!CU) { renderAdminHomeStub(); return; }
  const client = CLIENTS[CU];
  const d = today();
  const prog = PROGRAM[currentDay];

  // cinematic header
  document.getElementById('hcEyebrow').textContent = `${new Date().toLocaleDateString('en-PH',{weekday:'long',month:'long',day:'numeric'})}`;
  document.getElementById('hcName').textContent    = client.short.toUpperCase();

  // mood chip
  const mood = S.get(KEYS.mood(CU, d));
  const moodObj = mood ? MOOD_OPTIONS.find(m => m.val === mood) : null;
  const chip = document.getElementById('homeMoodChip');
  chip.innerHTML = moodObj
    ? `<div class="home-mood-chip">${moodObj.emoji} <span>${moodObj.label}</span></div>` : '';

  // quote
  const q = QUOTES[new Date().getDate() % QUOTES.length];
  document.getElementById('qcText').textContent   = q.t;
  document.getElementById('qcAuthor').textContent = `— ${q.a}`;

  // streak block
  const streak = getStreak(CU);
  document.getElementById('hcStreakBlock').innerHTML = `
    <div class="hsb-num">${streak}</div>
    <div class="hsb-fire">🔥</div>
    <div class="hsb-lbl">DAY STREAK</div>`;

  // today's workout card
  document.getElementById('twcBadge').textContent = prog.label;
  document.getElementById('twcTitle').textContent = prog.day;
  document.getElementById('twcFocus').textContent = prog.focus;

  // time in/out
  renderTimeInOut(d);

  // stats
  const intake = S.get(KEYS.intake(CU, d), {cal:0});
  document.getElementById('hsCalVal').textContent   = intake.cal || 0;
  document.getElementById('hsWaterVal').textContent = S.get(KEYS.water(CU, d), 0);
  const attend = S.get(KEYS.attend(CU), []);
  const hsAttCard = document.getElementById('hsAttCard');
  const checkedIn = attend.includes(d);
  hsAttCard.classList.toggle('done', checkedIn);
  document.getElementById('hsAttVal').textContent = checkedIn ? 'IN' : '—';

  // pre-workout
  renderPreWorkout(d);
  // water
  renderWater(d);
}

function renderAdminHomeStub() {
  document.getElementById('hcEyebrow').textContent = new Date().toLocaleDateString('en-PH',{weekday:'long',month:'long',day:'numeric'});
  document.getElementById('hcName').textContent = 'COACH';
  document.getElementById('hcStreakBlock').innerHTML = `<div class="hsb-num">👑</div><div class="hsb-lbl">ADMIN</div>`;
  document.getElementById('twcTitle').textContent = 'GO TO ADMIN PANEL';
  document.getElementById('twcBadge').textContent = 'COACH';
  document.getElementById('twcFocus').textContent = 'Track your clients';
  document.getElementById('todayWoCard').onclick = () => goTo('admin');
  const q = QUOTES[new Date().getDate() % QUOTES.length];
  document.getElementById('qcText').textContent   = q.t;
  document.getElementById('qcAuthor').textContent = `— ${q.a}`;
  // Coach sees gym presence too
  setTimeout(injectGPSWidget, 50);
}

function renderTimeInOut(d) {
  const card = document.getElementById('timeInOutCard');
  const tin  = S.get(KEYS.timein(CU, d));
  const tout = S.get(KEYS.timeout(CU, d));
  card.innerHTML = `
    <div style="display:flex;align-items:center;gap:12px;padding:16px">
      <div class="tio-status">
        <div class="tio-time-label">TIME IN</div>
        <div class="tio-time-val">${tin || '—:——'}</div>
      </div>
      <div class="tio-status">
        <div class="tio-time-label">TIME OUT</div>
        <div class="tio-time-val">${tout || '—:——'}</div>
      </div>
      <div class="tio-btns">
        ${!tin ? `<button class="tio-btn in" onclick="doTimeIn()">TIME IN</button>` : ''}
        ${tin && !tout ? `<button class="tio-btn out" onclick="doTimeOut()">TIME OUT</button>` : ''}
      </div>
    </div>`;
}

function doTimeIn() {
  const d = today();
  const now = new Date().toLocaleTimeString('en-PH',{hour:'2-digit',minute:'2-digit'});
  S.set(KEYS.timein(CU, d), now);
  // mark attendance
  const attend = S.get(KEYS.attend(CU), []);
  if (!attend.includes(d)) { attend.push(d); S.set(KEYS.attend(CU), attend); }
  // sync to Firestore
  if (window.DB) {
    window.DB.setDaily(CU, d, 'timein', now);
    window.DB.setProgress(CU, { attend });
  }
  renderTimeInOut(d); renderHome();
  renderGymPresenceWidget();
}

function doTimeOut() {
  const d = today();
  const now = new Date().toLocaleTimeString('en-PH',{hour:'2-digit',minute:'2-digit'});
  S.set(KEYS.timeout(CU, d), now);
  if (window.DB) window.DB.setDaily(CU, d, 'timeout', now);
  renderTimeInOut(d);
}

function renderPreWorkout(d) {
  const mealState = S.get(KEYS.meal(CU, d));
  const creatineTaken = S.get(KEYS.supp(CU,'creatine', d));
  const wheyTaken     = S.get(KEYS.supp(CU,'whey', d));
  if (mealState !== null) {
    document.getElementById('pwcAte').classList.toggle('selected', mealState === true);
    document.getElementById('pwcFast').classList.toggle('selected', mealState === false);
  }
  document.getElementById('sqCreatine').classList.toggle('taken', !!creatineTaken);
  document.getElementById('sqWhey').classList.toggle('taken', !!wheyTaken);
  const notes = [];
  if (mealState === true)  notes.push('✅ You ate before training');
  if (mealState === false) notes.push('⚡ Fasted training today');
  if (creatineTaken) notes.push('🧪 Creatine logged');
  if (wheyTaken)     notes.push('🥛 Whey logged');
  document.getElementById('pwcNote').textContent = notes.join(' · ');
}

function logMeal(ate) {
  const d = today();
  S.set(KEYS.meal(CU, d), ate);
  if (window.DB) window.DB.setDaily(CU, d, 'meal', ate);
  renderPreWorkout(d);
}

function quickSupp(id) {
  const d = today();
  const key = KEYS.supp(CU, id, d);
  const val = !S.get(key);
  S.set(key, val);
  if (window.DB) window.DB.setDaily(CU, d, `supp_${id}`, val);
  renderPreWorkout(d);
}

const WATER_TIPS = [
  'Drink a glass first thing when you wake up.',
  'Keep a bottle at your desk — out of sight, out of mind.',
  'Add lemon or cucumber for flavor without calories.',
  'Drink a glass 30 min before every meal.',
  'Set hourly reminders if you keep forgetting.',
  'Replace one sugary drink a day with water.',
  'Your urine should be pale yellow — that\'s the goal.',
  'Drink more on training days and when it\'s hot.',
  'One more glass! You\'re almost there.',
  'Last one! Great hydration today!',
];

function renderWater(d) {
  const count = S.get(KEYS.water(CU, d), 0);
  document.getElementById('wNum').textContent = count;
  const glasses = document.getElementById('wtGlasses');
  glasses.innerHTML = Array.from({length:10}, (_,i) =>
    `<div class="wg ${i < count ? 'on' : ''}">💧</div>`
  ).join('');
  document.getElementById('wtTip').textContent = WATER_TIPS[Math.min(count, WATER_TIPS.length-1)];
}

function cw(delta) {
  if (!CU) return;
  const d = today();
  const current = S.get(KEYS.water(CU, d), 0);
  const next = Math.max(0, Math.min(10, current + delta));
  S.set(KEYS.water(CU, d), next);
  if (window.DB) window.DB.setDaily(CU, d, 'water', next);
  document.getElementById('hsWaterVal').textContent = next;
  renderWater(d);
}

// ═══════════════════════════════════════════════
//  WORKOUT TAB
// ═══════════════════════════════════════════════
function renderWorkout() {
  // set active day
  document.querySelectorAll('.ds-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.day === currentDay);
  });
  buildDayView(currentDay);
}

function selDay(day) {
  currentDay = day;
  document.querySelectorAll('.ds-btn').forEach(b => b.classList.toggle('active', b.dataset.day === day));
  buildDayView(day);
  // scroll workout tab to top
  document.getElementById('tabWorkout').scrollTop = 0;
}

function buildDayView(day) {
  const prog = PROGRAM[day];
  const restView = document.getElementById('woRestView');
  const exView   = document.getElementById('woExView');
  const wuSection= document.getElementById('warmupSection');
  const hdr      = document.getElementById('woDayHdr');

  if (prog.rest) {
    restView.classList.remove('hidden');
    exView.classList.add('hidden');
    wuSection.classList.add('hidden');
    hdr.innerHTML = `<div class="wdh-label">TODAY</div><div class="wdh-title">${prog.day}</div><div class="wdh-focus">${prog.focus}</div>`;
    renderRestChecks(day);
    return;
  }

  restView.classList.add('hidden');
  exView.classList.remove('hidden');

  // warmup
  const wu = WARMUPS[prog.warmup];
  wuSection.classList.remove('hidden');
  wuSection.innerHTML = `<div class="wu-title">🔥 WARM-UP PROTOCOL</div><div class="wu-items">${wu.map(w=>`<div class="wu-item"><span class="wu-dot">▸</span>${w}</div>`).join('')}</div>`;

  // header
  hdr.innerHTML = `<div class="wdh-label">${prog.label}</div><div class="wdh-title">${prog.day}</div><div class="wdh-focus">${prog.focus}</div><span class="wdh-sets-pill">${prog.sets}</span>`;

  // build ex list (with dead hang prepend if tuesday)
  allExIds = [];
  if (day === 'tuesday' && CU && DEAD_HANG_CLIENTS.includes(CU)) {
    allExIds.push('dead_hang');
  }
  prog.sections.forEach(sec => allExIds.push(...sec.ids));
  if (prog.cardio) allExIds.push('treadmill');

  currentExIdx = 0;
  doneExIds = new Set();
  renderExCard();
  renderWoList(day);
}

function renderExCard() {
  if (!allExIds.length) return;
  const id = allExIds[currentExIdx];
  const ex = EX[id];
  if (!ex) return;

  const d = today();
  const isDone = doneExIds.has(id);

  // progress bar
  const pct = Math.round((doneExIds.size / allExIds.length) * 100);
  document.getElementById('woProgress').style.width = pct + '%';
  document.getElementById('woCounterLbl').textContent = `EXERCISE ${currentExIdx+1} OF ${allExIds.length}`;

  const area = document.getElementById('exCardArea');
  area.innerHTML = `
    <div class="ex-main-card">
      <div class="ex-img-area">
        <img src="${ex.img}" alt="${ex.name}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"/>
        <div class="ex-img-fallback" style="display:none"><div class="ex-fb-emoji">${ex.emoji}</div><div class="ex-fb-txt">${ex.name}</div></div>
      </div>
      <div class="sets-strip">${ex.sets.map(s=>`<div class="set-chip ${s.c}">${s.l} · ${s.r}</div>`).join('')}</div>
      <div class="ex-body">
        <div class="ex-muscle-lbl">${ex.muscle}</div>
        <div class="ex-title">${ex.name}</div>
        <div class="ex-desc">${ex.desc}</div>
        <div class="ex-tips-title">COACHING CUES</div>
        ${ex.tips.map(t=>`<div class="ex-tip-line"><i class="ex-tip-arr">▸</i>${t}</div>`).join('')}
        ${isDone ? `<div class="ex-done-tag">✓ MARKED COMPLETE</div>` : ''}
      </div>
    </div>`;

  // update list highlight
  renderWoList(currentDay);
}

function renderWoList(day) {
  const prog = PROGRAM[day];
  if (prog.rest) return;
  const section = document.getElementById('woListSection');
  let html = '';

  if (day === 'tuesday' && CU && DEAD_HANG_CLIENTS.includes(CU)) {
    html += buildWoListSection('WARM-UP', ['dead_hang']);
  }
  prog.sections.forEach(sec => {
    html += buildWoListSection(sec.n, sec.ids);
  });
  if (prog.cardio) html += buildWoListSection('CARDIO', ['treadmill']);
  section.innerHTML = html;
}

function buildWoListSection(name, ids) {
  return `<div class="wls-title">${name}</div>` +
    ids.map((id, localIdx) => {
      const ex = EX[id];
      if (!ex) return '';
      const globalIdx = allExIds.indexOf(id);
      const isCur  = globalIdx === currentExIdx;
      const isDone = doneExIds.has(id);
      return `<div class="wls-item ${isCur?'cur':''} ${isDone?'done':''}" onclick="jumpToEx(${globalIdx})">
        <div class="wls-num">${globalIdx+1}</div>
        <div><div class="wls-name">${ex.name}</div><div class="wls-sub">${ex.sets.length} sets · ${ex.muscle}</div></div>
        ${isDone ? '<span class="wls-done-ico">✓</span>' : ''}
      </div>`;
    }).join('');
}

function jumpToEx(idx) {
  currentExIdx = idx;
  renderExCard();
}

function prevEx() {
  if (currentExIdx > 0) { currentExIdx--; renderExCard(); }
}

function nextEx() {
  if (currentExIdx < allExIds.length - 1) { currentExIdx++; renderExCard(); }
}

function markDone() {
  const id = allExIds[currentExIdx];
  doneExIds.add(id);
  const d = today();
  S.set(KEYS.done(CU || 'coach', currentDay, d), [...doneExIds]);
  if (doneExIds.size === allExIds.length) {
    showDoneModal();
  } else {
    if (currentExIdx < allExIds.length - 1) { currentExIdx++; }
    renderExCard();
  }
}

function renderRestChecks(day) {
  const d = today();
  const saved = S.get(KEYS.restcheck(CU || 'coach', d), {});
  const container = document.getElementById('restChecks');
  container.innerHTML = REST_CHECKS.map(item => `
    <div class="rest-check-item ${saved[item.k] ? 'done' : ''}" onclick="toggleRestCheck('${item.k}',this)">
      <div class="rci-box">${saved[item.k] ? '✓' : ''}</div>
      <span class="rci-text">${item.emoji} ${item.label}</span>
    </div>`).join('');
}

function toggleRestCheck(k, el) {
  const d = today();
  const saved = S.get(KEYS.restcheck(CU || 'coach', d), {});
  saved[k] = !saved[k];
  S.set(KEYS.restcheck(CU || 'coach', d), saved);
  el.classList.toggle('done', !!saved[k]);
  el.querySelector('.rci-box').textContent = saved[k] ? '✓' : '';
}

// Done modal
function showDoneModal() {
  const streak = CU ? getStreak(CU) : 0;
  document.getElementById('dmcSub').textContent  = `${PROGRAM[currentDay].day} — All exercises complete!`;
  document.getElementById('dmcStreak').textContent = CU ? `🔥 ${streak} day streak` : '';
  document.getElementById('doneModal').classList.add('open');
}
function closeDoneModal() { document.getElementById('doneModal').classList.remove('open'); }

// Timers
function toggleTimer(type) {
  if (type === 'set') {
    setTimerOn = !setTimerOn;
    if (setTimerOn) {
      setTimerVal = 120;
      setTimerInt = setInterval(() => {
        setTimerVal--;
        const m = String(Math.floor(setTimerVal/60)).padStart(2,'0');
        const s = String(setTimerVal%60).padStart(2,'0');
        document.getElementById('setTimerDisp').textContent = `${m}:${s}`;
        document.getElementById('setTimerDisp').classList.toggle('go', setTimerVal <= 10);
        if (setTimerVal <= 0) { clearInterval(setTimerInt); setTimerOn = false; document.getElementById('setTimerBtn').textContent = '▶ START'; }
      }, 1000);
      document.getElementById('setTimerBtn').textContent = '■ STOP';
    } else {
      clearInterval(setTimerInt);
      setTimerVal = 120;
      document.getElementById('setTimerDisp').textContent = '2:00';
      document.getElementById('setTimerDisp').classList.remove('go');
      document.getElementById('setTimerBtn').textContent = '▶ START';
    }
  } else {
    exTimerOn = !exTimerOn;
    if (exTimerOn) {
      exTimerVal = 300;
      exTimerInt = setInterval(() => {
        exTimerVal--;
        const m = String(Math.floor(exTimerVal/60)).padStart(2,'0');
        const s = String(exTimerVal%60).padStart(2,'0');
        document.getElementById('exTimerDisp').textContent = `${m}:${s}`;
        document.getElementById('exTimerDisp').classList.toggle('go', exTimerVal <= 15);
        if (exTimerVal <= 0) { clearInterval(exTimerInt); exTimerOn = false; document.getElementById('exTimerBtn').textContent = '▶ START'; }
      }, 1000);
      document.getElementById('exTimerBtn').textContent = '■ STOP';
    } else {
      clearInterval(exTimerInt);
      exTimerVal = 300;
      document.getElementById('exTimerDisp').textContent = '5:00';
      document.getElementById('exTimerDisp').classList.remove('go');
      document.getElementById('exTimerBtn').textContent = '▶ START';
    }
  }
}

// ═══════════════════════════════════════════════
//  NUTRITION TAB
// ═══════════════════════════════════════════════
function renderNutrition() {
  if (!CU) return;
  const d = today();
  const macros = getMacros(CU);
  const goal   = getGoal(CU);
  const intake = S.get(KEYS.intake(CU, d), {cal:0,protein:0,fat:0,carbs:0});

  document.getElementById('nutriDate').textContent = new Date().toLocaleDateString('en-PH',{weekday:'long',month:'long',day:'numeric'});

  // goal chips
  const chips = document.getElementById('goalChips');
  chips.innerHTML = ['cut','maintain','bulk'].map(g =>
    `<button class="goal-chip ${g} ${goal===g?'active':''}" onclick="setGoal('${g}')">${g.toUpperCase()}</button>`
  ).join('');

  // macro summary
  const calPct = Math.min(100, Math.round((intake.cal / macros.calories) * 100));
  document.getElementById('macroSummary').innerHTML = `
    <div class="ms-cal-row">
      <div><div class="ms-cal-big">${intake.cal}</div><div class="ms-cal-tgt">/ ${macros.calories} kcal target</div></div>
      <div class="ms-cal-rem">${Math.max(0, macros.calories - intake.cal)} remaining</div>
    </div>
    <div class="ms-macros">
      <div class="ms-mac"><div class="ms-mac-val" style="color:#30D158">${intake.protein}g</div><div class="ms-mac-lbl">Protein</div><div class="ms-mac-bar"><div class="ms-mac-fill" style="background:#30D158;width:${Math.min(100,(intake.protein/macros.protein)*100)}%"></div></div></div>
      <div class="ms-mac"><div class="ms-mac-val" style="color:#0A84FF">${intake.carbs}g</div><div class="ms-mac-lbl">Carbs</div><div class="ms-mac-bar"><div class="ms-mac-fill" style="background:#0A84FF;width:${Math.min(100,(intake.carbs/macros.carbs)*100)}%"></div></div></div>
      <div class="ms-mac"><div class="ms-mac-val" style="color:#FF9500">${intake.fat}g</div><div class="ms-mac-lbl">Fat</div><div class="ms-mac-bar"><div class="ms-mac-fill" style="background:#FF9500;width:${Math.min(100,(intake.fat/macros.fat)*100)}%"></div></div></div>
    </div>`;

  // log card
  document.getElementById('nutriLogCard').innerHTML = `
    ${[
      {k:'cal',l:'Calories',placeholder:'0',unit:'kcal',color:'#C8F400'},
      {k:'protein',l:'Protein',placeholder:'0',unit:'g',color:'#30D158'},
      {k:'carbs',l:'Carbs',placeholder:'0',unit:'g',color:'#0A84FF'},
      {k:'fat',l:'Fat',placeholder:'0',unit:'g',color:'#FF9500'},
    ].map(f => `
      <div class="nl-row">
        <div class="nl-badge" style="background:${f.color}20;color:${f.color};font-family:var(--fd)">${f.l[0]}</div>
        <div class="nl-f"><label>${f.l.toUpperCase()}</label><input type="number" id="nl_${f.k}" placeholder="${intake[f.k]||f.placeholder}" onchange="updateIntake()"/></div>
        <span class="nl-unit">${f.unit}</span>
      </div>`).join('')}`;

  // breakdown
  document.getElementById('macroBreakdown').innerHTML = [
    {name:'Protein',val:intake.protein,target:macros.protein,color:'#30D158',unit:'g'},
    {name:'Carbohydrates',val:intake.carbs,target:macros.carbs,color:'#0A84FF',unit:'g'},
    {name:'Fat',val:intake.fat,target:macros.fat,color:'#FF9500',unit:'g'},
  ].map(m => `
    <div class="mb-row">
      <div class="mb-top"><span class="mb-name">${m.name}</span><span class="mb-val" style="color:${m.color}">${m.val}${m.unit} / ${m.target}${m.unit}</span></div>
      <div class="mb-bar"><div class="mb-fill" style="background:${m.color};width:${Math.min(100,(m.val/m.target)*100)}%"></div></div>
    </div>`).join('');
}

function updateIntake() {
  const d = today();
  const intake = S.get(KEYS.intake(CU, d), {cal:0,protein:0,fat:0,carbs:0});
  ['cal','protein','carbs','fat'].forEach(k => {
    const el = document.getElementById('nl_'+k);
    if (el && el.value) intake[k] = parseFloat(el.value) || 0;
  });
  S.set(KEYS.intake(CU, d), intake);
  if (window.DB) window.DB.setDaily(CU, d, 'intake', intake);
  renderNutrition();
  document.getElementById('hsCalVal').textContent = intake.cal;
}

function setGoal(g) {
  if (!CU) return;
  S.set(KEYS.goal(CU), g);
  if (window.DB) window.DB.setProfile(CU, { goal: g });
  renderNutrition();
  renderDrawer();
}

// ═══════════════════════════════════════════════
//  FOOD GUIDE TAB
// ═══════════════════════════════════════════════
const FOOD_DB = {
  protein: [
    {name:'Chicken Breast',  cal:'165/100g', macro:'31g P · 3.6g F', tags:['protein','low-fat'], emoji:'🍗', img:'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=400&q=80'},
    {name:'Whole Eggs',      cal:'155/100g', macro:'13g P · 11g F',  tags:['protein','fat'],     emoji:'🥚', img:'https://images.unsplash.com/photo-1582169296194-e4d644c48063?w=400&q=80'},
    {name:'Canned Tuna',     cal:'116/100g', macro:'26g P · 1g F',   tags:['protein','low-fat'], emoji:'🐟', img:'https://images.unsplash.com/photo-1534482421-64566f976cfa?w=400&q=80'},
    {name:'Salmon',          cal:'208/100g', macro:'20g P · 13g F',  tags:['protein','fat'],     emoji:'🐟', img:'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400&q=80'},
    {name:'Greek Yogurt',    cal:'59/100g',  macro:'10g P · 0.4g F', tags:['protein','low-fat'], emoji:'🥛', img:'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400&q=80'},
    {name:'Turkey Breast',   cal:'135/100g', macro:'30g P · 1g F',   tags:['protein','low-fat'], emoji:'🍗', img:'https://images.unsplash.com/photo-1606728035253-49e8a23146de?w=400&q=80'},
  ],
  carbs: [
    {name:'White Rice',      cal:'130/100g', macro:'28g C · 2.7g P', tags:['carbs'],          emoji:'🍚', img:'https://images.unsplash.com/photo-1536304993881-ff86e0c9c09f?w=400&q=80'},
    {name:'Sweet Potato',    cal:'86/100g',  macro:'20g C · 1.6g P', tags:['carbs','veggies'],emoji:'🍠', img:'https://images.unsplash.com/photo-1596097635121-14b38c5ce4a6?w=400&q=80'},
    {name:'Oats',            cal:'389/100g', macro:'66g C · 17g P',  tags:['carbs','protein'],emoji:'🥣', img:'https://images.unsplash.com/photo-1517673408627-35b25f66a9e4?w=400&q=80'},
    {name:'Banana',          cal:'89/100g',  macro:'23g C · 1.1g P', tags:['carbs','fruits'], emoji:'🍌', img:'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400&q=80'},
    {name:'Brown Rice',      cal:'112/100g', macro:'23g C · 2.6g P', tags:['carbs'],          emoji:'🍚', img:'https://images.unsplash.com/photo-1568347877321-f8935c7dc5a6?w=400&q=80'},
    {name:'Quinoa',          cal:'120/100g', macro:'21g C · 4g P',   tags:['carbs','protein'],emoji:'🌾', img:'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400&q=80'},
  ],
  fats: [
    {name:'Avocado',         cal:'160/100g', macro:'15g F · 2g P',   tags:['fat'],           emoji:'🥑', img:'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=400&q=80'},
    {name:'Almonds',         cal:'579/100g', macro:'50g F · 21g P',  tags:['fat','protein'], emoji:'🌰', img:'https://images.unsplash.com/photo-1574570173583-e0c3c0088982?w=400&q=80'},
    {name:'Peanut Butter',   cal:'588/100g', macro:'50g F · 25g P',  tags:['fat','protein'], emoji:'🥜', img:'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80'},
    {name:'Olive Oil',       cal:'884/100g', macro:'100g F · 0g P',  tags:['fat'],           emoji:'🫙', img:'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400&q=80'},
    {name:'Walnuts',         cal:'654/100g', macro:'65g F · 15g P',  tags:['fat','protein'], emoji:'🌰', img:'https://images.unsplash.com/photo-1574570173583-e0c3c0088982?w=400&q=80'},
    {name:'Chia Seeds',      cal:'486/100g', macro:'31g F · 17g P',  tags:['fat','protein'], emoji:'🌱', img:'https://images.unsplash.com/photo-1535185384036-28bbc8035f28?w=400&q=80'},
  ],
  veggies: [
    {name:'Broccoli',        cal:'34/100g',  macro:'2.8g P · 7g C',  tags:['veggies','low-cal'],emoji:'🥦', img:'https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=400&q=80'},
    {name:'Spinach',         cal:'23/100g',  macro:'2.9g P · 3.6g C',tags:['veggies','low-cal'],emoji:'🥬', img:'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&q=80'},
    {name:'Carrots',         cal:'41/100g',  macro:'1g P · 10g C',   tags:['veggies','low-cal'],emoji:'🥕', img:'https://images.unsplash.com/photo-1447175008436-054170c2e979?w=400&q=80'},
    {name:'Bell Pepper',     cal:'31/100g',  macro:'1g P · 6g C',    tags:['veggies','low-cal'],emoji:'🫑', img:'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=400&q=80'},
    {name:'Lentils',         cal:'116/100g', macro:'9g P · 20g C',   tags:['protein','carbs'],  emoji:'🫘', img:'https://images.unsplash.com/photo-1515543904379-3d757afe72e4?w=400&q=80'},
    {name:'Tofu',            cal:'76/100g',  macro:'8g P · 2g F',    tags:['protein'],           emoji:'🫕', img:'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80'},
  ],
};
const TAG_COLORS = { protein:'#30D158', carbs:'#0A84FF', fat:'#FF9500', 'low-fat':'rgba(255,255,255,0.2)', 'low-cal':'rgba(255,255,255,0.2)', veggies:'#C8F400', fruits:'#FF3B30' };

let foodView = 'macro';
function switchFoodView(v, btn) {
  foodView = v;
  document.querySelectorAll('#tabFood .ft-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderFood();
}

function renderFood() {
  const cont = document.getElementById('foodContent');
  if (foodView === 'macro') {
    cont.innerHTML = [
      {key:'protein',title:'HIGH PROTEIN FOODS',sub:'Build and preserve muscle'},
      {key:'carbs',  title:'QUALITY CARBS',      sub:'Energy without the crash'},
      {key:'fats',   title:'HEALTHY FATS',        sub:'Hormones, brain, recovery'},
      {key:'veggies',title:'VEGETABLES & LEGUMES',sub:'Micronutrients and fiber'},
    ].map(section => `
      <div class="food-section-hdr"><div class="fsh-title">${section.title}</div><div class="fsh-sub">${section.sub}</div></div>
      <div class="food-grid">${(FOOD_DB[section.key]||[]).map(f => foodCard(f)).join('')}</div>`
    ).join('');
  } else {
    const allFoods = Object.values(FOOD_DB).flat();
    const types = { Meat:'🥩', Dairy:'🥛', Grains:'🌾', Vegetables:'🥦', Fruits:'🍎' };
    cont.innerHTML = Object.entries(types).map(([type, ico]) => {
      const filtered = allFoods.filter(f => f.tags.some(t => ['protein','carbs','fat','veggies','fruits'].includes(t)));
      return `<div class="food-section-hdr"><div class="fsh-title">${ico} ${type.toUpperCase()}</div></div>
              <div class="food-grid">${filtered.slice(0,4).map(f => foodCard(f)).join('')}</div>`;
    }).join('');
  }
}

function foodCard(f) {
  return `<div class="food-item">
    <img class="fi-img" src="${f.img}" alt="${f.name}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"/>
    <div class="fi-img-ph" style="display:none">${f.emoji}</div>
    <div class="fi-body">
      <div class="fi-name">${f.name}</div>
      <div class="fi-meta">${f.cal} kcal · ${f.macro}</div>
      <div class="fi-tags">${f.tags.map(t=>`<span class="fi-tag" style="background:${TAG_COLORS[t]||'rgba(255,255,255,0.1)'}20;color:${TAG_COLORS[t]||'rgba(255,255,255,0.4)'};border:1px solid ${TAG_COLORS[t]||'rgba(255,255,255,0.1)'}40">${t.toUpperCase()}</span>`).join('')}</div>
    </div>
  </div>`;
}

// ═══════════════════════════════════════════════
//  ALMANAC TAB
// ═══════════════════════════════════════════════
const MUSCLE_GROUPS = ['Chest','Back','Shoulders','Biceps','Triceps','Legs','Core','Traps','Forearms','Neck'];
let almanacView = 'muscle';

function switchAlmanacView(v, btn) {
  almanacView = v;
  document.querySelectorAll('#tabAlmanac .ft-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderAlmanac();
}

function renderAlmanac() {
  const cont = document.getElementById('almanacContent');
  if (almanacView === 'muscle') {
    cont.innerHTML = MUSCLE_GROUPS.map(group => {
      const exs = Object.values(EX).filter(e => e.muscle && e.muscle.toLowerCase().includes(group.toLowerCase()));
      if (!exs.length) return '';
      return `<div class="alm-section-hdr">
          <div class="ash-icon">${groupEmoji(group)}</div>
          <div class="ash-title">${group.toUpperCase()}</div>
          <div class="ash-count">${exs.length} exercises</div>
        </div>
        ${exs.map(e => almanacItem(e)).join('')}`;
    }).join('');
  } else {
    const equipTypes = ['Barbell','Dumbbell','Cable','Machine','Bodyweight'];
    cont.innerHTML = equipTypes.map(equip => {
      const exs = Object.values(EX).filter(e => e.name && (e.muscle || '').length > 0);
      return `<div class="alm-section-hdr">
          <div class="ash-icon">🏋️</div>
          <div class="ash-title">${equip.toUpperCase()}</div>
          <div class="ash-count">${exs.slice(0,3).length} exercises</div>
        </div>
        ${exs.slice(0,3).map(e => almanacItem(e)).join('')}`;
    }).join('');
  }
}

function groupEmoji(g) {
  return {Chest:'🫁',Back:'🦋',Shoulders:'🏔️',Biceps:'💪',Triceps:'💪',Legs:'🦵',Core:'🎯',Traps:'🏔️',Forearms:'🤜',Neck:'🦒'}[g] || '💪';
}

function almanacItem(e) {
  return `<div class="alm-item" onclick="openExModal('${Object.keys(EX).find(k => EX[k] === e)}')">
    <img class="alm-img" src="${e.img}" alt="${e.name}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"/>
    <div class="alm-img-ph" style="display:none">${e.emoji}</div>
    <div class="alm-info">
      <div class="alm-name">${e.name}</div>
      <div class="alm-sub">${e.muscle}</div>
    </div>
    <div class="alm-arr">›</div>
  </div>`;
}

// ═══════════════════════════════════════════════
//  ANATOMY TAB — Realistic SVG Body
// ═══════════════════════════════════════════════
const ANATOMY_MUSCLES = {
  front: [
    { id:'pec',         name:'Pectorals',      sub:'Upper, Mid & Lower Chest',        color:'#ef4444', exs:['incline_db','flat_barbell','decline_dips','cable_fly','pec_deck'],
      path:'M 108,118 C 100,110 88,108 80,112 C 72,116 68,124 70,132 C 72,140 80,148 92,150 C 100,152 112,150 118,144 C 122,138 122,128 118,122 Z M 152,118 C 160,110 172,108 180,112 C 188,116 192,124 190,132 C 188,140 180,148 168,150 C 160,152 148,150 142,144 C 138,138 138,128 142,122 Z' },
    { id:'front_delt',  name:'Front Delts',    sub:'Anterior Deltoid',                color:'#f97316', exs:['db_press','smith_press','cable_single_raise'],
      path:'M 70,104 C 62,100 56,104 54,112 C 52,120 56,130 64,134 C 72,138 80,134 82,126 C 84,118 80,108 70,104 Z M 190,104 C 198,100 204,104 206,112 C 208,120 204,130 196,134 C 188,138 180,134 178,126 C 176,118 180,108 190,104 Z' },
    { id:'biceps',      name:'Biceps',         sub:'Long Head & Short Head',          color:'#3b82f6', exs:['concentration_curl','cable_curl','cross_body_hammer'],
      path:'M 56,148 C 50,148 46,154 46,162 C 46,174 48,186 54,194 C 60,202 68,204 72,200 C 76,196 76,184 74,172 C 72,160 66,148 56,148 Z M 204,148 C 210,148 214,154 214,162 C 214,174 212,186 206,194 C 200,202 192,204 188,200 C 184,196 184,184 186,172 C 188,160 194,148 204,148 Z' },
    { id:'forearm_front',name:'Forearms',      sub:'Flexors & Extensors',             color:'#8b5cf6', exs:['wrist_pronate','wrist_supinate'],
      path:'M 50,202 C 44,202 40,208 40,218 C 40,232 44,248 50,256 C 54,262 60,264 64,260 C 68,254 68,240 66,226 C 64,212 58,202 50,202 Z M 210,202 C 216,202 220,208 220,218 C 220,232 216,248 210,256 C 206,262 200,264 196,260 C 192,254 192,240 194,226 C 196,212 202,202 210,202 Z' },
    { id:'abs',         name:'Abs',            sub:'Rectus Abdominis · 6-Pack',       color:'#22c55e', exs:['cable_crunch','plank'],
      path:'M 112,160 L 148,160 L 150,176 L 148,192 L 130,196 L 112,192 L 110,176 Z M 114,200 L 146,200 L 148,214 L 146,228 L 130,232 L 114,228 L 112,214 Z M 116,236 L 144,236 L 146,248 L 130,254 L 114,248 Z' },
    { id:'oblique',     name:'Obliques',       sub:'Internal & External Obliques',    color:'#eab308', exs:['dumbbell_side_bend'],
      path:'M 100,166 C 94,170 90,178 88,188 C 86,198 88,210 94,216 C 100,220 108,218 112,210 C 108,196 106,180 108,168 Z M 160,166 C 166,170 170,178 172,188 C 174,198 172,210 166,216 C 160,220 152,218 148,210 C 152,196 154,180 152,168 Z' },
    { id:'quad',        name:'Quadriceps',     sub:'Rectus Femoris + Vastus Group',   color:'#06b6d4', exs:['barbell_squat','leg_extension','bulgarian_squat'],
      path:'M 104,276 C 96,278 90,286 88,298 C 86,314 88,334 92,350 C 96,364 104,374 112,374 C 120,374 126,364 128,350 C 130,336 128,314 124,298 C 120,284 112,274 104,276 Z M 156,276 C 164,278 170,286 172,298 C 174,314 172,334 168,350 C 164,364 156,374 148,374 C 140,374 134,364 132,350 C 130,336 132,314 136,298 C 140,284 148,274 156,276 Z' },
    { id:'hip_flex',    name:'Hip Flexors',    sub:'Iliopsoas · Leg Drive',           color:'#f43f5e', exs:['barbell_squat','hip_thrust'],
      path:'M 110,254 C 102,254 96,258 94,264 C 92,270 94,278 100,280 C 108,282 120,280 128,276 C 130,270 128,262 122,258 C 118,254 114,254 110,254 Z M 150,254 C 158,254 164,258 166,264 C 168,270 166,278 160,280 C 152,282 140,280 132,276 C 130,270 132,262 138,258 C 142,254 146,254 150,254 Z' },
    { id:'calf_front',  name:'Calves',         sub:'Tibialis Anterior',               color:'#84cc16', exs:['calf_raises'],
      path:'M 96,380 C 90,382 86,390 86,402 C 86,416 90,432 96,440 C 100,446 108,448 112,444 C 116,438 116,422 114,408 C 112,394 106,378 96,380 Z M 164,380 C 170,382 174,390 174,402 C 174,416 170,432 164,440 C 160,446 152,448 148,444 C 144,438 144,422 146,408 C 148,394 154,378 164,380 Z' },
  ],
  back: [
    { id:'trap',        name:'Trapezius',      sub:'Upper, Mid & Lower Traps',        color:'#f97316', exs:['smith_shrug','deadlift'],
      path:'M 104,84 C 96,80 88,82 84,88 C 80,96 82,108 88,116 C 96,124 108,126 118,122 C 124,118 126,110 122,102 Z M 156,84 C 164,80 172,82 176,88 C 180,96 178,108 172,116 C 164,124 152,126 142,122 C 136,118 134,110 138,102 Z M 118,80 L 142,80 L 144,96 L 130,102 L 116,96 Z' },
    { id:'rear_delt',   name:'Rear Delts',     sub:'Posterior Deltoid',               color:'#a855f7', exs:['rear_delt_mach','rear_delt_fri'],
      path:'M 72,100 C 62,96 54,100 52,110 C 50,120 54,132 62,136 C 70,140 80,136 82,128 C 84,118 80,104 72,100 Z M 188,100 C 198,96 206,100 208,110 C 210,120 206,132 198,136 C 190,140 180,136 178,128 C 176,118 180,104 188,100 Z' },
    { id:'lats',        name:'Lats',           sub:'Latissimus Dorsi · Width & Thickness', color:'#3b82f6', exs:['pullups','lat_pulldown','lat_pulldown_fri'],
      path:'M 84,128 C 74,132 68,142 68,154 C 68,168 72,180 80,186 C 90,192 104,190 110,182 C 116,174 116,160 112,148 C 108,136 96,124 84,128 Z M 176,128 C 186,132 192,142 192,154 C 192,168 188,180 180,186 C 170,192 156,190 150,182 C 144,174 144,160 148,148 C 152,136 164,124 176,128 Z' },
    { id:'mid_back',    name:'Mid Back',       sub:'Rhomboids · Retraction',          color:'#06b6d4', exs:['close_grip_row','lat_pulldown'],
      path:'M 110,140 C 104,138 98,142 96,150 C 94,158 96,168 102,172 C 110,176 122,174 128,168 C 132,162 130,152 126,146 Z M 150,140 C 156,138 162,142 164,150 C 166,158 164,168 158,172 C 150,176 138,174 132,168 C 128,162 130,152 134,146 Z' },
    { id:'triceps',     name:'Triceps',        sub:'Long, Lateral & Medial Head',     color:'#ef4444', exs:['tri_rope','db_overhead_tri','skull_crusher'],
      path:'M 58,144 C 50,144 46,152 46,162 C 46,174 50,186 56,194 C 62,202 70,202 74,196 C 78,190 76,176 72,164 C 68,152 64,144 58,144 Z M 202,144 C 210,144 214,152 214,162 C 214,174 210,186 204,194 C 198,202 190,202 186,196 C 182,190 184,176 188,164 C 192,152 196,144 202,144 Z' },
    { id:'forearm_back',name:'Forearms',       sub:'Extensors · Grip Strength',       color:'#8b5cf6', exs:['wrist_pronate','wrist_supinate'],
      path:'M 48,202 C 42,202 38,210 38,220 C 38,234 42,250 48,258 C 52,264 58,264 62,260 C 66,254 66,238 64,224 C 62,210 56,202 48,202 Z M 212,202 C 218,202 222,210 222,220 C 222,234 218,250 212,258 C 208,264 202,264 198,260 C 194,254 194,238 196,224 C 198,210 204,202 212,202 Z' },
    { id:'glute',       name:'Glutes',         sub:'Gluteus Maximus, Medius & Minimus', color:'#f43f5e', exs:['hip_thrust','barbell_squat'],
      path:'M 96,256 C 86,256 80,264 80,274 C 80,288 86,302 96,308 C 106,314 118,312 124,304 C 130,296 130,280 124,270 C 118,260 106,256 96,256 Z M 164,256 C 174,256 180,264 180,274 C 180,288 174,302 164,308 C 154,314 142,312 136,304 C 130,296 130,280 136,270 C 142,260 154,256 164,256 Z' },
    { id:'hamstring',   name:'Hamstrings',     sub:'Biceps Femoris · Semitendinosus', color:'#22c55e', exs:['leg_curl','deadlift'],
      path:'M 100,316 C 92,318 86,328 86,340 C 86,356 90,374 96,386 C 102,396 110,400 116,396 C 122,390 124,374 122,358 C 120,342 114,314 100,316 Z M 160,316 C 168,318 174,328 174,340 C 174,356 170,374 164,386 C 158,396 150,400 144,396 C 138,390 136,374 138,358 C 140,342 146,314 160,316 Z' },
    { id:'calf_back',   name:'Calves',         sub:'Gastrocnemius & Soleus',          color:'#84cc16', exs:['calf_raises'],
      path:'M 94,402 C 86,404 82,414 82,426 C 82,440 86,456 94,464 C 100,470 108,470 112,464 C 116,458 116,440 114,426 C 112,412 104,400 94,402 Z M 166,402 C 174,404 178,414 178,426 C 178,440 174,456 166,464 C 160,470 152,470 148,464 C 144,458 144,440 146,426 C 148,412 156,400 166,402 Z' },
  ],
};

let anatomyView    = 'front';
let selectedMuscle = null;

function switchAnatomyView(view, btn) {
  anatomyView    = view;
  selectedMuscle = null;
  document.querySelectorAll('#tabAnatomy .ft-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderAnatomySVG();
  document.getElementById('anatomyDetail').style.display = 'none';
}

// Realistic human body paths (front + back) drawn with SVG cubic beziers
function buildRealisticBody(view) {
  const skin  = '#2a2a2a';
  const edge  = '#444';
  const lw    = '1.2';

  if (view === 'front') return `
    <!-- HEAD -->
    <ellipse cx="130" cy="46" rx="24" ry="28" fill="${skin}" stroke="${edge}" stroke-width="${lw}"/>
    <!-- neck -->
    <path d="M 120,70 C 118,76 118,82 122,86 L 138,86 C 142,82 142,76 140,70 Z" fill="${skin}" stroke="${edge}" stroke-width="${lw}"/>
    <!-- TORSO -->
    <path d="M 86,86 C 74,90 66,100 64,114 C 62,130 64,150 68,164 C 72,178 78,190 86,198 C 94,206 108,210 130,210 C 152,210 166,206 174,198 C 182,190 188,178 192,164 C 196,150 198,130 196,114 C 194,100 186,90 174,86 C 162,82 148,80 130,80 C 112,80 98,82 86,86 Z" fill="${skin}" stroke="${edge}" stroke-width="${lw}"/>
    <!-- clavicles -->
    <path d="M 122,86 C 110,88 98,92 88,98" fill="none" stroke="${edge}" stroke-width="1" opacity="0.6"/>
    <path d="M 138,86 C 150,88 162,92 172,98" fill="none" stroke="${edge}" stroke-width="1" opacity="0.6"/>
    <!-- PELVIS / HIPS -->
    <path d="M 90,208 C 80,212 74,222 74,234 C 74,248 80,260 90,264 C 102,268 118,268 130,268 C 142,268 158,268 170,264 C 180,260 186,248 186,234 C 186,222 180,212 170,208 Z" fill="${skin}" stroke="${edge}" stroke-width="${lw}"/>
    <!-- LEFT ARM upper -->
    <path d="M 68,96 C 58,98 50,106 48,118 C 46,130 48,146 54,158 C 60,168 70,172 78,168 C 86,164 88,150 86,136 C 84,122 78,100 68,96 Z" fill="${skin}" stroke="${edge}" stroke-width="${lw}"/>
    <!-- RIGHT ARM upper -->
    <path d="M 192,96 C 202,98 210,106 212,118 C 214,130 212,146 206,158 C 200,168 190,172 182,168 C 174,164 172,150 174,136 C 176,122 182,100 192,96 Z" fill="${skin}" stroke="${edge}" stroke-width="${lw}"/>
    <!-- LEFT FOREARM -->
    <path d="M 50,162 C 42,164 36,174 36,186 C 36,202 40,220 48,232 C 54,242 62,246 68,242 C 74,238 76,224 74,210 C 72,196 64,162 50,162 Z" fill="${skin}" stroke="${edge}" stroke-width="${lw}"/>
    <!-- RIGHT FOREARM -->
    <path d="M 210,162 C 218,164 224,174 224,186 C 224,202 220,220 212,232 C 206,242 198,246 192,242 C 186,238 184,224 186,210 C 188,196 196,162 210,162 Z" fill="${skin}" stroke="${edge}" stroke-width="${lw}"/>
    <!-- LEFT HAND -->
    <ellipse cx="52" cy="246" rx="10" ry="14" fill="${skin}" stroke="${edge}" stroke-width="${lw}"/>
    <!-- RIGHT HAND -->
    <ellipse cx="208" cy="246" rx="10" ry="14" fill="${skin}" stroke="${edge}" stroke-width="${lw}"/>
    <!-- LEFT THIGH -->
    <path d="M 90,264 C 80,266 74,278 72,292 C 70,310 72,334 78,352 C 84,368 94,378 104,376 C 114,374 120,362 122,346 C 124,330 122,306 116,288 C 110,272 100,262 90,264 Z" fill="${skin}" stroke="${edge}" stroke-width="${lw}"/>
    <!-- RIGHT THIGH -->
    <path d="M 170,264 C 180,266 186,278 188,292 C 190,310 188,334 182,352 C 176,368 166,378 156,376 C 146,374 140,362 138,346 C 136,330 138,306 144,288 C 150,272 160,262 170,264 Z" fill="${skin}" stroke="${edge}" stroke-width="${lw}"/>
    <!-- LEFT SHIN -->
    <path d="M 78,376 C 70,380 66,394 66,410 C 66,428 70,448 78,460 C 84,470 92,474 98,470 C 104,466 106,450 104,434 C 102,418 96,380 78,376 Z" fill="${skin}" stroke="${edge}" stroke-width="${lw}"/>
    <!-- RIGHT SHIN -->
    <path d="M 182,376 C 190,380 194,394 194,410 C 194,428 190,448 182,460 C 176,470 168,474 162,470 C 156,466 154,450 156,434 C 158,418 164,380 182,376 Z" fill="${skin}" stroke="${edge}" stroke-width="${lw}"/>
    <!-- LEFT FOOT -->
    <path d="M 64,466 C 58,468 54,472 54,478 C 54,484 60,488 70,488 C 80,488 88,486 90,480 C 92,474 88,468 80,466 Z" fill="${skin}" stroke="${edge}" stroke-width="${lw}"/>
    <!-- RIGHT FOOT -->
    <path d="M 196,466 C 202,468 206,472 206,478 C 206,484 200,488 190,488 C 180,488 172,486 170,480 C 168,474 172,468 180,466 Z" fill="${skin}" stroke="${edge}" stroke-width="${lw}"/>
    <!-- ab line detail -->
    <line x1="130" y1="160" x2="130" y2="250" stroke="${edge}" stroke-width="0.8" opacity="0.5"/>
    <line x1="112" y1="176" x2="148" y2="176" stroke="${edge}" stroke-width="0.8" opacity="0.4"/>
    <line x1="112" y1="196" x2="148" y2="196" stroke="${edge}" stroke-width="0.8" opacity="0.4"/>
    <line x1="114" y1="216" x2="146" y2="216" stroke="${edge}" stroke-width="0.8" opacity="0.4"/>
  `;

  return `
    <!-- HEAD back -->
    <ellipse cx="130" cy="46" rx="24" ry="28" fill="${skin}" stroke="${edge}" stroke-width="${lw}"/>
    <!-- neck -->
    <path d="M 120,70 C 118,76 118,82 122,86 L 138,86 C 142,82 142,76 140,70 Z" fill="${skin}" stroke="${edge}" stroke-width="${lw}"/>
    <!-- TORSO back -->
    <path d="M 86,86 C 74,90 66,102 64,116 C 62,132 64,154 68,168 C 72,182 80,194 90,200 C 100,206 114,210 130,210 C 146,210 160,206 170,200 C 180,194 188,182 192,168 C 196,154 198,132 196,116 C 194,102 186,90 174,86 Z" fill="${skin}" stroke="${edge}" stroke-width="${lw}"/>
    <!-- spine line -->
    <line x1="130" y1="88" x2="130" y2="208" stroke="${edge}" stroke-width="1" opacity="0.5"/>
    <!-- shoulder blades -->
    <path d="M 104,120 C 96,118 90,124 90,132 C 90,140 96,146 106,146 C 114,146 120,140 118,132 C 116,124 112,122 104,120 Z" fill="none" stroke="${edge}" stroke-width="1" opacity="0.4"/>
    <path d="M 156,120 C 164,118 170,124 170,132 C 170,140 164,146 154,146 C 146,146 140,140 142,132 C 144,124 148,122 156,120 Z" fill="none" stroke="${edge}" stroke-width="1" opacity="0.4"/>
    <!-- PELVIS back -->
    <path d="M 90,208 C 80,212 74,222 74,234 C 74,248 80,260 90,264 C 102,268 118,268 130,268 C 142,268 158,268 170,264 C 180,260 186,248 186,234 C 186,222 180,212 170,208 Z" fill="${skin}" stroke="${edge}" stroke-width="${lw}"/>
    <!-- LEFT ARM upper back -->
    <path d="M 68,96 C 58,100 50,110 48,122 C 46,136 48,152 56,162 C 62,172 72,174 80,170 C 88,166 90,150 88,136 C 86,120 78,98 68,96 Z" fill="${skin}" stroke="${edge}" stroke-width="${lw}"/>
    <!-- RIGHT ARM upper back -->
    <path d="M 192,96 C 202,100 210,110 212,122 C 214,136 212,152 204,162 C 198,172 188,174 180,170 C 172,166 170,150 172,136 C 174,120 182,98 192,96 Z" fill="${skin}" stroke="${edge}" stroke-width="${lw}"/>
    <!-- LEFT FOREARM back -->
    <path d="M 50,164 C 42,168 36,178 36,192 C 36,208 40,228 48,238 C 54,248 62,250 68,246 C 74,240 76,226 74,212 C 72,196 64,164 50,164 Z" fill="${skin}" stroke="${edge}" stroke-width="${lw}"/>
    <!-- RIGHT FOREARM back -->
    <path d="M 210,164 C 218,168 224,178 224,192 C 224,208 220,228 212,238 C 206,248 198,250 192,246 C 186,240 184,226 186,212 C 188,196 196,164 210,164 Z" fill="${skin}" stroke="${edge}" stroke-width="${lw}"/>
    <!-- LEFT HAND -->
    <ellipse cx="52" cy="250" rx="10" ry="14" fill="${skin}" stroke="${edge}" stroke-width="${lw}"/>
    <!-- RIGHT HAND -->
    <ellipse cx="208" cy="250" rx="10" ry="14" fill="${skin}" stroke="${edge}" stroke-width="${lw}"/>
    <!-- LEFT GLUTE+THIGH back -->
    <path d="M 88,264 C 78,268 72,282 70,298 C 68,316 70,342 78,360 C 84,374 96,382 106,380 C 116,376 122,362 124,346 C 126,328 122,302 116,284 C 110,268 98,260 88,264 Z" fill="${skin}" stroke="${edge}" stroke-width="${lw}"/>
    <!-- RIGHT GLUTE+THIGH back -->
    <path d="M 172,264 C 182,268 188,282 190,298 C 192,316 190,342 182,360 C 176,374 164,382 154,380 C 144,376 138,362 136,346 C 134,328 138,302 144,284 C 150,268 162,260 172,264 Z" fill="${skin}" stroke="${edge}" stroke-width="${lw}"/>
    <!-- LEFT CALF back -->
    <path d="M 76,384 C 68,388 62,402 62,418 C 62,436 66,456 74,468 C 80,478 90,482 96,476 C 102,470 104,454 102,436 C 100,420 92,382 76,384 Z" fill="${skin}" stroke="${edge}" stroke-width="${lw}"/>
    <!-- RIGHT CALF back -->
    <path d="M 184,384 C 192,388 198,402 198,418 C 198,436 194,456 186,468 C 180,478 170,482 164,476 C 158,470 156,454 158,436 C 160,420 168,382 184,384 Z" fill="${skin}" stroke="${edge}" stroke-width="${lw}"/>
    <!-- LEFT FOOT back -->
    <path d="M 62,472 C 56,474 52,478 54,484 C 56,490 64,492 74,490 C 84,488 90,484 88,478 C 86,472 76,470 62,472 Z" fill="${skin}" stroke="${edge}" stroke-width="${lw}"/>
    <!-- RIGHT FOOT back -->
    <path d="M 198,472 C 204,474 208,478 206,484 C 204,490 196,492 186,490 C 176,488 170,484 172,478 C 174,472 184,470 198,472 Z" fill="${skin}" stroke="${edge}" stroke-width="${lw}"/>
  `;
}

function renderAnatomySVG() {
  const muscles = ANATOMY_MUSCLES[anatomyView];
  const wrap    = document.getElementById('anatomySvgWrap');
  wrap.innerHTML = `
    <svg viewBox="0 0 260 500" style="width:100%;max-width:300px;display:block;margin:0 auto" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="muscleGlow">
          <feGaussianBlur stdDeviation="3" result="blur"/>
          <feComposite in="SourceGraphic" in2="blur" operator="over"/>
        </filter>
      </defs>
      ${buildRealisticBody(anatomyView)}
      ${muscles.map(m => {
        const isActive = selectedMuscle === m.id;
        return `<g class="muscle-tap" onclick="selectMuscle('${m.id}')" style="cursor:pointer">
          <path d="${m.path}"
            fill="${m.color}"
            opacity="${isActive ? '0.85' : '0.45'}"
            stroke="${isActive ? m.color : 'transparent'}"
            stroke-width="${isActive ? '1.5' : '0'}"
            ${isActive ? 'filter="url(#muscleGlow)"' : ''}
            style="transition:all 0.2s"/>
        </g>`;
      }).join('')}
    </svg>`;
}

function selectMuscle(id) {
  selectedMuscle = id;
  renderAnatomySVG();
  const m = [...ANATOMY_MUSCLES.front, ...ANATOMY_MUSCLES.back].find(x => x.id === id);
  if (!m) return;

  const detail = document.getElementById('anatomyDetail');
  detail.style.display = 'block';
  detail.innerHTML = `
    <div style="background:var(--surface2);border:1.5px solid ${m.color}40;border-radius:14px;overflow:hidden;margin-top:12px">
      <div style="background:${m.color}18;padding:16px 18px;border-bottom:1px solid ${m.color}25">
        <div style="display:flex;align-items:center;gap:10px">
          <div style="width:12px;height:12px;border-radius:50%;background:${m.color};box-shadow:0 0 8px ${m.color}"></div>
          <div>
            <div style="font-family:var(--fd);font-size:1.3rem;color:#fff;letter-spacing:1px">${m.name.toUpperCase()}</div>
            <div style="font-family:var(--fo);font-size:.68rem;color:rgba(255,255,255,.4);letter-spacing:1px;margin-top:1px">${m.sub}</div>
          </div>
        </div>
      </div>
      <div style="padding:14px 18px">
        <div style="font-family:var(--fo);font-size:.6rem;letter-spacing:3px;color:${m.color};margin-bottom:10px">EXERCISES FOR THIS MUSCLE</div>
        ${m.exs.map(exId => {
          const ex = EX[exId];
          if (!ex) return '';
          return `<div onclick="openExModal('${exId}')" style="display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.05);cursor:pointer">
            <div style="width:38px;height:38px;border-radius:8px;overflow:hidden;flex-shrink:0;background:#222">
              <img src="${ex.img}" style="width:100%;height:100%;object-fit:cover" onerror="this.parentElement.innerHTML='${ex.emoji}'"/>
            </div>
            <div style="flex:1">
              <div style="font-family:var(--fo);font-size:.82rem;color:#fff;letter-spacing:.5px">${ex.name}</div>
              <div style="font-family:var(--fo);font-size:.65rem;color:rgba(255,255,255,.3);margin-top:2px">${ex.sets.length} sets · ${ex.muscle}</div>
            </div>
            <div style="color:${m.color};font-size:1.1rem">›</div>
          </div>`;
        }).join('')}
      </div>
    </div>`;
  detail.scrollIntoView({ behavior:'smooth', block:'nearest' });
}

// ═══════════════════════════════════════════════
//  EXERCISE MODAL
// ═══════════════════════════════════════════════
function openExModal(exId) {
  const ex = EX[exId];
  if (!ex) return;
  document.getElementById('exModalBody').innerHTML = `
    <img class="em-img" src="${ex.img}" alt="${ex.name}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"/>
    <div class="em-ph" style="display:none">${ex.emoji}</div>
    <div class="em-muscle">${ex.muscle}</div>
    <div class="em-name">${ex.name}</div>
    <div class="em-sets-row">${ex.sets.map(s=>`<div class="set-chip ${s.c}">${s.l} · ${s.r}</div>`).join('')}</div>
    <div class="em-desc">${ex.desc}</div>
    <div class="em-tips-lbl">COACHING CUES</div>
    ${ex.tips.map(t=>`<div class="em-tip"><i class="em-tip-dot">▸</i>${t}</div>`).join('')}`;
  document.getElementById('exModal').classList.add('open');
}

function closeExModal(e) {
  if (e.target === document.getElementById('exModal')) closeExModalDirect();
}
function closeExModalDirect() { document.getElementById('exModal').classList.remove('open'); }

// ═══════════════════════════════════════════════
//  PROGRESS TAB
// ═══════════════════════════════════════════════
function renderProgress() {
  if (!CU) return;
  const client = CLIENTS[CU];
  const bmi = getBMI(client.h, client.w);
  const bmiInfo = getBMIInfo(bmi);
  const d = today();

  // Profile hero
  const savedPic = S.get(KEYS.avifoto(CU));
  document.getElementById('profileHeroCard').innerHTML = `
    <div class="phc-top">
      <div class="phc-avi-col">
        <div class="phc-avi">${savedPic ? `<img src="${savedPic}" alt=""/>` : client.short[0]}</div>
        <div class="bmi-fig bmi-${bmiInfo.cls}">
          <div class="bmi-head"></div><div class="bmi-torso"></div>
          <div class="bmi-legs"><div class="bmi-leg"></div><div class="bmi-leg"></div></div>
        </div>
        <div class="bmi-cls-pill" style="background:${bmiInfo.color}20;color:${bmiInfo.color};border:1px solid ${bmiInfo.color}40">${bmiInfo.label}</div>
      </div>
      <div class="phc-info">
        <div class="phc-name">${client.name}</div>
        <div class="phc-role">${client.gender} · Goal: ${getGoal(CU).toUpperCase()}</div>
        <div class="phc-stats">
          <div class="phc-stat"><div class="phc-sv">${client.w} kg</div><div class="phc-sl">Weight</div></div>
          <div class="phc-stat"><div class="phc-sv">${Math.round(client.h)} cm</div><div class="phc-sl">Height</div></div>
          <div class="phc-stat"><div class="phc-sv">${getStreak(CU)} 🔥</div><div class="phc-sl">Streak</div></div>
          <div class="phc-stat"><div class="phc-sv">${S.get(KEYS.attend(CU),[]).length}</div><div class="phc-sl">Sessions</div></div>
        </div>
      </div>
    </div>
    <div class="phc-bmi-strip">
      <div class="pbs-big">${bmi}</div>
      <div><div style="color:${bmiInfo.color};font-family:var(--fo);font-weight:600;font-size:.8rem;letter-spacing:1px">${bmiInfo.label}</div><div class="pbs-note">Body Mass Index</div></div>
    </div>`;

  // Weight card
  renderWeightCard();
  // Measurements
  renderMeasCard();
  // PRs
  renderPRCard();
  // Photos
  renderPhotosCard();
  // Calendar
  renderCalCard();
}

function renderWeightCard() {
  const d = today();
  const hist = S.get('wt_hist_' + CU, []);
  document.getElementById('weightCard').innerHTML = `
    <div class="wt-log-row">
      <div class="wt-inp-wrap"><label>LOG TODAY'S WEIGHT</label><input type="number" id="wtInput" placeholder="e.g. 68.5" step="0.1"/></div>
      <button class="wt-log-btn" onclick="logWeight()">LOG</button>
    </div>
    ${hist.slice(-5).reverse().map(e=>`<div class="wt-hist-item"><span class="wt-hist-date">${e.date}</span><span class="wt-hist-val">${e.val} kg</span></div>`).join('')}`;
}

function logWeight() {
  const val = parseFloat(document.getElementById('wtInput')?.value);
  if (!val || isNaN(val)) return;
  const hist = S.get('wt_hist_' + CU, []);
  hist.push({date: today(), val});
  S.set('wt_hist_' + CU, hist);
  renderWeightCard();
}

function renderMeasCard() {
  document.getElementById('measCard').innerHTML = MEAS_LIST.map(m => {
    const val = S.get(KEYS.meas(CU, m.k), '—');
    return `<div class="meas-row-item" onclick="editMeas('${m.k}','${m.l}')">
      <span class="mri-ico">${m.i}</span>
      <span class="mri-lbl">${m.l}</span>
      <span class="mri-val">${val}</span><span class="mri-unit">${m.u}</span>
    </div>`;
  }).join('');
}

function editMeas(key, label) {
  const cur = S.get(KEYS.meas(CU, key), '');
  const val = prompt(`Enter ${label} (cm):`, cur);
  if (val !== null) {
    const v = parseFloat(val) || val;
    S.set(KEYS.meas(CU, key), v);
    if (window.DB) window.DB.setProgress(CU, { [`meas_${key}`]: v });
    renderMeasCard();
  }
}

function renderPRCard() {
  document.getElementById('prCard').innerHTML = PR_EXERCISES.map(ex => {
    const val = S.get(KEYS.pr(CU, ex), '—');
    return `<div class="pr-row-item" onclick="editPR('${ex}')">
      <span class="pri-ex">${ex}</span>
      <span class="pri-val">${val}</span><span class="pri-edit">kg ✏️</span>
    </div>`;
  }).join('');
}

function editPR(ex) {
  const cur = S.get(KEYS.pr(CU, ex), '');
  const val = prompt(`Personal Record — ${ex} (kg):`, cur);
  if (val !== null) {
    const v = parseFloat(val) || val;
    S.set(KEYS.pr(CU, ex), v);
    if (window.DB) window.DB.setProgress(CU, { [`pr_${ex}`]: v });
    renderPRCard();
  }
}

function renderPhotosCard() {
  const photos = S.get(KEYS.photos(CU), {before:'', after:''});
  document.getElementById('photosCard').innerHTML = `
    <div class="photos-row">
      ${['before','after'].map(type => `
        <div class="photo-slot">
          <label>
            <input type="file" accept="image/*" onchange="uploadPhoto(this,'${type}')"/>
            <div class="photo-slot-inner">
              <div class="psi-ico">📷</div>
              <div class="psi-lbl">${type.toUpperCase()}</div>
            </div>
          </label>
          ${photos[type] ? `<img src="${photos[type]}" alt="${type}"/>` : ''}
        </div>`).join('')}
    </div>
    <p class="photo-note">🔒 Only visible to you and your coach</p>`;
}

function uploadPhoto(input, type) {
  const file = input.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    const photos = S.get(KEYS.photos(CU), {before:'',after:''});
    photos[type] = e.target.result;
    S.set(KEYS.photos(CU), photos);
    if (window.DB) window.DB.setProgress(CU, { photos });
    renderPhotosCard();
  };
  reader.readAsDataURL(file);
}

function renderCalCard() {
  const attend = S.get(KEYS.attend(CU), []);
  const now = new Date();
  const yr  = now.getFullYear();
  const mo  = now.getMonth();
  const firstDay = new Date(yr, mo, 1).getDay();
  const daysInMonth = new Date(yr, mo+1, 0).getDate();
  const monthName = now.toLocaleDateString('en-PH', {month:'long', year:'numeric'});

  let html = `<div class="cal-month-lbl">${monthName}</div><div class="cal-grid">`;
  ['S','M','T','W','T','F','S'].forEach(d => html += `<div class="cal-dow">${d}</div>`);
  for (let i = 0; i < firstDay; i++) html += '<div></div>';
  for (let day = 1; day <= daysInMonth; day++) {
    const ds = fmtD(new Date(yr, mo, day));
    const present  = attend.includes(ds);
    const isToday  = ds === today();
    html += `<div class="cal-day ${present?'present':''} ${isToday?'today':''}">${day}</div>`;
  }
  html += '</div>';
  document.getElementById('calCard').innerHTML = html;
}

// ═══════════════════════════════════════════════
//  SUPPLEMENTS TAB
// ═══════════════════════════════════════════════
function renderSupps() {
  const d = today();
  document.getElementById('suppsContent').innerHTML = SUPPS_DATA.map(supp => {
    const taken = CU ? S.get(KEYS.supp(CU, supp.id, d)) : false;
    return `<div class="supp-card">
      <div class="supp-hdr">
        <div class="supp-ico">${supp.ico}</div>
        <div class="supp-hdr-info">
          <div class="supp-hdr-name">${supp.name}</div>
          <div class="supp-hdr-sub">${supp.dose}</div>
        </div>
      </div>
      <div class="supp-body">
        <div class="supp-info-grid">
          <div class="sig"><div class="sig-val">${supp.dose.split(' ')[0]}</div><div class="sig-lbl">Dose</div></div>
          <div class="sig"><div class="sig-val">${supp.facts.length}</div><div class="sig-lbl">Key Facts</div></div>
        </div>
        <div class="supp-timing-box"><strong>TIMING:</strong> ${supp.time}</div>
        <div class="supp-warn-box">⚠️ ${supp.warn}</div>
        ${supp.facts.map(f=>`<div class="ex-tip-line"><i class="ex-tip-arr">▸</i>${f}</div>`).join('')}
        ${CU ? `<button class="supp-check-btn ${taken?'taken':''}" onclick="toggleSupp('${supp.id}')">${taken ? '✓ LOGGED TODAY' : 'LOG INTAKE'}</button>` : ''}
      </div>
    </div>`;
  }).join('');
}

function toggleSupp(id) {
  if (!CU) return;
  const d = today();
  const k = KEYS.supp(CU, id, d);
  S.set(k, !S.get(k));
  renderSupps();
  renderPreWorkout(d);
}

// ═══════════════════════════════════════════════
//  ADMIN TAB
// ═══════════════════════════════════════════════
function renderAdmin() {
  if (!isCoach) return;
  renderAdminAnnouncement();
  renderAdminGoals();
  renderAdminOverview();
  renderAdminClients();
  renderAdminPhotos();
}

function renderAdminAnnouncement() {
  const el = document.getElementById('adminAnnSection');
  if (!el) return;
  const current = S.get(KEYS.ann());
  const ts      = S.get('ann_timestamp');
  el.innerHTML = `
    <div style="margin-bottom:12px">
      <div style="font-family:var(--fo);font-size:.6rem;letter-spacing:3px;color:var(--lime);margin-bottom:10px">📢 SEND ANNOUNCEMENT TO ALL CLIENTS</div>
      <textarea id="annInput" placeholder="Type your message here…" style="
        width:100%;min-height:80px;resize:none;
        background:var(--surface2);border:1.5px solid rgba(255,255,255,.1);
        border-radius:10px;padding:12px 14px;
        font-family:var(--fo);font-size:.82rem;color:#fff;
        outline:none;box-sizing:border-box;line-height:1.5;
        transition:border-color .2s"
        onfocus="this.style.borderColor='rgba(200,244,0,.4)'"
        onblur="this.style.borderColor='rgba(255,255,255,.1)'"
      ></textarea>
      <div style="display:flex;gap:8px;margin-top:8px">
        <button id="annSendBtn" onclick="sendAnn()" style="
          flex:1;padding:13px;background:var(--lime-dim);
          border:1.5px solid var(--lime-bdr);border-radius:var(--r-sm);
          color:var(--lime);font-family:var(--fo);font-size:.78rem;
          letter-spacing:2px;cursor:pointer;transition:all .2s">
          📢 SEND TO ALL
        </button>
        ${current ? `<button onclick="clearAnn()" style="
          padding:13px 16px;background:rgba(255,59,48,.08);
          border:1.5px solid rgba(255,59,48,.2);border-radius:var(--r-sm);
          color:#FF3B30;font-family:var(--fo);font-size:.78rem;
          letter-spacing:1px;cursor:pointer">
          🗑 CLEAR
        </button>` : ''}
      </div>
    </div>
    ${current ? `
      <div style="background:rgba(200,244,0,.04);border:1px solid rgba(200,244,0,.15);border-radius:10px;padding:14px">
        <div style="font-family:var(--fo);font-size:.58rem;letter-spacing:2px;color:rgba(255,255,255,.3);margin-bottom:6px">CURRENT ACTIVE ANNOUNCEMENT</div>
        <div style="font-family:var(--fo);font-size:.82rem;color:#fff;line-height:1.5">${current}</div>
        ${ts ? `<div style="font-family:var(--fo);font-size:.62rem;color:rgba(255,255,255,.2);margin-top:6px">Sent: ${ts}</div>` : ''}
      </div>` : `
      <div style="font-family:var(--fo);font-size:.72rem;color:rgba(255,255,255,.2);letter-spacing:.5px;text-align:center;padding:8px">No active announcement</div>`}
  `;
}

function renderAdminGoals() {
  document.getElementById('adminGoals').innerHTML = CLIENT_IDS.map(id => {
    const c = CLIENTS[id];
    const g = getGoal(id);
    return `<div class="admin-goal-item">
      <span class="agi-name">${c.short}</span>
      <div class="agi-goals">
        ${['cut','maintain','bulk'].map(opt =>
          `<button class="agi-btn ${g===opt?'sel '+opt:''}" onclick="adminSetGoal('${id}','${opt}')">${opt.toUpperCase()}</button>`
        ).join('')}
      </div>
    </div>`;
  }).join('');
}

function adminSetGoal(id, g) {
  S.set(KEYS.goal(id), g);
  renderAdminGoals();
}

function renderAdminOverview() {
  const d = today();
  const checkedIn   = CLIENT_IDS.filter(id => (S.get(KEYS.attend(id),[]).includes(d))).length;
  const loggedFood  = CLIENT_IDS.filter(id => { const i = S.get(KEYS.intake(id,d)); return i && i.cal > 0; }).length;
  const loggedWater = CLIENT_IDS.filter(id => S.get(KEYS.water(id,d),0) >= 8).length;
  const atGymNow    = CLIENT_IDS.filter(id => { const g = S.get(`gps_${id}_${d}`); return g && g.atGym; }).length;
  document.getElementById('adminOvGrid').innerHTML = `
    <div class="aog-card"><div class="aog-num">${checkedIn}/${CLIENT_IDS.length}</div><div class="aog-lbl">Checked In Today</div></div>
    <div class="aog-card"><div class="aog-num" style="color:var(--lime)">${atGymNow}/${CLIENT_IDS.length}</div><div class="aog-lbl">📡 At Gym Now</div></div>
    <div class="aog-card"><div class="aog-num">${loggedFood}/${CLIENT_IDS.length}</div><div class="aog-lbl">Logged Food</div></div>
    <div class="aog-card"><div class="aog-num">${loggedWater}/${CLIENT_IDS.length}</div><div class="aog-lbl">8+ Glasses Water</div></div>`;
}

function renderAdminClients() {
  const d = today();
  document.getElementById('adminClientCards').innerHTML = CLIENT_IDS.map(id => {
    const c = CLIENTS[id];
    const attend = S.get(KEYS.attend(id), []);
    const checkedIn = attend.includes(d);
    const tin  = S.get(KEYS.timein(id, d));
    const tout = S.get(KEYS.timeout(id, d));
    const intake = S.get(KEYS.intake(id, d), {cal:0,protein:0,carbs:0,fat:0});
    const water = S.get(KEYS.water(id, d), 0);
    const mood  = S.get(KEYS.mood(id, d));
    const moodObj = mood ? MOOD_OPTIONS.find(m => m.val === mood) : null;
    const supps = SUPPS_DATA.map(s => S.get(KEYS.supp(id, s.id, d)) ? s.ico : null).filter(Boolean);
    // last 7 days
    const w7 = Array.from({length:7}, (_,i) => {
      const dd = new Date(); dd.setDate(dd.getDate() - (6-i));
      return { d: fmtD(dd), label: ['S','M','T','W','T','F','S'][dd.getDay()], present: attend.includes(fmtD(dd)) };
    });
    const savedPic = S.get(KEYS.avifoto(id));
    const t = aviTheme(id);
    return `<div class="admin-client-card">
      <div class="acch">
        <div class="acch-avi" style="background:linear-gradient(${t.grad});border:2px solid ${t.ring};box-shadow:0 0 10px ${t.glow}">
          ${savedPic ? `<img src="${savedPic}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%"/>` : c.short[0]}
        </div>
        <div class="acch-info">
          <div class="acch-name">${c.name}</div>
          <div class="acch-meta">${c.gender} · ${c.w}kg · ${Math.round(c.h)}cm · ${getGoal(id).toUpperCase()} · ${mood ? moodObj?.emoji + ' ' + moodObj?.label : 'No mood logged'}</div>
          <div class="acch-pin">🔑 PIN: <span style="font-family:var(--fd);font-size:1rem;color:var(--lime);letter-spacing:3px">${S.get(KEYS.pin(id)) || CLIENTS[id].pin}</span></div>
          <div class="acch-pin" style="margin-top:4px">
            ${(() => {
              const profile = window.DB && window.DB.cache[window.DB.cacheKey(id,'profile')];
              const email = profile && profile.email;
              return email
                ? `🔗 <span style="color:rgba(255,255,255,.5)">${email}</span>
                   <button onclick="adminResetGoogleLink('${id}')" style="margin-left:6px;background:none;border:1px solid rgba(255,69,58,.3);color:rgba(255,69,58,.6);font-family:var(--fo);font-size:.55rem;letter-spacing:1px;padding:2px 6px;border-radius:4px;cursor:pointer">RESET</button>`
                : `<span style="color:rgba(255,255,255,.2)">⚪ No Google account linked yet</span>`;
            })()}
          </div>
        </div>
        <span class="att-pill ${checkedIn?'in':'out'}">${checkedIn ? '● IN' : '○ OUT'}</span>
      </div>
      <div class="accb">
        <div class="acc-stats-g">
          <div class="asg"><div class="asg-v">${tin||'—'}</div><div class="asg-l">Time In</div></div>
          <div class="asg"><div class="asg-v">${tout||'—'}</div><div class="asg-l">Time Out</div></div>
          <div class="asg"><div class="asg-v">${getStreak(id)} 🔥</div><div class="asg-l">Streak</div></div>
        </div>
        <div class="acc-stats-g">
          <div class="asg"><div class="asg-v">${intake.cal}</div><div class="asg-l">Calories</div></div>
          <div class="asg"><div class="asg-v">${intake.protein}g</div><div class="asg-l">Protein</div></div>
          <div class="asg"><div class="asg-v">${water}/10 💧</div><div class="asg-l">Water</div></div>
        </div>
        ${supps.length ? `<div class="nutri-mini">${supps.map(s=>`<span class="nm-tag">${s} Taken</span>`).join('')}</div>` : ''}
        <div class="w7dots">${w7.map(x=>`<div class="w7d ${x.present?'p':''}">${x.label}</div>`).join('')}</div>
      </div>
    </div>`;
  }).join('');
}

function renderAdminPhotos() {
  const html = CLIENT_IDS.map(id => {
    const c = CLIENTS[id];
    const photos = S.get(KEYS.photos(id), {before:'',after:''});
    return `<div class="admin-client-photos">
      <div class="acp-header">
        <span class="acp-name">${c.name}</span>
        <span class="acp-badge">🔒 COACH ONLY</span>
      </div>
      <div class="acp-photos">
        ${['before','after'].map(type => `
          <div class="acp-photo">
            ${photos[type]
              ? `<img src="${photos[type]}" alt="${type}"/><div class="acp-photo-lbl">${type.toUpperCase()}</div>`
              : `<div class="acp-empty">📷</div><div class="acp-photo-lbl">${type.toUpperCase()}</div>`}
          </div>`).join('')}
      </div>
    </div>`;
  }).join('');
  document.getElementById('adminPhotosSection').innerHTML = html;
}

// ═══════════════════════════════════════════════
//  KOTS CHATBOT
// ═══════════════════════════════════════════════
function initKots() {
  const msgs = document.getElementById('kotsMsgs');
  msgs.innerHTML = '';
  addKotsMsg('bot', `Hey ${CU ? CLIENTS[CU].short : 'Coach'}! 👋 I'm Kots, your AI fitness guide. Ask me anything about your workout, nutrition, or supplements.`);
}

function toggleKots() {
  document.getElementById('kotsPanel').classList.toggle('open');
}

function addKotsMsg(type, text) {
  const msgs = document.getElementById('kotsMsgs');
  const el = document.createElement('div');
  el.className = `km ${type}`;
  el.textContent = text;
  msgs.appendChild(el);
  msgs.scrollTop = msgs.scrollHeight;
}

function sendKots() {
  const input = document.getElementById('kotsInput');
  const text = input.value.trim();
  if (!text) return;
  addKotsMsg('user', text);
  input.value = '';

  // typing indicator
  const typing = document.createElement('div');
  typing.className = 'kots-typing';
  typing.innerHTML = '<span></span><span></span><span></span>';
  document.getElementById('kotsMsgs').appendChild(typing);
  document.getElementById('kotsMsgs').scrollTop = 99999;

  setTimeout(() => {
    typing.remove();
    addKotsMsg('bot', getKotsReply(text.toLowerCase()));
  }, 800);
}

// ═══════════════════════════════════════════════
//  GYM PRESENCE FEATURE
// ═══════════════════════════════════════════════
// Based purely on TIME IN data — no GPS needed.
// Anyone who timed in today shows as "at the gym".
// Visible to all: clients see who else is in, coach sees everyone.
// Auto-refreshes after every time-in.

function getAtGymToday() {
  // Returns array of all IDs (clients) who timed in today
  const d = today();
  return CLIENT_IDS.filter(id => !!S.get(KEYS.timein(id, d)));
}

function renderGymPresenceWidget() {
  const el = document.getElementById('gymPresenceWidget');
  if (!el) return;

  const d = today();
  const atGym = getAtGymToday();

  // Current user's own status (only for clients)
  const myTin  = CU ? S.get(KEYS.timein(CU, d)) : null;
  const myTout = CU ? S.get(KEYS.timeout(CU, d)) : null;

  // Others at gym (exclude self for clients; all for coach)
  const others = isCoach ? atGym : atGym.filter(id => id !== CU);

  el.innerHTML = `
    <div style="padding:16px 16px 12px">

      ${/* MY STATUS (client only) */ CU && !isCoach ? `
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;padding-bottom:14px;border-bottom:1px solid rgba(255,255,255,.07)">
        <div style="width:10px;height:10px;border-radius:50%;flex-shrink:0;
          background:${myTin && !myTout ? 'var(--lime)' : myTin && myTout ? '#FF9500' : 'rgba(255,255,255,.2)'};
          box-shadow:${myTin && !myTout ? '0 0 8px var(--lime)' : 'none'};
          ${myTin && !myTout ? 'animation:aviPulse 1.5s ease-in-out infinite' : ''}"></div>
        <div style="flex:1;font-family:var(--fo);font-size:.8rem;color:rgba(255,255,255,.75)">
          ${myTin && !myTout
            ? `<span style="color:var(--lime)">YOU'RE IN</span> · timed in at <b>${myTin}</b>`
            : myTin && myTout
            ? `<span style="color:#FF9500">TIMED OUT</span> · ${myTin} → ${myTout}`
            : `<span style="color:rgba(255,255,255,.3)">NOT YET TIMED IN TODAY</span>`}
        </div>
      </div>` : ''}

      ${/* WHO'S AT THE GYM */ `
      <div style="font-family:var(--fo);font-size:.58rem;letter-spacing:3px;color:rgba(255,255,255,.35);text-transform:uppercase;margin-bottom:10px">
        🏋️ AT THE GYM TODAY ${atGym.length ? `<span style="color:var(--lime);margin-left:6px">${atGym.length}/${CLIENT_IDS.length}</span>` : ''}
      </div>

      ${atGym.length === 0
        ? `<div style="font-family:var(--fo);font-size:.76rem;color:rgba(255,255,255,.2);letter-spacing:.5px;padding:4px 0 2px">No one has timed in yet today.</div>`
        : `<div style="display:flex;flex-wrap:wrap;gap:8px">
          ${CLIENT_IDS.map(id => {
            const tin  = S.get(KEYS.timein(id, d));
            const tout = S.get(KEYS.timeout(id, d));
            const present = !!tin;
            const t = aviTheme(id);
            const pic = S.get(KEYS.avifoto(id));
            const isMe = id === CU;
            const isCurrent = present && !tout;

            return `<div style="
              display:flex;align-items:center;gap:7px;
              padding:6px 12px 6px 7px;border-radius:24px;
              background:${present ? `${t.ring}18` : 'rgba(255,255,255,.04)'};
              border:1.5px solid ${present ? (isCurrent ? t.ring : t.ring+'60') : 'rgba(255,255,255,.08)'};
              opacity:${present ? '1' : '0.4'};
              transition:all .3s">
              <div style="width:26px;height:26px;border-radius:50%;
                background:linear-gradient(${t.grad});
                border:1.5px solid ${present ? t.ring : 'transparent'};
                display:flex;align-items:center;justify-content:center;
                font-family:'Bebas Neue',sans-serif;font-size:.72rem;color:#fff;overflow:hidden;flex-shrink:0">
                ${pic ? `<img src="${pic}" style="width:100%;height:100%;object-fit:cover;border-radius:50%"/>` : CLIENTS[id].short[0]}
              </div>
              <div>
                <div style="font-family:var(--fo);font-size:.72rem;color:${present ? 'rgba(255,255,255,.85)' : 'rgba(255,255,255,.35)'};letter-spacing:.5px">
                  ${CLIENTS[id].short}${isMe ? ' <span style="color:var(--lime);font-size:.6rem">(YOU)</span>' : ''}
                </div>
                ${present
                  ? `<div style="font-family:var(--fo);font-size:.6rem;color:${isCurrent ? 'var(--lime)' : '#FF9500'};letter-spacing:.5px;margin-top:1px">
                      ${isCurrent ? `IN · ${tin}` : `${tin} → ${tout}`}
                    </div>`
                  : `<div style="font-family:var(--fo);font-size:.6rem;color:rgba(255,255,255,.2);letter-spacing:.5px;margin-top:1px">not in yet</div>`}
              </div>
              ${isCurrent ? `<span style="width:6px;height:6px;border-radius:50%;background:var(--lime);box-shadow:0 0 6px var(--lime);animation:aviPulse 1.5s ease-in-out infinite;margin-left:2px;flex-shrink:0"></span>` : ''}
            </div>`;
          }).join('')}
        </div>`
      }`}

    </div>`;
}

// Inject gym presence widget into Home tab
function injectGPSWidget() {
  const homeTab = document.getElementById('tabHome');
  if (!homeTab) return;

  if (document.getElementById('gymPresenceWidget')) {
    renderGymPresenceWidget(); return;
  }

  // Insert before the quote section
  const quoteLabel = [...homeTab.querySelectorAll('.section-label')].find(el => el.textContent.includes("TODAY'S WORD"));
  if (!quoteLabel) return;

  const wrapper = document.createElement('div');
  wrapper.innerHTML = `<div class="section-label">🏋️ GYM PRESENCE</div><div class="glass-card" id="gymPresenceWidget"></div>`;
  homeTab.insertBefore(wrapper, quoteLabel);
  renderGymPresenceWidget();
}

// ── AVATAR CSS KEYFRAMES (injected once) ──────
(function injectAviCSS() {
  if (document.getElementById('avi-keyframes')) return;
  const style = document.createElement('style');
  style.id = 'avi-keyframes';
  style.textContent = `
    @keyframes aviSpin {
      from { transform: rotate(0deg); }
      to   { transform: rotate(360deg); }
    }
    @keyframes aviPulse {
      0%,100% { opacity:.7; transform:scale(1);    }
      50%      { opacity:1;  transform:scale(1.06); }
    }
    @keyframes aviBreath {
      0%,100% { transform:scale(1); }
      50%      { transform:scale(1.025); }
    }

    /* ── ONBOARDING ── */
    .onboard-wrap { min-height:100vh; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:32px 24px; }
    .onboard-logo { font-family:var(--fd); font-size:2rem; color:#fff; letter-spacing:4px; margin-bottom:32px; }
    .onboard-logo span { color:var(--lime); }
    .ob-step { width:100%; max-width:360px; display:flex; flex-direction:column; align-items:center; gap:0; }
    .ob-avi  { margin-bottom:20px; }
    .ob-eyebrow { font-family:var(--fo); font-size:.6rem; letter-spacing:4px; color:var(--lime); margin-bottom:8px; }
    .ob-title { font-family:var(--fd); font-size:2.4rem; color:#fff; text-align:center; line-height:1; margin-bottom:12px; }
    .ob-sub   { font-family:var(--fo); font-size:.8rem; color:rgba(255,255,255,.45); text-align:center; line-height:1.5; margin-bottom:24px; letter-spacing:.5px; }
    .ob-step-num { font-family:var(--fo); font-size:.6rem; letter-spacing:3px; color:rgba(255,255,255,.25); margin-bottom:12px; }
    .ob-stats-row { display:flex; gap:16px; margin-bottom:28px; }
    .ob-stat { background:var(--surface2); border:1px solid rgba(255,255,255,.07); border-radius:10px; padding:12px 20px; text-align:center; }
    .ob-sv   { font-family:var(--fd); font-size:1.4rem; color:#fff; }
    .ob-sl   { font-family:var(--fo); font-size:.6rem; letter-spacing:2px; color:rgba(255,255,255,.3); margin-top:2px; }
    .ob-btn  { width:100%; padding:16px; background:var(--lime); color:#000; font-family:var(--fd); font-size:1.1rem; letter-spacing:3px; border:none; border-radius:var(--r-sm); cursor:pointer; margin-top:16px; transition:opacity .2s; }
    .ob-btn:hover { opacity:.88; }
    .ob-skip-btn { background:transparent; color:rgba(255,255,255,.3); border:1px solid rgba(255,255,255,.1); font-size:.75rem; margin-top:8px; }
    .ob-goal-cards { display:flex; flex-direction:column; gap:10px; width:100%; margin-bottom:8px; }
    .ob-goal-card { display:flex; align-items:center; gap:14px; background:var(--surface2); border:1.5px solid rgba(255,255,255,.07); border-radius:12px; padding:16px 18px; cursor:pointer; transition:all .18s; }
    .ob-goal-card.sel { border-color:var(--lime); background:rgba(200,244,0,.06); }
    .ob-gc-ico  { font-size:1.5rem; }
    .ob-gc-name { font-family:var(--fd); font-size:1.1rem; color:#fff; letter-spacing:1px; }
    .ob-gc-sub  { font-family:var(--fo); font-size:.68rem; color:rgba(255,255,255,.35); margin-top:1px; }
    .ob-pin-row { display:flex; gap:10px; justify-content:center; margin-bottom:8px; }
    .ob-confirm-row { width:100%; text-align:center; margin-bottom:8px; }
    .ob-confirm-lbl { font-family:var(--fo); font-size:.65rem; letter-spacing:2px; color:rgba(255,255,255,.3); }
    .ob-done-step { gap:12px; }
    .ob-done-avi  { margin-bottom:8px; }
    .ob-done-title { font-family:var(--fd); font-size:2rem; color:#fff; text-align:center; line-height:1.05; }
    .ob-done-macros { width:100%; background:var(--surface2); border:1px solid rgba(255,255,255,.07); border-radius:12px; padding:16px 18px; display:flex; flex-direction:column; gap:10px; margin:8px 0; }
    .ob-macro-row { display:flex; justify-content:space-between; align-items:center; font-family:var(--fo); font-size:.78rem; letter-spacing:.5px; color:rgba(255,255,255,.5); }
    .ob-macro-row span:last-child { font-family:var(--fo); font-size:.88rem; color:rgba(255,255,255,.85); }
    .ob-done-sub { font-family:var(--fo); font-size:.72rem; color:rgba(255,255,255,.3); text-align:center; line-height:1.5; }
    .ob-done-btn { background:var(--lime); }

    /* ── ADMIN PIN DISPLAY ── */
    .acch-pin { font-family:var(--fo); font-size:.65rem; letter-spacing:1px; color:rgba(255,255,255,.3); margin-top:3px; }
  `;
  document.head.appendChild(style);
})();

function getKotsReply(q) {
  const macros = CU ? getMacros(CU) : null;
  if (q.match(/protein/))  return macros ? `Your protein target is ${macros.protein}g per day. Focus on chicken, eggs, tuna, and Greek yogurt.` : 'Protein builds muscle. Aim for 2g per kg of bodyweight.';
  if (q.match(/calori/))   return macros ? `Your daily calorie target is ${macros.calories} kcal based on your ${getGoal(CU)} goal.` : 'Calories are the foundation. Track them to see progress.';
  if (q.match(/carb/))     return macros ? `Your carb target is ${macros.carbs}g. Eat rice, oats, and sweet potato for clean energy.` : 'Carbs are your primary fuel for training.';
  if (q.match(/fat\b/))    return macros ? `Your fat target is ${macros.fat}g. Avocado, almonds, and olive oil are great sources.` : 'Healthy fats support hormones and recovery.';
  if (q.match(/creatine/)) return 'Take 5g of creatine daily — any time is fine. Most studied supplement in existence. Just stay hydrated!';
  if (q.match(/whey/))     return 'Take whey protein post-workout within 30–60 min. It\'s the fastest-digesting protein source.';
  if (q.match(/water|hydrat/)) return 'Aim for 10 glasses a day. Dehydration reduces performance by up to 30%. Always drink during and after training.';
  if (q.match(/warm.?up/)) return 'Always warm up 5–10 min before lifting. Arm circles, light lateral raises, and mobility work reduce injury risk significantly.';
  if (q.match(/rest|recover/)) return 'Thursday and Sunday are your rest days. Sleep 7–9 hours. That\'s when your muscles actually GROW.';
  if (q.match(/dead.?hang/)) return 'Dead hang: hang from bar with straight arms for 60 seconds. Decompresses spine, activates lats, and builds grip strength. Do 3 sets.';
  if (q.match(/squat/))    return 'For squats: chest tall, knees tracking over toes, push the floor away. Don\'t let your heels rise.';
  if (q.match(/pull.?up/)) return 'For pull-ups: depress scapulae first, then pull. Drive elbows toward hip pockets. Full dead hang at the bottom.';
  if (q.match(/bench/))    return 'For bench press: retract shoulder blades, drive feet into floor, elbows at 45°. Lower with control, press explosively.';
  if (q.match(/streak/))   return CU ? `You're on a ${getStreak(CU)}-day streak! Keep showing up.` : 'Track your streak by logging in and timing workouts every day.';
  if (q.match(/bmi/))      return CU ? (() => { const c = CLIENTS[CU]; const bmi = getBMI(c.h, c.w); const info = getBMIInfo(bmi); return `Your BMI is ${bmi} — ${info.label}. Focus on your training and nutrition goals.`; })() : 'BMI measures weight relative to height. Normal range is 18.5–25.';
  if (q.match(/hello|hi\b|hey/)) return `Hey! Ready to work? ${CU ? `${CLIENTS[CU].short}, let's get it!` : 'Coach, your clients are counting on you!'}`;
  if (q.match(/progress/)) return 'Track weight, measurements, and progress photos in the Progress tab. Consistency beats perfection every time.';
  if (q.match(/supplement|supps/)) return 'The two key supplements are Creatine (5g daily) and Whey Protein (post-workout). Everything else is optional.';
  return `I'm still learning, but here's the deal: stay consistent, track your nutrition, hit your workouts, and trust the process. Your results will come! 💪`;
}
