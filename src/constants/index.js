// ============================================================
// REPLACE THESE WITH YOUR ACTUAL API KEYS
// ============================================================
export const CONFIG = {
  HERE_API_KEY: 'YOUR_HERE_API_KEY',
  SUPABASE_URL: 'YOUR_SUPABASE_URL',
  SUPABASE_ANON_KEY: 'YOUR_SUPABASE_ANON_KEY',
  CLAUDE_API_KEY: 'YOUR_CLAUDE_API_KEY',
  REVENUECAT_PUBLIC_KEY: 'YOUR_REVENUECAT_PUBLIC_KEY',
};

// ============================================================
// SHARJAH CAMERA DATABASE
// ============================================================
export const SHARJAH_CAMERAS = [
  // ── Fixed Speed Cameras ──────────────────────────────────
  {
    id: 'cam_001', type: 'speed', name: 'Al Wahda Street',
    lat: 25.3463, lng: 55.4209, limit: 60,
    fine: 600, blackPoints: 6, direction: 'both',
  },
  {
    id: 'cam_002', type: 'speed', name: 'King Faisal Road',
    lat: 25.3572, lng: 55.3891, limit: 80,
    fine: 600, blackPoints: 6, direction: 'both',
  },
  {
    id: 'cam_003', type: 'speed', name: 'Al Ittihad Road (E11)',
    lat: 25.3214, lng: 55.3756, limit: 100,
    fine: 700, blackPoints: 6, direction: 'both',
  },
  {
    id: 'cam_004', type: 'speed', name: 'Emirates Road (E611)',
    lat: 25.2987, lng: 55.5123, limit: 120,
    fine: 700, blackPoints: 6, direction: 'northbound',
  },
  {
    id: 'cam_005', type: 'speed', name: 'Al Dhaid Road',
    lat: 25.3891, lng: 55.6234, limit: 100,
    fine: 600, blackPoints: 6, direction: 'both',
  },
  {
    id: 'cam_006', type: 'speed', name: 'Maliha Road',
    lat: 25.2765, lng: 55.7891, limit: 100,
    fine: 600, blackPoints: 6, direction: 'both',
  },
  {
    id: 'cam_007', type: 'speed', name: 'University City Road',
    lat: 25.3123, lng: 55.5432, limit: 60,
    fine: 600, blackPoints: 6, direction: 'both',
  },
  {
    id: 'cam_008', type: 'speed', name: 'Al Taawun Street',
    lat: 25.3678, lng: 55.4123, limit: 60,
    fine: 600, blackPoints: 6, direction: 'both',
  },
  {
    id: 'cam_009', type: 'speed', name: 'Corniche Road',
    lat: 25.3521, lng: 55.3812, limit: 60,
    fine: 600, blackPoints: 6, direction: 'both',
  },
  {
    id: 'cam_010', type: 'speed', name: 'Al Nud Road',
    lat: 25.3334, lng: 55.4567, limit: 80,
    fine: 600, blackPoints: 6, direction: 'both',
  },
  // ── Red Light Cameras ────────────────────────────────────
  {
    id: 'cam_011', type: 'redlight', name: 'Al Wahda & King Abdul Aziz',
    lat: 25.3489, lng: 55.4198, limit: 0,
    fine: 1000, blackPoints: 12, direction: 'both',
  },
  {
    id: 'cam_012', type: 'redlight', name: 'Al Ittihad & Al Arouba',
    lat: 25.3267, lng: 55.3923, limit: 0,
    fine: 1000, blackPoints: 12, direction: 'both',
  },
  {
    id: 'cam_013', type: 'redlight', name: 'Al Taawun & Al Wahda',
    lat: 25.3712, lng: 55.4087, limit: 0,
    fine: 1000, blackPoints: 12, direction: 'both',
  },
  // ── Mobile Radar Zones ───────────────────────────────────
  {
    id: 'cam_014', type: 'mobile', name: 'E311 Mobile Zone 1',
    lat: 25.2345, lng: 55.5678, limit: 120,
    fine: 700, blackPoints: 6, direction: 'both',
  },
  {
    id: 'cam_015', type: 'mobile', name: 'Al Dhaid Highway Zone',
    lat: 25.4123, lng: 55.6789, limit: 100,
    fine: 600, blackPoints: 6, direction: 'both',
  },
  // ── Average Speed Cameras ────────────────────────────────
  {
    id: 'cam_016', type: 'average', name: 'E611 Average Speed Start',
    lat: 25.2567, lng: 55.4891, limit: 120,
    fine: 700, blackPoints: 6, direction: 'northbound',
  },
  {
    id: 'cam_017', type: 'average', name: 'E611 Average Speed End',
    lat: 25.3123, lng: 55.5234, limit: 120,
    fine: 700, blackPoints: 6, direction: 'northbound',
  },
];

