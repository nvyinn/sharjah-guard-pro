import { createClient } from '@supabase/supabase-js';
import { CONFIG } from '../constants';

const supabase = createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);

export const REPORT_TYPES = {
  ROADBLOCK:    { id: 'roadblock',    label: 'Road Block',      icon: '🚧', expires: 2 },
  ACCIDENT:     { id: 'accident',     label: 'Accident',        icon: '🚨', expires: 2 },
  NEW_ROAD:     { id: 'new_road',     label: 'New Road',        icon: '🛣️',  expires: null },
  NEW_SIGNAL:   { id: 'new_signal',   label: 'New Signal',      icon: '🚦', expires: null },
  NEW_LANE:     { id: 'new_lane',     label: 'New Lane',        icon: '➡️',  expires: null },
  SPEED_BUMP:   { id: 'speed_bump',   label: 'Speed Bump',      icon: '⚠️', expires: null },
  NEW_CAMERA:   { id: 'new_camera',   label: 'New Camera',      icon: '📷', expires: null },
  CONSTRUCTION: { id: 'construction', label: 'Construction',    icon: '🏗️',  expires: 72 },
  NEW_PLACE:    { id: 'new_place',    label: 'New Place',       icon: '📍', expires: null },
  POLICE:       { id: 'police',       label: 'Police Ahead',    icon: '👮', expires: 1 },
  FOG:          { id: 'fog',          label: 'Fog / Low Vis',   icon: '🌫️',  expires: 3 },
};

class SupabaseService {

  // ── Submit a community report ─────────────────────────────
  async submitReport({ type, lat, lng, description, userId }) {
    const reportType = REPORT_TYPES[type];
    const expiresAt = reportType?.expires
      ? new Date(Date.now() + reportType.expires * 3600 * 1000).toISOString()
      : null;

    const { data, error } = await supabase
      .from('community_reports')
      .insert([{
        type,
        lat,
        lng,
        description: description || reportType?.label,
        user_id: userId,
        expires_at: expiresAt,
        verified: false,
        upvotes: 0,
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // ── Fetch reports near current position ───────────────────
  async getNearbyReports(lat, lng, radiusKm = 5) {
    const { data, error } = await supabase
      .from('community_reports')
      .select('*')
      .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
      .order('created_at', { ascending: false });

    if (error) return [];

    // Filter by radius (Haversine approximation)
    return (data || []).filter(r => {
      const dist = this.distanceKm(lat, lng, r.lat, r.lng);
      return dist <= radiusKm;
    }).map(r => ({
      ...r,
      distanceM: Math.round(this.distanceKm(lat, lng, r.lat, r.lng) * 1000),
      reportMeta: REPORT_TYPES[r.type] || {},
    }));
  }

  // ── Subscribe to real-time reports ────────────────────────
  subscribeToReports(lat, lng, onUpdate) {
    return supabase
      .channel('community_reports')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'community_reports',
      }, (payload) => {
        const r = payload.new;
        const dist = this.distanceKm(lat, lng, r.lat, r.lng);
        if (dist <= 5) onUpdate(r);
      })
      .subscribe();
  }

  // ── Upvote a report ───────────────────────────────────────
  async upvoteReport(id) {
    const { error } = await supabase.rpc('increment_upvotes', { report_id: id });
    if (error) console.warn('Upvote error:', error);
  }

  // ── User auth ─────────────────────────────────────────────
  async signUp(email, password) {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
    return data;
  }

  async signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  }

  async signOut() {
    await supabase.auth.signOut();
  }

  getSession() {
    return supabase.auth.getSession();
  }

  onAuthChange(callback) {
    return supabase.auth.onAuthStateChange(callback);
  }

  // ── Save user profile ─────────────────────────────────────
  async saveProfile(userId, data) {
    const { error } = await supabase
      .from('user_profiles')
      .upsert({ user_id: userId, ...data });
    if (error) throw error;
  }

  async getProfile(userId) {
    const { data } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('user_id', userId)
      .single();
    return data;
  }

  // ── Haversine distance ────────────────────────────────────
  distanceKm(lat1, lng1, lat2, lng2) {
    const R = 6371;
    const dLat = this.toRad(lat2 - lat1);
    const dLng = this.toRad(lng2 - lng1);
    const a = Math.sin(dLat / 2) ** 2 +
      Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) *
      Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  toRad(deg) { return deg * Math.PI / 180; }
}

export const supabaseClient = supabase;
export default new SupabaseService();
