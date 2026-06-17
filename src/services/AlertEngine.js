import * as Haptics from 'expo-haptics';
import useStore from '../store';
import VoiceService from './VoiceService';
import {
  SHARJAH_CAMERAS, SALIK_GATES, SCHOOL_ZONES, SCHOOL_HOURS,
  GAS_STATIONS, ALERT_DISTANCES, SUV_DEFAULTS, calcLaneChangeDistance, SPEED_LANE_MAP,
} from '../constants';

const distanceM = (lat1, lng1, lat2, lng2) => {
  const R = 6371000;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const isSchoolHoursActive = () => {
  const now = new Date();
  const day = now.getDay();
  const hour = now.getHours();
  const { morning, afternoon, activeDays } = SCHOOL_HOURS;
  if (!activeDays.includes(day)) return false;
  return (hour >= morning.start && hour < morning.end) ||
         (hour >= afternoon.start && hour < afternoon.end);
};

class AlertEngine {
  constructor() {
    this.lastVibrate = 0;
    this.speedingActive = false;
    this.vibInterval = null;
  }

  // ── Main tick — called every 2 seconds ───────────────────
  tick(location) {
    if (!location) return;
    const { latitude: lat, longitude: lng } = location.coords;
    const state = useStore.getState();
    const speed = state.speed;

    this.checkSpeedLimit(speed, state);
    this.checkCameras(lat, lng, speed);
    this.checkSalik(lat, lng, state);
    this.checkSchoolZones(lat, lng, state);
    this.checkFuel(state);
    this.checkLaneRecommendation(speed, state);
    this.checkCommunityReports(lat, lng, state);
  }

  // ── Speed limit check ─────────────────────────────────────
  checkSpeedLimit(speed, state) {
    const limit = state.currentSpeedLimit;
    const tolerance = 5; // UAE cameras usually allow +5 tolerance... don't rely on this

    if (speed > limit) {
      const over = speed - limit;
      if (!this.speedingActive) {
        this.speedingActive = true;
        VoiceService.speakReduceSpeed();
        this.startSpeedVibration();
      }
      if (over > 20) this.vibrate('heavy');
    } else {
      if (this.speedingActive) {
        this.speedingActive = false;
        this.stopSpeedVibration();
      }
      if (speed >= limit - 5) {
        // Approaching limit warning
        VoiceService.speakReduceSpeed();
      }
    }
  }

  // ── Camera proximity check ────────────────────────────────
  checkCameras(lat, lng, speed) {
    const nearby = SHARJAH_CAMERAS
      .map(cam => ({ ...cam, dist: distanceM(lat, lng, cam.lat, cam.lng) }))
      .filter(cam => cam.dist <= 1500)
      .sort((a, b) => a.dist - b.dist);

    useStore.getState().setNearbyCameras(nearby);

    const nearest = nearby[0];
    useStore.getState().setNearestCamera(nearest || null);

    if (!nearest) return;

    const { far, mid, near } = ALERT_DISTANCES.camera;

    if (nearest.dist <= near) {
      VoiceService.speakCamera(nearest.dist, nearest.type);
      this.vibrate('medium');
    } else if (nearest.dist <= mid) {
      VoiceService.speakCamera(nearest.dist, nearest.type);
    } else if (nearest.dist <= far) {
      VoiceService.speakCamera(nearest.dist, nearest.type);
    }
  }

  // ── Salik gate check ──────────────────────────────────────
  checkSalik(lat, lng, state) {
    const nearby = SALIK_GATES
      .map(g => ({ ...g, dist: distanceM(lat, lng, g.lat, g.lng) }))
      .filter(g => g.dist <= 1000)
      .sort((a, b) => a.dist - b.dist);

    const nearest = nearby[0];
    useStore.getState().setNearbySalik(nearest || null);

    if (!nearest) return;

    const { far, mid } = ALERT_DISTANCES.salik;
    if (nearest.dist <= mid) {
      VoiceService.speakSalik(nearest.dist);
    } else if (nearest.dist <= far) {
      VoiceService.speakSalik(nearest.dist);
    }

    // Balance warning
    const balance = state.salikBalance;
    if (balance !== null && balance < 10) {
      VoiceService.speakSalikLowBalance();
    }
  }

  // ── School zone check ─────────────────────────────────────
  checkSchoolZones(lat, lng, state) {
    const active = isSchoolHoursActive();
    let inZone = false;
    let zoneLimit = 60;

    for (const zone of SCHOOL_ZONES) {
      const dist = distanceM(lat, lng, zone.lat, zone.lng);
      if (dist <= zone.radius) {
        inZone = true;
        zoneLimit = active ? zone.limit : 40;
        break;
      }
    }

    if (inZone) {
      if (!state.isInSchoolZone) {
        VoiceService.speakSchoolZone();
      }
      useStore.getState().setSchoolZone(true, active);
      useStore.getState().setSpeedLimit(zoneLimit, 'school');
    } else if (state.isInSchoolZone) {
      useStore.getState().setSchoolZone(false, false);
    }
  }

  // ── Fuel check ────────────────────────────────────────────
  checkFuel(state) {
    const { fuelPercent, rangeKm, nearbyStations } = state;
    if (fuelPercent === null) return;

    if (fuelPercent <= 10) {
      VoiceService.speakCriticalFuel();
      this.vibrate('heavy');
      // Find nearest open station
      const nearest = nearbyStations[0];
      if (nearest) VoiceService.speakFuelStation(nearest.name, nearest.distM || 0);
    } else if (fuelPercent <= 25) {
      VoiceService.speakFuelLow();
    }

    if (rangeKm !== null && rangeKm < 20) {
      VoiceService.speakCriticalFuel();
    }
  }

  // ── Lane recommendation by speed ─────────────────────────
  checkLaneRecommendation(speed, state) {
    const map = SPEED_LANE_MAP.find(m => speed >= m.minSpeed && speed <= m.maxSpeed);
    if (!map) return;

    const recommended = map.recommendedLane;
    const current = state.currentLane;
    const total = state.totalLanes;

    if (recommended === -1) {
      // Over max speed
      VoiceService.speakReduceSpeed();
      return;
    }

    // Clamp to available lanes
    const target = Math.min(recommended, total);

    // If next junction requires specific lane — override
    const junction = state.nextJunction;
    let finalTarget = target;

    if (junction && junction.distanceM < calcLaneChangeDistance(speed, Math.abs(target - current))) {
      finalTarget = junction.requiredLane || target;
    }

    if (finalTarget !== current) {
      const urgency = this.getLaneUrgency(speed, current, finalTarget, junction);
      const dist = calcLaneChangeDistance(speed, Math.abs(finalTarget - current));

      useStore.getState().setLaneData({
        recommendedLane: finalTarget,
        laneChangeDistance: dist,
        laneChangeUrgency: urgency,
        laneInstruction: finalTarget > current ? 'moveRight' : 'moveLeft',
      });

      if (urgency === 'now') VoiceService.speakLaneChange(finalTarget, dist, 'now');
      else if (urgency === 'late') VoiceService.speakLaneChange(finalTarget, 0, 'late');
      else if (urgency === 'prepare') VoiceService.speakLaneChange(finalTarget, dist, 'prepare');
    } else {
      useStore.getState().setLaneData({
        recommendedLane: finalTarget,
        laneChangeUrgency: 'none',
        laneInstruction: null,
      });
    }
  }

  getLaneUrgency(speed, current, target, junction) {
    if (!junction) return 'prepare';
    const dist = junction.distanceM;
    const needed = calcLaneChangeDistance(speed, Math.abs(target - current));

    if (dist < 100) return 'late';
    if (dist < needed * 0.5) return 'now';
    if (dist < needed) return 'prepare';
    return 'none';
  }

  // ── Community reports check ───────────────────────────────
  checkCommunityReports(lat, lng, state) {
    const reports = state.communityReports || [];
    const near = reports.filter(r => r.distanceM < 1000);

    for (const r of near) {
      if (r.type === 'roadblock' || r.type === 'accident') {
        VoiceService.speakCommunityReport(r.type);
      }
    }
  }

  // ── Vibration patterns ────────────────────────────────────
  vibrate(intensity = 'light') {
    const now = Date.now();
    if (now - this.lastVibrate < 2000) return;
    this.lastVibrate = now;

    if (intensity === 'heavy') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } else if (intensity === 'medium') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  }

  startSpeedVibration() {
    if (this.vibInterval) return;
    this.vibInterval = setInterval(() => {
      if (useStore.getState().speed > useStore.getState().currentSpeedLimit) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      } else {
        this.stopSpeedVibration();
      }
    }, 3000);
  }

  stopSpeedVibration() {
    if (this.vibInterval) {
      clearInterval(this.vibInterval);
      this.vibInterval = null;
    }
  }

  destroy() {
    this.stopSpeedVibration();
  }
}

export default new AlertEngine();