// ============================================================
// SALIK GATES IN / NEAR SHARJAH
// ============================================================
export const SALIK_GATES = [
  {
    id: 'salik_001', name: 'Al Wahda Salik Gate',
    lat: 25.3445, lng: 55.4123, toll: 4,
    description: 'Entering Dubai via Al Wahda',
  },
  {
    id: 'salik_002', name: 'Al Garhoud Bridge',
    lat: 25.2378, lng: 55.3567, toll: 4,
    description: 'Garhoud Bridge to Dubai',
  },
  {
    id: 'salik_003', name: 'Al Maktoum Bridge',
    lat: 25.2456, lng: 55.3234, toll: 4,
    description: 'Maktoum Bridge crossing',
  },
  {
    id: 'salik_004', name: 'Al Safa Gate',
    lat: 25.2012, lng: 55.2456, toll: 4,
    description: 'Sheikh Zayed Road Al Safa',
  },
];

// ============================================================
// SCHOOL ZONES IN SHARJAH
// ============================================================
export const SCHOOL_ZONES = [
  { id: 'school_001', name: 'Al Qasimia School Zone', lat: 25.3456, lng: 55.4234, radius: 300, limit: 25 },
  { id: 'school_002', name: 'Al Azra School Zone', lat: 25.3678, lng: 55.4567, radius: 300, limit: 25 },
  { id: 'school_003', name: 'Al Yarmook School Zone', lat: 25.3234, lng: 55.3891, radius: 300, limit: 25 },
  { id: 'school_004', name: 'University City Zone', lat: 25.3123, lng: 55.5432, radius: 500, limit: 40 },
  { id: 'school_005', name: 'Al Rahmaniya School Zone', lat: 25.3891, lng: 55.5234, radius: 300, limit: 25 },
];

// ============================================================
// SCHOOL ZONE ACTIVE HOURS
// ============================================================
export const SCHOOL_HOURS = {
  morning: { start: 7, end: 9 },
  afternoon: { start: 13, end: 15 },
  activeDays: [0, 1, 2, 3, 4], // Sun–Thu (UAE week)
};

// ============================================================
// UAE FUEL PRICES (Updated monthly - MOCAE)
// ============================================================
export const FUEL_PRICES = {
  month: 'June 2026',
  e_plus_91: 2.67,
  special_95: 2.78,
  super_98: 2.90,
  diesel: 2.89,
};

// ============================================================
// GAS STATIONS IN SHARJAH
// ============================================================
export const GAS_STATIONS = [
  { id: 'gs_001', name: 'ENOC Al Wahda', brand: 'ENOC', lat: 25.3467, lng: 55.4156, open24h: true },
  { id: 'gs_002', name: 'ADNOC Al Taawun', brand: 'ADNOC', lat: 25.3689, lng: 55.4089, open24h: true },
  { id: 'gs_003', name: 'ENOC Al Qasimia', brand: 'ENOC', lat: 25.3523, lng: 55.4312, open24h: true },
  { id: 'gs_004', name: 'Shell King Faisal', brand: 'Shell', lat: 25.3578, lng: 55.3923, open24h: false },
  { id: 'gs_005', name: 'ADNOC Al Nud', brand: 'ADNOC', lat: 25.3312, lng: 55.4534, open24h: true },
  { id: 'gs_006', name: 'ENOC Al Dhaid Road', brand: 'ENOC', lat: 25.3934, lng: 55.5678, open24h: true },
  { id: 'gs_007', name: 'ADNOC University City', brand: 'ADNOC', lat: 25.3145, lng: 55.5412, open24h: true },
  { id: 'gs_008', name: 'Total Al Majaz', brand: 'Total', lat: 25.3412, lng: 55.3812, open24h: false },
];

