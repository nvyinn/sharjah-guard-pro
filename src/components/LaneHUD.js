import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import useStore from '../store';
import { Colors } from '../constants/Colors';

const { width } = Dimensions.get('window');

const URGENCY_COLORS = {
  none: Colors.safe,
  prepare: Colors.warn,
  now: Colors.danger,
  late: Colors.muted,
};

export default function LaneHUD() {
  const {
    totalLanes, currentLane, recommendedLane,
    laneChangeDistance, laneChangeUrgency, laneInstruction,
    nextJunction, speed, isTracking,
  } = useStore();

  if (!isTracking || totalLanes < 2) return null;

  const urgencyColor = URGENCY_COLORS[laneChangeUrgency] || Colors.safe;
  const needsChange = recommendedLane !== currentLane && laneChangeUrgency !== 'none';

  return (
    <View style={styles.container}>
      {/* Lane change instruction */}
      {needsChange && (
        <View style={[styles.instructionBar, { borderColor: urgencyColor }]}>
          <Text style={styles.arrowIcon}>
            {recommendedLane < currentLane ? '⬅️' : '➡️'}
          </Text>
          <View style={styles.instructionText}>
            <Text style={[styles.instructionMain, { color: urgencyColor }]}>
              {laneChangeUrgency === 'late' ? 'Next junction'
                : laneChangeUrgency === 'now' ? `Move ${recommendedLane < currentLane ? 'LEFT' : 'RIGHT'} NOW`
                : `Prepare — move ${recommendedLane < currentLane ? 'left' : 'right'}`}
            </Text>
            {laneChangeUrgency !== 'late' && laneChangeDistance > 0 && (
              <Text style={styles.instructionDist}>
                {laneChangeDistance >= 1000
                  ? `${(laneChangeDistance / 1000).toFixed(1)}km`
                  : `${laneChangeDistance}m`} window
              </Text>
            )}
          </View>
          {nextJunction && (
            <View style={styles.junctionBadge}>
              <Text style={styles.junctionText}>{nextJunction.type || 'Junction'}</Text>
            </View>
          )}
        </View>
      )}

      {/* Lane diagram */}
      <View style={styles.laneRow}>
        {Array.from({ length: totalLanes }, (_, i) => {
          const lane = i + 1;
          const isCurrent = lane === currentLane;
          const isRecommended = lane === recommendedLane;
          const isTarget = isRecommended && needsChange;

          let laneColor = Colors.border2;
          let textColor = Colors.muted;
          let bgColor = 'transparent';

          if (isCurrent) {
            bgColor = 'rgba(0, 180, 216, 0.15)';
            laneColor = Colors.accent;
            textColor = Colors.accent;
          }
          if (isTarget) {
            bgColor = `${urgencyColor}22`;
            laneColor = urgencyColor;
            textColor = urgencyColor;
          }

          return (
            <View
              key={lane}
              style={[
                styles.lane,
                { borderColor: laneColor, backgroundColor: bgColor },
                isCurrent && styles.currentLane,
              ]}
            >
              {/* Lane direction arrows from junction */}
              {nextJunction?.laneArrows?.[lane - 1] && (
                <Text style={[styles.laneArrow, { color: textColor }]}>
                  {nextJunction.laneArrows[lane - 1]}
                </Text>
              )}

              <Text style={[styles.laneNum, { color: textColor }]}>{lane}</Text>

              {isCurrent && <View style={styles.currentDot} />}
              {isTarget && <Text style={styles.targetArrow}>
                {recommendedLane < currentLane ? '←' : '→'}
              </Text>}
            </View>
          );
        })}
      </View>

      {/* Speed-based lane label */}
      <View style={styles.speedLaneInfo}>
        <Text style={styles.speedLaneText}>
          {speed} km/h → {
            speed <= 40 ? 'Rightmost lane' :
            speed <= 60 ? 'Lane 2' :
            speed <= 80 ? 'Lane 2–3' :
            speed <= 100 ? 'Lane 3' :
            speed <= 120 ? 'Fast lane' : '⚠️ Reduce speed'
          }
        </Text>
        {nextJunction && (
          <Text style={styles.junctionInfo}>
            {nextJunction.name} · {nextJunction.distanceM}m
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 100,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    gap: 8,
  },
  instructionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(17,19,24,0.95)',
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 10,
    gap: 10,
  },
  arrowIcon: { fontSize: 24 },
  instructionText: { flex: 1 },
  instructionMain: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  instructionDist: {
    fontSize: 11,
    color: Colors.muted,
    marginTop: 2,
  },
  junctionBadge: {
    backgroundColor: Colors.surface2,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  junctionText: {
    color: Colors.text,
    fontSize: 10,
    fontWeight: '600',
  },
  laneRow: {
    flexDirection: 'row',
    gap: 6,
    backgroundColor: 'rgba(17,19,24,0.92)',
    borderRadius: 14,
    padding: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  lane: {
    flex: 1,
    height: 56,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  currentLane: {
    borderWidth: 2,
  },
  laneArrow: {
    fontSize: 14,
    fontWeight: '700',
  },
  laneNum: {
    fontSize: 18,
    fontWeight: '900',
  },
  currentDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.accent,
  },
  targetArrow: {
    fontSize: 12,
    color: Colors.warn,
    fontWeight: '900',
  },
  speedLaneInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  speedLaneText: {
    fontSize: 11,
    color: Colors.muted,
    fontWeight: '600',
  },
  junctionInfo: {
    fontSize: 11,
    color: Colors.accent,
    fontWeight: '600',
  },
});
