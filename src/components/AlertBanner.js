import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions } from 'react-native';
import useStore from '../store';
import { Colors } from '../constants/Colors';

const { width } = Dimensions.get('window');

export default function AlertBanner() {
  const { speed, currentSpeedLimit, nearestCamera, nearbySalik, isInSchoolZone } = useStore();
  const slideAnim = useRef(new Animated.Value(-80)).current;
  const prevAlert = useRef(null);

  const over = speed - currentSpeedLimit;
  const isOver = speed > currentSpeedLimit;

  const getAlert = () => {
    if (isOver) return {
      type: 'speed',
      text: `${over} km/h over limit`,
      sub: `Limit: ${currentSpeedLimit} km/h`,
      color: Colors.danger,
      icon: '🚨',
    };
    if (nearestCamera && nearestCamera.dist < 500) return {
      type: 'camera',
      text: `${nearestCamera.type === 'redlight' ? 'Red light' : 'Speed'} camera`,
      sub: `${Math.round(nearestCamera.dist)}m · AED ${nearestCamera.fine} · ${nearestCamera.blackPoints} pts`,
      color: Colors.warn,
      icon: '📷',
    };
    if (nearbySalik && nearbySalik.dist < 400) return {
      type: 'salik',
      text: `Salik gate ahead`,
      sub: `AED ${nearbySalik.toll} · ${Math.round(nearbySalik.dist)}m`,
      color: Colors.safe,
      icon: '🛣️',
    };
    if (isInSchoolZone) return {
      type: 'school',
      text: 'School Zone',
      sub: `Speed limit: ${currentSpeedLimit} km/h`,
      color: Colors.warn,
      icon: '🏫',
    };
    return null;
  };

  const alert = getAlert();

  useEffect(() => {
    if (alert && !prevAlert.current) {
      Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true }).start();
    } else if (!alert && prevAlert.current) {
      Animated.timing(slideAnim, { toValue: -80, duration: 300, useNativeDriver: true }).start();
    }
    prevAlert.current = alert;
  }, [!!alert, alert?.type]);

  if (!alert) return null;

  return (
    <Animated.View style={[styles.banner, { borderColor: alert.color, transform: [{ translateY: slideAnim }] }]}>
      <Text style={styles.icon}>{alert.icon}</Text>
      <View style={styles.textWrap}>
        <Text style={[styles.main, { color: alert.color }]}>{alert.text}</Text>
        <Text style={styles.sub}>{alert.sub}</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  banner: {
    position: 'absolute',
    top: 160,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(17,19,24,0.96)',
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 12,
    zIndex: 100,
  },
  icon: { fontSize: 28 },
  textWrap: { flex: 1 },
  main: { fontSize: 15, fontWeight: '800', letterSpacing: 0.3 },
  sub: { fontSize: 12, color: '#5a5f72', marginTop: 2 },
});