// ============================================================
// VOICE SCRIPTS PER LANGUAGE
// ============================================================
export const VOICE_SCRIPTS = {
  en: {
    reduceSpeed: 'Reduce speed',
    speedCamera: (dist) => `Speed camera, ${dist}`,
    redLightCamera: (dist) => `Red light camera, ${dist}`,
    overLimit: (over) => `${over} kilometres over the limit`,
    moveRight: 'Move right',
    moveLeft: 'Move left',
    keepLane: 'Keep current lane',
    uturnLane: 'U-turn ahead, move to rightmost lane',
    laneEnds: 'Lane ends, merge left',
    salikGate: (dist) => `Salik gate, ${dist}`,
    fuelLow: 'Fuel low',
    fuelStation: (name, dist) => `${name}, ${dist}`,
    criticalFuel: 'Critical fuel, stop at next station',
    routeUpdated: 'Route updated',
    recalculating: 'Recalculating',
    stopAdded: 'Stop added',
    fasterRoute: (min) => `Faster route available, saves ${min} minutes`,
    roadblock: 'Road block reported ahead',
    accident: 'Accident reported ahead',
    prayerTime: 'Prayer time approaching, expect congestion',
    salikLowBalance: 'Salik balance low, please top up',
    schoolZone: 'School zone, twenty five kilometres per hour',
    laneChangeSoon: (lane, dist) => `Move to lane ${lane} in ${dist}`,
    laneChangeNow: (lane) => `Move to lane ${lane} now`,
    laneChangeLate: 'Adjust at next junction',
    roundabout: (exit) => `Roundabout, take ${exit}`,
    safeTurnLeft: 'Safe to change left',
    safeTurnRight: 'Safe to change right',
    stayLane: 'Stay in current lane',
  },
  ar: {
    reduceSpeed: 'خفف السرعة',
    speedCamera: (dist) => `كاميرا سرعة، ${dist}`,
    redLightCamera: (dist) => `كاميرا إشارة، ${dist}`,
    overLimit: (over) => `تجاوزت الحد بـ ${over} كيلومتر`,
    moveRight: 'انتقل لليمين',
    moveLeft: 'انتقل لليسار',
    keepLane: 'حافظ على مسارك',
    uturnLane: 'استدارة قريبة، انتقل للمسار الأيمن',
    laneEnds: 'المسار ينتهي، اندمج يساراً',
    salikGate: (dist) => `بوابة سالك، ${dist}`,
    fuelLow: 'الوقود منخفض',
    fuelStation: (name, dist) => `${name}، ${dist}`,
    criticalFuel: 'وقود حرج، توقف عند أقرب محطة',
    routeUpdated: 'تم تحديث المسار',
    recalculating: 'إعادة الحساب',
    stopAdded: 'تمت إضافة توقف',
    fasterRoute: (min) => `مسار أسرع متاح، يوفر ${min} دقيقة`,
    roadblock: 'طريق مغلق أمامك',
    accident: 'حادث مُبلَّغ عنه أمامك',
    prayerTime: 'وقت الصلاة قريب، توقع ازدحاماً',
    salikLowBalance: 'رصيد سالك منخفض، يرجى التعبئة',
    schoolZone: 'منطقة مدرسية، خمسة وعشرون كيلومتراً',
    laneChangeSoon: (lane, dist) => `انتقل إلى المسار ${lane} بعد ${dist}`,
    laneChangeNow: (lane) => `انتقل إلى المسار ${lane} الآن`,
    laneChangeLate: 'عدّل عند التقاطع التالي',
    roundabout: (exit) => `دوار، خذ المخرج ${exit}`,
    safeTurnLeft: 'آمن للتغيير يساراً',
    safeTurnRight: 'آمن للتغيير يميناً',
    stayLane: 'ابق في مسارك الحالي',
  },
  hi: {
    reduceSpeed: 'गति कम करें',
    speedCamera: (dist) => `स्पीड कैमरा, ${dist}`,
    overLimit: (over) => `सीमा से ${over} किलोमीटर अधिक`,
    moveRight: 'दाईं ओर जाएं',
    moveLeft: 'बाईं ओर जाएं',
    keepLane: 'लेन बनाए रखें',
    salikGate: (dist) => `सालिक गेट, ${dist}`,
    fuelLow: 'ईंधन कम है',
    routeUpdated: 'मार्ग अपडेट हुआ',
    recalculating: 'पुनर्गणना',
    schoolZone: 'स्कूल क्षेत्र, पच्चीस किलोमीटर',
  },
  ur: {
    reduceSpeed: 'رفتار کم کریں',
    speedCamera: (dist) => `اسپیڈ کیمرہ، ${dist}`,
    overLimit: (over) => `حد سے ${over} کلومیٹر زیادہ`,
    moveRight: 'دائیں جائیں',
    moveLeft: 'بائیں جائیں',
    keepLane: 'لین برقرار رکھیں',
    salikGate: (dist) => `سالک گیٹ، ${dist}`,
    fuelLow: 'ایندھن کم ہے',
    routeUpdated: 'راستہ اپڈیٹ ہوا',
    recalculating: 'دوبارہ حساب',
    schoolZone: 'اسکول زون، پچیس کلومیٹر',
  },
  tl: {
    reduceSpeed: 'Bawasan ang bilis',
    speedCamera: (dist) => `Speed camera, ${dist}`,
    overLimit: (over) => `${over} kilometro hihigit sa limitasyon`,
    moveRight: 'Lumipat sa kanan',
    moveLeft: 'Lumipat sa kaliwa',
    keepLane: 'Manatili sa kasalukuyang lane',
    salikGate: (dist) => `Salik gate, ${dist}`,
    fuelLow: 'Mababa ang gasolina',
    routeUpdated: 'Na-update ang ruta',
    recalculating: 'Kinakalkula muli',
    schoolZone: 'School zone, dalawampu\'t limang kilometro',
  },
  ml: {
    reduceSpeed: 'വേഗത കുറയ്ക്കുക',
    speedCamera: (dist) => `സ്പീഡ് ക്യാമറ, ${dist}`,
    overLimit: (over) => `പരിധി കവിഞ്ഞ് ${over} കിലോമീറ്റർ`,
    moveRight: 'വലത്തോട്ട് മാറുക',
    moveLeft: 'ഇടത്തോട്ട് മാറുക',
    keepLane: 'ലെൻ നിലനിർത്തുക',
    salikGate: (dist) => `സാലിക് ഗേറ്റ്, ${dist}`,
    fuelLow: 'ഇന്ധനം കുറവ്',
    routeUpdated: 'റൂട്ട് അപ്ഡേറ്റ് ചെയ്തു',
    recalculating: 'പുനഃകണക്കാക്കുന്നു',
    schoolZone: 'സ്കൂൾ സോൺ, ഇരുപത്തഞ്ച് കിലോമീറ്റർ',
  },
  ta: {
    reduceSpeed: 'வேகத்தை குறைக்கவும்',
    speedCamera: (dist) => `வேக கேமரா, ${dist}`,
    overLimit: (over) => `வரம்பை ${over} கிலோமீட்டர் மீறியது`,
    moveRight: 'வலதுபுறம் செல்லவும்',
    moveLeft: 'இடதுபுறம் செல்லவும்',
    keepLane: 'தற்போதைய லேனில் இருக்கவும்',
    salikGate: (dist) => `சாலிக் கேட், ${dist}`,
    fuelLow: 'எரிபொருள் குறைவாக உள்ளது',
    routeUpdated: 'பாதை புதுப்பிக்கப்பட்டது',
    recalculating: 'மீண்டும் கணக்கிடுகிறது',
    schoolZone: 'பள்ளி மண்டலம், இருபத்தைந்து கிலோமீட்டர்',
  },
  bn: {
    reduceSpeed: 'গতি কমান',
    speedCamera: (dist) => `স্পিড ক্যামেরা, ${dist}`,
    overLimit: (over) => `সীমা ${over} কিলোমিটার অতিক্রম`,
    moveRight: 'ডানদিকে যান',
    moveLeft: 'বামদিকে যান',
    keepLane: 'বর্তমান লেনে থাকুন',
    salikGate: (dist) => `সালিক গেট, ${dist}`,
    fuelLow: 'জ্বালানি কম',
    routeUpdated: 'রুট আপডেট হয়েছে',
    recalculating: 'পুনরায় গণনা',
    schoolZone: 'স্কুল জোন, পঁচিশ কিলোমিটার',
  },
  ne: {
    reduceSpeed: 'गति घटाउनुस्',
    speedCamera: (dist) => `स्पिड क्यामेरा, ${dist}`,
    overLimit: (over) => `सीमा ${over} किलोमिटर नाघ्यो`,
    moveRight: 'दायाँ जानुस्',
    moveLeft: 'बायाँ जानुस्',
    keepLane: 'हालको लेन राख्नुस्',
    salikGate: (dist) => `सालिक ढोका, ${dist}`,
    fuelLow: 'इन्धन कम छ',
    routeUpdated: 'मार्ग अपडेट भयो',
    recalculating: 'पुनः गणना',
    schoolZone: 'विद्यालय क्षेत्र, पच्चीस किलोमिटर',
  },
};

