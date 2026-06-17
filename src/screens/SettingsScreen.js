import React from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Switch,
} from 'react-native';
import useStore from '../store';
import { Colors } from '../constants/Colors';

const LANGUAGES = [
  { code: 'en', label: 'English', native: 'English 🇬🇧' },
  { code: 'ar', label: 'Arabic', native: 'العربية 🇦🇪' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी 🇮🇳' },
  { code: 'ur', label: 'Urdu', native: 'اردو 🇵🇰' },
  { code: 'tl', label: 'Filipino', native: 'Filipino 🇵🇭' },
  { code: 'ml', label: 'Malayalam', native: 'മലയാളം 🇮🇳' },
  { code: 'ta', label: 'Tamil', native: 'தமிழ் 🇮🇳' },
  { code: 'bn', label: 'Bengali', native: 'বাংলা 🇧🇩' },
  { code: 'ne', label: 'Nepali', native: 'नेपाली 🇳🇵' },
];

export default function SettingsScreen() {
  const {
    language, setLanguage,
    avoidSalik, setAvoidSalik,
    isPremium,
    isRamadanMode, setRamadanMode,
    isFogMode, setFogMode,
    isHUDMode, setHUDMode,
    fuelType, tankSizeLiters,
  } = useStore();

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.content}>

        {/* Plan banner */}
        <View style={[styles.planBanner, isPremium && styles.planBannerPremium]}>
          <Text style={styles.planIcon}>{isPremium ? '👑' : '🆓'}</Text>
          <View style={styles.planText}>
            <Text style={styles.planTitle}>{isPremium ? 'Premium Plan' : 'Basic Plan — Free'}</Text>
            <Text style={styles.planSub}>
              {isPremium
                ? 'Fastest routes · Salik enabled · Full AI lane guidance'
                : 'Everything included · No ads · Optional Salik'}
            </Text>
          </View>
          {!isPremium && (
            <TouchableOpacity style={styles.upgradeBtn}>
              <Text style={styles.upgradeBtnText}>Upgrade</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Voice language */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🗣️ Voice Language</Text>
          <View style={styles.langGrid}>
            {LANGUAGES.map(lang => (
              <TouchableOpacity
                key={lang.code}
                style={[styles.langBtn, language === lang.code && styles.langBtnActive]}
                onPress={() => setLanguage(lang.code)}
              >
                <Text style={[styles.langText, language === lang.code && styles.langTextActive]}>
                  {lang.native}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Route preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🛣️ Route Preferences</Text>

          <View style={styles.toggleRow}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleLabel}>Avoid Salik Gates</Text>
              <Text style={styles.toggleSub}>
                {avoidSalik
                  ? 'Routes will avoid toll roads'
                  : 'Salik routes allowed'}
              </Text>
            </View>
            <Switch
              value={avoidSalik}
              onValueChange={setAvoidSalik}
              trackColor={{ false: Colors.border2, true: Colors.accent }}
              thumbColor={avoidSalik ? Colors.text : Colors.muted}
            />
          </View>

          {isPremium && (
            <View style={styles.premiumNote}>
              <Text style={styles.premiumNoteText}>
                👑 Premium: Fastest + Salik routes always optimized
              </Text>
            </View>
          )}
        </View>

        {/* Smart modes */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🧠 Smart Modes</Text>

          {[
            { key: 'ramadan', label: 'Ramadan Mode', sub: 'Adjusted alerts for Ramadan driving', icon: '🌙', value: isRamadanMode, setter: setRamadanMode },
            { key: 'fog', label: 'Fog / Sandstorm Mode', sub: 'Enhanced low-visibility warnings', icon: '🌫️', value: isFogMode, setter: setFogMode },
            { key: 'hud', label: 'HUD Windshield Mode', sub: 'Mirrored display for windshield mount', icon: '📱', value: isHUDMode, setter: setHUDMode },
          ].map(m => (
            <View key={m.key} style={styles.toggleRow}>
              <View style={styles.toggleInfo}>
                <Text style={styles.toggleLabel}>{m.icon} {m.label}</Text>
                <Text style={styles.toggleSub}>{m.sub}</Text>
              </View>
              <Switch
                value={m.value}
                onValueChange={m.setter}
                trackColor={{ false: Colors.border2, true: Colors.accent }}
                thumbColor={m.value ? Colors.text : Colors.muted}
              />
            </View>
          ))}
        </View>

        {/* Fuel settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⛽ Fuel Settings</Text>
          <View style={styles.fuelTypes}>
            {[
              { id: 'e_plus_91', label: 'E-Plus 91', price: '2.67' },
              { id: 'special_95', label: 'Special 95', price: '2.78' },
              { id: 'super_98', label: 'Super 98', price: '2.90' },
              { id: 'diesel', label: 'Diesel', price: '2.89' },
            ].map(f => (
              <TouchableOpacity
                key={f.id}
                style={[styles.fuelBtn, fuelType === f.id && styles.fuelBtnActive]}
                onPress={() => useStore.getState().setFuelData({ fuelType: f.id })}
              >
                <Text style={[styles.fuelLabel, fuelType === f.id && styles.fuelLabelActive]}>{f.label}</Text>
                <Text style={styles.fuelPrice}>AED {f.price}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.fuelNote}>UAE MOCAE prices — June 2026</Text>
        </View>

        {/* App info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ℹ️ About</Text>
          <View style={styles.infoCard}>
            <Text style={styles.infoText}>SharjahGuard Pro v1.0.0</Text>
            <Text style={styles.infoSub}>Built for Sharjah & UAE roads 🇦🇪</Text>
            <Text style={styles.infoSub}>Camera database updated June 2026</Text>
          </View>
        </View>

      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  content: { padding: 16, gap: 20, paddingBottom: 40 },

  planBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1.5,
    borderColor: Colors.border2,
  },
  planBannerPremium: { borderColor: Colors.premium },
  planIcon: { fontSize: 32 },
  planText: { flex: 1 },
  planTitle: { fontSize: 15, fontWeight: '800', color: Colors.text },
  planSub: { fontSize: 11, color: Colors.muted, marginTop: 3 },
  upgradeBtn: {
    backgroundColor: Colors.accent,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  upgradeBtnText: { color: 'white', fontWeight: '800', fontSize: 13 },

  section: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.muted,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 4,
  },

  langGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  langBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: Colors.surface2,
    borderWidth: 1,
    borderColor: Colors.border2,
  },
  langBtnActive: { borderColor: Colors.accent, backgroundColor: 'rgba(0,180,216,0.1)' },
  langText: { fontSize: 13, color: Colors.muted, fontWeight: '600' },
  langTextActive: { color: Colors.accent },

  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  toggleInfo: { flex: 1, marginRight: 12 },
  toggleLabel: { fontSize: 14, color: Colors.text, fontWeight: '700' },
  toggleSub: { fontSize: 11, color: Colors.muted, marginTop: 2 },

  premiumNote: {
    backgroundColor: 'rgba(255,215,0,0.08)',
    borderRadius: 8,
    padding: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,215,0,0.2)',
  },
  premiumNoteText: { fontSize: 11, color: Colors.premium },

  fuelTypes: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  fuelBtn: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: Colors.surface2,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border2,
    padding: 10,
    alignItems: 'center',
  },
  fuelBtnActive: { borderColor: Colors.accent, backgroundColor: 'rgba(0,180,216,0.1)' },
  fuelLabel: { fontSize: 13, color: Colors.text, fontWeight: '700' },
  fuelLabelActive: { color: Colors.accent },
  fuelPrice: { fontSize: 11, color: Colors.muted, marginTop: 2 },
  fuelNote: { fontSize: 10, color: Colors.muted, textAlign: 'center' },

  infoCard: { gap: 4 },
  infoText: { fontSize: 14, color: Colors.text, fontWeight: '700' },
  infoSub: { fontSize: 12, color: Colors.muted },
});
