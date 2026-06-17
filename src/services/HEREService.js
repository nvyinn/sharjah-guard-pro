import axios from 'axios';
import { CONFIG } from '../constants';

const HERE_BASE = 'https://router.hereapi.com/v8';
const HERE_GEOCODE = 'https://geocode.search.hereapi.com/v1';
const HERE_PLACES = 'https://discover.search.hereapi.com/v1';
const HERE_TRAFFIC = 'https://data.traffic.hereapi.com/v7';
const HERE_SPEED = 'https://roads.ls.hereapi.com/routing/6.2';

class HEREService {

  // ── Speed limit for current position ─────────────────────
  async getSpeedLimit(lat, lng) {
    try {
      const url = `${HERE_SPEED}/getlinkinfo.json`;
      const res = await axios.get(url, {
        params: {
          apiKey: CONFIG.HERE_API_KEY,
          waypoint: `geo!${lat},${lng}`,
          linkattributes: 'sp',
        },
        timeout: 3000,
      });
      const link = res.data?.response?.link?.[0];
      if (link?.speedLimit) {
        return {
          limit: Math.round(link.speedLimit * 3.6), // m/s to km/h
          roadName: link.roadName || null,
          laneCount: link.laneCount || null,
        };
      }
      return null;
    } catch (e) {
      return null;
    }
  }

  // ── Route calculation ─────────────────────────────────────
  async calculateRoute(origin, destination, waypoints = [], options = {}) {
    try {
      const {
        avoidSalik = true,
        isPremium = false,
        routeType = 'balanced', // 'fastest' | 'shortest' | 'balanced'
      } = options;

      const originStr = `${origin.lat},${origin.lng}`;
      const destStr = `${destination.lat},${destination.lng}`;

      const waypointStr = waypoints.map(w => `${w.lat},${w.lng}`);

      const params = {
        apiKey: CONFIG.HERE_API_KEY,
        origin: originStr,
        destination: destStr,
        return: 'summary,actions,instructions,polyline,travelSummary',
        transportMode: 'car',
        'vehicle[speedCap]': isPremium ? undefined : 120,
      };

      // Add intermediate waypoints
      waypointStr.forEach((wp, i) => {
        params[`via[${i}]`] = wp;
      });

      // Route optimization
      if (isPremium && routeType === 'fastest') {
        params.routingMode = 'fast';
      } else if (routeType === 'shortest') {
        params.routingMode = 'short';
      } else {
        params.routingMode = 'balanced';
      }

      // Avoid tolls for basic users (or if avoidSalik is on)
      if (avoidSalik && !isPremium) {
        params['avoid[features]'] = 'tollRoad';
      }

      const res = await axios.get(`${HERE_BASE}/routes`, { params, timeout: 5000 });

      const routes = res.data?.routes || [];
      return routes.map(r => this.parseRoute(r));
    } catch (e) {
      console.error('HERE Route error:', e.message);
      return null;
    }
  }

  parseRoute(route) {
    const section = route.sections?.[0];
    return {
      id: route.id,
      distanceMeters: section?.travelSummary?.length || 0,
      durationSeconds: section?.travelSummary?.duration || 0,
      polyline: section?.polyline,
      actions: section?.actions || [],
      hasToll: route.sections?.some(s => s.tolls?.length > 0),
      tollCost: route.sections?.reduce((sum, s) =>
        sum + (s.tolls?.reduce((t, toll) => t + (toll.fares?.[0]?.price?.value || 0), 0) || 0), 0),
    };
  }

  // ── Traffic flow data ─────────────────────────────────────
  async getTrafficFlow(lat, lng, radiusMeters = 500) {
    try {
      const res = await axios.get(`${HERE_TRAFFIC}/flow`, {
        params: {
          apiKey: CONFIG.HERE_API_KEY,
          locationReferencing: 'shape',
          in: `circle:${lat},${lng};r=${radiusMeters}`,
        },
        timeout: 3000,
      });
      return res.data?.results || [];
    } catch (e) {
      return [];
    }
  }

  // ── Places search (gas stations, etc.) ───────────────────
  async searchPlaces(query, lat, lng, radiusMeters = 5000) {
    try {
      const res = await axios.get(`${HERE_PLACES}/discover`, {
        params: {
          apiKey: CONFIG.HERE_API_KEY,
          q: query,
          at: `${lat},${lng}`,
          limit: 10,
          in: `circle:${lat},${lng};r=${radiusMeters}`,
        },
        timeout: 3000,
      });
      return res.data?.items || [];
    } catch (e) {
      return [];
    }
  }

  // ── Geocode a search query ────────────────────────────────
  async geocode(query, lat, lng) {
    try {
      const res = await axios.get(`${HERE_GEOCODE}/geocode`, {
        params: {
          apiKey: CONFIG.HERE_API_KEY,
          q: query,
          at: `${lat},${lng}`,
          limit: 5,
        },
        timeout: 3000,
      });
      return res.data?.items || [];
    } catch (e) {
      return [];
    }
  }

  // ── Reverse geocode position ──────────────────────────────
  async reverseGeocode(lat, lng) {
    try {
      const res = await axios.get(`${HERE_GEOCODE}/revgeocode`, {
        params: {
          apiKey: CONFIG.HERE_API_KEY,
          at: `${lat},${lng}`,
          limit: 1,
        },
        timeout: 3000,
      });
      return res.data?.items?.[0] || null;
    } catch (e) {
      return null;
    }
  }

  // ── Format duration ───────────────────────────────────────
  formatDuration(seconds) {
    const mins = Math.round(seconds / 60);
    if (mins < 60) return `${mins} min`;
    const hrs = Math.floor(mins / 60);
    const rem = mins % 60;
    return `${hrs}h ${rem}m`;
  }

  // ── Format distance ───────────────────────────────────────
  formatDistance(meters) {
    if (meters < 1000) return `${Math.round(meters)}m`;
    return `${(meters / 1000).toFixed(1)}km`;
  }
}

export default new HEREService();