// ============================================================
// SPEED → LANE MAPPING
// ============================================================
export const SPEED_LANE_MAP = [
  { minSpeed: 0,   maxSpeed: 40,  recommendedLane: 1, label: 'Rightmost lane' },
  { minSpeed: 41,  maxSpeed: 60,  recommendedLane: 2, label: 'Lane 2' },
  { minSpeed: 61,  maxSpeed: 80,  recommendedLane: 3, label: 'Lane 2 or 3' },
  { minSpeed: 81,  maxSpeed: 100, recommendedLane: 3, label: 'Lane 3' },
  { minSpeed: 101, maxSpeed: 120, recommendedLane: 4, label: 'Fast lane' },
  { minSpeed: 121, maxSpeed: 999, recommendedLane: -1, label: 'Reduce speed immediately' },
];

// ============================================================
// OBD-II PID CODES
// ============================================================
export const OBD_PIDS = {
  FUEL_LEVEL: '012F',
  VEHICLE_SPEED: '010D',
  ENGINE_RPM: '010C',
  COOLANT_TEMP: '0105',
  THROTTLE: '0111',
  FUEL_FLOW: '015E',
  AMBIENT_TEMP: '0146',
};

// ============================================================
// SUV DEFAULT SPECS
// ============================================================
export const SUV_DEFAULTS = {
  tankSizeLiters: 70,
  avgConsumptionCity: 12.5,
  avgConsumptionHighway: 9.5,
  fuelType: 'special_95',
  reservePercent: 10,
  warningPercent: 25,
};

// ============================================================
// ALERT DISTANCES
// ============================================================
export const ALERT_DISTANCES = {
  camera: { far: 1000, mid: 500, near: 200 },
  salik: { far: 800, mid: 400 },
  school: { far: 300, near: 100 },
  fuelStation: { critical: 2000, warning: 5000 },
};

// ============================================================
// LANE CHANGE FORMULA
// Distance = (speed × 2.5) + (lanes_to_cross × 80)
// ============================================================
export const calcLaneChangeDistance = (speedKmh, lanesToCross = 1) => {
  return Math.round((speedKmh * 2.5) + (lanesToCross * 80));
};
