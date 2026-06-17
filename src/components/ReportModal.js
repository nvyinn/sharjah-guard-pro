// ReportModal.js
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, ScrollView } from 'react-native';
import useStore from '../store';
import SupabaseService, { REPORT_TYPES } from '../services/SupabaseService';
import { Colors } from '../constants/Colors';

export function ReportModal() {
  const { location, user, setShowReportModal } = useStore();
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const submit = async (type) => {
    if (!location) return;
    setSubmitting(true);
    try {
      await SupabaseService.submitReport({
        type,
        lat: location.coords.latitude,
        lng: location.coords.longitude,
        userId: user?.id,
      });
      setSubmitted(true);
      setTimeout(() => setShowReportModal(false), 1500);
    } catch (e) {
      console.warn('Report error:', e);
    }
    setSubmitting(false);
  };

  return (
    <Modal transparent animationType="slide" visible>
      <View style={rStyles.overlay}>
        <View style={rStyles.sheet}>
          <View style={rStyles.header}>
            <Text style={rStyles.title}>Report Hazard</Text>
            <TouchableOpacity onPress={() => setShowReportModal(false)}>
              <Text style={rStyles.close}>✕</Text>
            </TouchableOpacity>
          </View>

          {submitted ? (
            <View style={rStyles.success}>
              <Text style={rStyles.successIcon}>✅</Text>
              <Text style={rStyles.successText}>Report submitted!</Text>
              <Text style={rStyles.successSub}>Thank you for keeping Sharjah roads safe</Text>
            </View>
          ) : (
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={rStyles.grid}>
                {Object.values(REPORT_TYPES).map(rt => (
                  <TouchableOpacity
                    key={rt.id}
                    style={rStyles.reportBtn}
                    onPress={() => submit(rt.id)}
                    disabled={submitting}
                  >
                    <Text style={rStyles.reportIcon}>{rt.icon}</Text>
                    <Text style={rStyles.reportLabel}>{rt.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Text style={rStyles.note}>Your location is automatically tagged</Text>
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}

const rStyles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 40,
    maxHeight: '70%',
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  title: { fontSize: 18, fontWeight: '800', color: Colors.text },
  close: { fontSize: 18, color: Colors.muted, padding: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  reportBtn: {
    width: '30%',
    backgroundColor: Colors.surface2,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border2,
    padding: 14,
    alignItems: 'center',
    gap: 6,
  },
  reportIcon: { fontSize: 28 },
  reportLabel: { fontSize: 10, color: Colors.text, fontWeight: '700', textAlign: 'center', letterSpacing: 0.3 },
  note: { fontSize: 11, color: Colors.muted, textAlign: 'center', marginTop: 16 },
  success: { alignItems: 'center', padding: 30, gap: 8 },
  successIcon: { fontSize: 48 },
  successText: { fontSize: 18, fontWeight: '800', color: Colors.safe },
  successSub: { fontSize: 13, color: Colors.muted, textAlign: 'center' },
});

export default ReportModal;
