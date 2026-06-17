import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import useStore from '../store';
import { Colors } from '../constants/Colors';
import { FUEL_PRICES } from '../constants';

export default function FuelWidget() {
  const { fuelPercent, fuelLiters, rangeKm, obdConnected, nearbyStations, fuelType } = useStore();

  if (!obdConnected && fuelPercent === null) return null;

  const fuelColor = fuelPercent === null ? Colors.muted
    : fuelPercent <= 10 ? Colors.danger
    : fuelPercent <= 25 ? Colors.warn
    : Colors.safe;

  const pricePerL = FUEL_PRICES[fuelType] || FUEL_PRICES.special_95;
  const fillCost = fuelLiters !== null
    ? ((70 - fuelLiters) * pricePerL).toFixed(0)
    : null;

  return (
    <View style={styles.container}>
      {/* Fuel bar */}
      <View style={styles.fuelRow}>
        <Text style={styles.fuelIcon}>⛽</Text>
        <View style={styles.barWrap}>
          <View style={styles.barBg}>
            <View style={[styles.barFill, {
              width: `${fuelPercent || 0}%`,
              backgroundColor: fuelColor,
            }]} />
          </View>
          <View style={styles.fuelInfo}>
            <Text style={[styles.fuelPct, { color: fuelColor }]}>
              {fuelPercent !== null ? `${fuelPercent}%` : '--'}
            </Text>
            {fuelLiters !== null && (
              <Text style={styles.fuelLiters}>{fuelLiters}L</Text>
            )}
          </View>
        </View>
        {rangeKm !== null && (
          <View style={styles.rangeBadge}>
            <Text style={[styles.rangeNum, { color: fuelColor }]}>{rangeKm}</Text>
            <Text style={styles.rangeUnit}>km</Text>
          </View>
        )}
      </View>

      {/* Nearest station when fuel low */}
      {fuelPercent !== null && fuelPercent <= 25 && nearbyStations.length > 0 && (
        <View style={styles.stationRow}>
          <Text style={styles.stationIcon}>{nearbyStations[0].brand === 'ENOC' ? '🟡' : nearbyStations[0].brand === 'ADNOC' ? '🟢' : '🔴'}</Text>
          <Text style={styles.stationName}>{nearbyStations[0].name}</Text>
          <Text style={styles.stationDist}>{nearbyStations[0].distM < 1000
            ? `${nearbyStations[0].distM}m`
            : `${(nearbyStations[0].distM / 1000).toFixed(1)}km`}
          </Text>
          {fillCost && <Text style={styles.fillCost}>~AED {fillCost} to fill</Text>}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 50,
    right: 16,
    backgroundColor: 'rgba(17,19,24,0.92)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 10,
    minWidth: 140,
    gap: 8,
  },
  fuelRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  fuelIcon: { fontSize: 16 },
  barWrap: { flex: 1, gap: 4 },
  barBg: {
    height: 6,
    backgroundColor: Colors.border2,
    borderRadius: 3,
    overflow: 'hidden',
  },
  barFill: { height: '100%', borderRadius: 3 },
  fuelInfo: { flexDirection: 'row', justifyContent: 'space-between' },
  fuelPct: { fontSize: 12, fontWeight: '700' },
  fuelLiters: { fontSize: 10, color: Colors.muted },
  rangeBadge: { alignItems: 'center' },
  rangeNum: { fontSize: 16, fontWeight: '900' },
  rangeUnit: { fontSize: 8, color: Colors.muted, letterSpacing: 1 },
  stationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: 6,
    flexWrap: 'wrap',
  },
  stationIcon: { fontSize: 12 },
  stationName: { fontSize: 10, color: Colors.text, fontWeight: '600', flex: 1 },
  stationDist: { fontSize: 10, color: Colors.accent, fontWeight: '700' },
  fillCost: { fontSize: 9, color: Colors.muted, width: '100%' },
});
