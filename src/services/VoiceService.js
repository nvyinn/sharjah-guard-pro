import * as Speech from 'expo-speech';
import useStore from '../store';
import { VOICE_SCRIPTS } from '../constants';

const ALERT_COOLDOWNS = {
  speed: 10000,
  camera: 15000,
  salik: 20000,
  lane: 8000,
  fuel: 30000,
  route: 5000,
  school: 20000,
  prayer: 60000,
  community: 15000,
};

const LANGUAGE_CODES = {
  en: 'en-GB',
  ar: 'ar-AE',
  hi: 'hi-IN',
  ur: 'ur-PK',
  tl: 'fil-PH',
  ml: 'ml-IN',
  ta: 'ta-IN',
  bn: 'bn-BD',
  ne: 'ne-NP',
};

class VoiceService {
  constructor() {
    this.queue = [];
    this.isProcessing = false;
    this.lastSpoken = {};
  }

  canSpeak(type) {
    const cooldown = ALERT_COOLDOWNS[type] || 10000;
    const last = this.lastSpoken[type] || 0;
    return Date.now() - last > cooldown;
  }

  formatDistance(meters) {
    const lang = useStore.getState().language;
    if (meters >= 1000) {
      const km = (meters / 1000).toFixed(1);
      if (lang === 'ar') return `${km} كيلومتر`;
      return `${km} kilometres`;
    }
    const rounded = Math.round(meters / 50) * 50;
    if (lang === 'ar') return `${rounded} متر`;
    return `${rounded} metres`;
  }

  getScript() {
    const lang = useStore.getState().language;
    return VOICE_SCRIPTS[lang] || VOICE_SCRIPTS.en;
  }

  async speak(text, type = 'general', priority = 1) {
    if (!text) return;
    if (!this.canSpeak(type)) return;

    this.lastSpoken[type] = Date.now();

    const lang = useStore.getState().language;
    const langCode = LANGUAGE_CODES[lang] || 'en-GB';

    // Stop current if high priority
    if (priority >= 3) {
      Speech.stop();
      this.queue = [];
    }

    this.queue.push({ text, langCode, priority });
    this.queue.sort((a, b) => b.priority - a.priority);

    if (!this.isProcessing) this.processQueue();
  }

  async processQueue() {
    if (this.queue.length === 0) {
      this.isProcessing = false;
      useStore.getState().setIsSpeaking(false);
      return;
    }

    this.isProcessing = true;
    useStore.getState().setIsSpeaking(true);

    const { text, langCode } = this.queue.shift();

    Speech.speak(text, {
      language: langCode,
      rate: 0.9,
      pitch: 1.0,
      onDone: () => this.processQueue(),
      onError: () => this.processQueue(),
    });
  }

  // ── Public alert methods ─────────────────────────────────

  speakSpeedAlert(overBy) {
    const s = this.getScript();
    if (s.overLimit) this.speak(s.overLimit(overBy), 'speed', 2);
  }

  speakReduceSpeed() {
    const s = this.getScript();
    this.speak(s.reduceSpeed, 'speed', 2);
  }

  speakCamera(distanceMeters, type = 'speed') {
    const s = this.getScript();
    const dist = this.formatDistance(distanceMeters);
    const text = type === 'redlight'
      ? s.redLightCamera?.(dist) || `Red light camera, ${dist}`
      : s.speedCamera?.(dist);
    if (text) this.speak(text, 'camera', 2);
  }

  speakSalik(distanceMeters) {
    const s = this.getScript();
    const dist = this.formatDistance(distanceMeters);
    if (s.salikGate) this.speak(s.salikGate(dist), 'salik', 1);
  }

  speakLane(instruction) {
    const s = this.getScript();
    const text = s[instruction];
    if (text) this.speak(typeof text === 'function' ? text() : text, 'lane', 1);
  }

  speakLaneChange(lane, distanceMeters, urgency) {
    const s = this.getScript();
    if (urgency === 'late') {
      if (s.laneChangeLate) this.speak(s.laneChangeLate, 'lane', 3);
    } else if (urgency === 'now') {
      if (s.laneChangeNow) this.speak(s.laneChangeNow(lane), 'lane', 3);
    } else {
      const dist = this.formatDistance(distanceMeters);
      if (s.laneChangeSoon) this.speak(s.laneChangeSoon(lane, dist), 'lane', 1);
    }
  }

  speakFuelLow() {
    const s = this.getScript();
    if (s.fuelLow) this.speak(s.fuelLow, 'fuel', 2);
  }

  speakFuelStation(name, distanceMeters) {
    const s = this.getScript();
    const dist = this.formatDistance(distanceMeters);
    if (s.fuelStation) this.speak(s.fuelStation(name, dist), 'fuel', 2);
  }

  speakCriticalFuel() {
    const s = this.getScript();
    if (s.criticalFuel) this.speak(s.criticalFuel, 'fuel', 3);
  }

  speakRouteUpdated() {
    const s = this.getScript();
    if (s.routeUpdated) this.speak(s.routeUpdated, 'route', 1);
  }

  speakRecalculating() {
    const s = this.getScript();
    if (s.recalculating) this.speak(s.recalculating, 'route', 1);
  }

  speakFasterRoute(minutes) {
    const s = this.getScript();
    if (s.fasterRoute) this.speak(s.fasterRoute(minutes), 'route', 1);
  }

  speakSchoolZone() {
    const s = this.getScript();
    if (s.schoolZone) this.speak(s.schoolZone, 'school', 2);
  }

  speakPrayerTime() {
    const s = this.getScript();
    if (s.prayerTime) this.speak(s.prayerTime, 'prayer', 1);
  }

  speakCommunityReport(type) {
    const s = this.getScript();
    const text = type === 'roadblock' ? s.roadblock : s.accident;
    if (text) this.speak(text, 'community', 2);
  }

  speakSalikLowBalance() {
    const s = this.getScript();
    if (s.salikLowBalance) this.speak(s.salikLowBalance, 'salik', 1);
  }

  speakRoundabout(exitNumber) {
    const s = this.getScript();
    const exits = ['first', 'second', 'third', 'fourth'];
    const exit = exits[exitNumber - 1] || `exit ${exitNumber}`;
    if (s.roundabout) this.speak(s.roundabout(exit), 'lane', 2);
  }

  stop() {
    Speech.stop();
    this.queue = [];
    this.isProcessing = false;
  }
}

export default new VoiceService();
