import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import useStore from '../store';
import { Colors } from '../constants/Colors';

export default function SpeedHUD() {
  const { speed, currentSpeedLimit, speedLimitSource, nearestCamera, nearbySalik, isInSchoolZone } = useStore();

  const over = speed - currentSpeedLimit;
  const isOver = speed > currentSpeedLimit;
  const isWarn = speed >= currentSpeedLimit - 5 && !isOver;

  const speedColor = isOver ? Colors.danger : isWarn ? Colors.warn : Colors.safe;

  return (
    <View style={styles.container}>
      {/* Speed display */}
      <View style={[styles.speedBox, isOver && styles.speedBoxDanger, isWarn && styles.speedBoxWarn]}>
        <Text style={[styles.speedNum, { color: speedColor }]}>{speed}</Text>
        <Text style={styles.speedUnit}>km/h</Text>
      </View>

      {/* Speed limit */}
      <View style={styles.limitBox}>
        <View style={styles.limitSign}>
          <Text style={styles.limitNum}>{currentSpeedLimit}</Text>
        </View>
        <Text style={styles.limitLabel}>
          {speedLimitSource === 'school' ? '🏫' : speedLimitSource === 'here' ? '📡' : '📍'}
        </Text>
      </View>

      {/* Over limit badge */}
      {isOver && (
        <View style={styles.overBadge}>
          <Text style={styles.overText}>+{over}</Text>
        </View>
      )}

      {/* Camera ahead */}
      {nearestCamera && nearestCamera.dist < 1000 && (
        <View style={styles.camBadge}>
          <Text style={styles.camIcon}>📷</Text>
          <View>
            <Text style={styles.camDist}>{nearestCamera.dist < 1000
              ? `${Math.round(nearestCamera.dist)}m`
              : `${(nearestCamera.dist / 1000).toFixed(1)}km`}
            </Text>
            <Text style={styles.camFine}>AED {nearestCamera.fine} · {nearestCamera.blackPoints}pts</Text>
          </View>
        </View>
      )}

      {/* Salik ahead */}
      {nearbySalik && nearbySalik.dist < 800 && (
        <View style={styles.salikBadge}>
          <Text style={styles.salikIcon}>🛣️</Text>
          <Text style={styles.salikText}>Salik AED {nearbySalik.toll} · {Math.round(nearbySalik.dist)}m</Text>
        </View>
      )}

      {/* School zone */}
      {isInSchoolZone && (
        <View style={styles.schoolBadge}>
          <Text style={styles.schoolText}>🏫 SCHOOL ZONE</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 50,
    left: 16,
    gap: 8,
    alignItems: 'flex-start',
  },
  speedBox: {
    backgroundColor: 'rgba(17,19,24,0.92)',
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    minWidth: 90,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  speedBoxDanger: { borderColor: Colors.danger },
  speedBoxWarn: { borderColor: Colors.warn },
  speedNum: {
    fontSize: 52,
    fontWeight: '900',
    lineHeight: 56,
    fontVariant: ['tabular-nums'],
  },
  speedUnit: {
    fontSize: 10,
    color: Colors.muted,
    fontWeight: '600',
    letterSpacing: 2,
    marginTop: 2,
  },
  limitBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  limitSign: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'white',
    borderWidth: 4,
    borderColor: '#cc0000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  limitNum: {
    fontSize: 16,
    fontWeight: '900',
    color: '#000',
  },
  limitLabel: { fontSize: 14 },
  overBadge: {
    backgroundColor: Colors.danger,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  overText: {
    color: 'white',
    fontWeight: '900',
    fontSize: 16,
  },
  camBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(17,19,24,0.92)',
    borderRadius: 12,
    padding: 8,
    borderWidth: 1,
    borderColor: Colors.warn,
  },
  camIcon: { fontSize: 20 },
  camDist: { color: Colors.warn, fontWeight: '700', fontSize: 13 },
  camFine: { color: Colors.muted, fontSize: 10 },
  salikBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(17,19,24,0.92)',
    borderRadius: 10,
    padding: 8,
    borderWidth: 1,
    borderColor: Colors.safe,
  },
  salikIcon: { fontSize: 16 },
  salikText: { color: Colors.safe, fontWeight: '700', fontSize: 12 },
  schoolBadge: {
    backgroundColor: 'rgba(255,145,0,0.15)',
    borderRadius: 10,
    padding: 6,
    borderWidth: 1,
    borderColor: Colors.warn,
  },
  schoolText: { color: Colors.warn, fontWeight: '700', fontSize: 11, letterSpacing: 1 },
});
