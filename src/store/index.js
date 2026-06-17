import { create } from 'zustand';

const useStore = create((set, get) => ({
  // ── User & Subscription ──────────────────────────────────
  user: null,
  isPremium: false,
  language: 'en',
  avoidSalik: true, // basic default

  // ── GPS & Speed ──────────────────────────────────────────
  location: null,
  speed: 0,          // km/h from GPS
  obdSpeed: 0,       // km/h from OBD
  heading: 0,
  accuracy: 0,
  isTracking: false,

  // ── Speed Limits ─────────────────────────────────────────
  currentSpeedLimit: 60,
  speedLimitSource: 'default', // 'here' | 'school' | 'default'
  isInSchoolZone: false,
  schoolZoneActive: false,

  // ── Lane Data ────────────────────────────────────────────
  totalLanes: 4,
  currentLane: 2,
  recommendedLane: 2,
  laneChangeDistance: 0,
  laneChangeUrgency: 'none', // 'none' | 'prepare' | 'now' | 'late'
  nextJunction: null,
  laneInstruction: null,

  // ── Cameras & Hazards ────────────────────────────────────
  nearbyCameras: [],
  nearestCamera: null,
  nearbySalik: null,
  communityReports: [],

  // ── Fuel & OBD ───────────────────────────────────────────
  obdConnected: false,
  obdDevice: null,
  fuelPercent: null,
  fuelLiters: null,
  rangeKm: null,
  engineRpm: 0,
  coolantTemp: 0,
  throttlePos: 0,
  fuelFlowRate: 0,
  nearbyStations: [],
  fuelType: 'special_95',
  tankSizeLiters: 70,

  // ── Navigation & Route ───────────────────────────────────
  isNavigating: false,
  destination: null,
  waypoints: [],
  currentRoute: null,
  alternativeRoutes: [],
  distanceToDestination: null,
  timeToDestination: null,
  nextInstruction: null,
  fasterRouteAvailable: false,
  fasterRouteSavings: 0,

  // ── Salik ────────────────────────────────────────────────
  salikBalance: null,
  salikEnabled: false,

  // ── Alerts ───────────────────────────────────────────────
  activeAlerts: [],
  lastAlertTime: {},
  isSpeaking: false,

  // ── UI ───────────────────────────────────────────────────
  isHUDMode: false,
  isRamadanMode: false,
  isFogMode: false,
  nightMode: false,
  showReportModal: false,
  showStopPanel: false,

  // ── Stats ────────────────────────────────────────────────
  maxSpeed: 0,
  avgSpeed: 0,
  speedingSeconds: 0,
  laneChanges: 0,
  tripDistance: 0,
  tripStartTime: null,
  salikSpentToday: 0,
  fuelSpentToday: 0,

  // ── Actions ──────────────────────────────────────────────
  setUser: (user) => set({ user }),
  setIsPremium: (val) => set({ isPremium: val }),
  setLanguage: (lang) => set({ language: lang }),
  setAvoidSalik: (val) => set({ avoidSalik: val }),

  setLocation: (loc) => set({ location: loc }),
  setSpeed: (spd) => {
    const state = get();
    const maxSpeed = Math.max(state.maxSpeed, spd);
    const samples = state._speedSamples || [];
    samples.push(spd);
    if (samples.length > 100) samples.shift();
    const avgSpeed = Math.round(samples.reduce((a, b) => a + b, 0) / samples.length);
    set({ speed: spd, maxSpeed, avgSpeed, _speedSamples: samples });
  },
  setHeading: (h) => set({ heading: h }),
  setIsTracking: (val) => set({ isTracking: val }),

  setSpeedLimit: (limit, source) => set({ currentSpeedLimit: limit, speedLimitSource: source }),
  setSchoolZone: (inZone, active) => set({ isInSchoolZone: inZone, schoolZoneActive: active }),

  setLaneData: (data) => set({ ...data }),
  setNearbyCameras: (cams) => set({ nearbyCameras: cams }),
  setNearestCamera: (cam) => set({ nearestCamera: cam }),
  setNearbySalik: (gate) => set({ nearbySalik: gate }),
  setCommunityReports: (reports) => set({ communityReports: reports }),

  setOBDConnected: (val, device = null) => set({ obdConnected: val, obdDevice: device }),
  setFuelData: (data) => set({ ...data }),
  setNearbyStations: (stations) => set({ nearbyStations: stations }),

  setNavigation: (data) => set({ ...data }),
  setIsNavigating: (val) => set({ isNavigating: val }),
  setDestination: (dest) => set({ destination: dest }),
  addWaypoint: (wp) => set((state) => ({ waypoints: [...state.waypoints, wp] })),
  removeWaypoint: (id) => set((state) => ({ waypoints: state.waypoints.filter(w => w.id !== id) })),
  reorderWaypoints: (wps) => set({ waypoints: wps }),
  setCurrentRoute: (route) => set({ currentRoute: route }),
  setFasterRoute: (available, savings) => set({ fasterRouteAvailable: available, fasterRouteSavings: savings }),

  setSalikBalance: (bal) => set({ salikBalance: bal }),
  setSalikEnabled: (val) => set({ salikEnabled: val }),

  addAlert: (alert) => set((state) => ({
    activeAlerts: [alert, ...state.activeAlerts].slice(0, 10),
    lastAlertTime: { ...state.lastAlertTime, [alert.type]: Date.now() },
  })),
  clearAlert: (id) => set((state) => ({
    activeAlerts: state.activeAlerts.filter(a => a.id !== id),
  })),
  setIsSpeaking: (val) => set({ isSpeaking: val }),

  setHUDMode: (val) => set({ isHUDMode: val }),
  setRamadanMode: (val) => set({ isRamadanMode: val }),
  setFogMode: (val) => set({ isFogMode: val }),
  setNightMode: (val) => set({ nightMode: val }),
  setShowReportModal: (val) => set({ showReportModal: val }),
  setShowStopPanel: (val) => set({ showStopPanel: val }),

  resetTrip: () => set({
    maxSpeed: 0, avgSpeed: 0, speedingSeconds: 0,
    laneChanges: 0, tripDistance: 0,
    tripStartTime: new Date().toISOString(),
    salikSpentToday: 0, fuelSpentToday: 0,
    _speedSamples: [],
  }),
}));

export default useStore;
