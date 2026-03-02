// app/(auth)/login.tsx - Login Screen
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, ScrollView, SafeAreaView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter } from 'expo-router';
import { COLORS, RADIUS, SPACING } from '@/src/utils/theme';
import { useAuth } from '@/context/AuthContext';

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const [phone, setPhone] = useState('');

  const handleSendOTP = () => {
    if (phone.length < 10) return;
    router.push({ pathname: '/(auth)/otp', params: { phone } });
  };

  const demoLogin = () => {
    login({
      id: '1',
      name: 'Ravi Kumar',
      phone: '9876543210',
      role: 'customer',
      email: 'ravi@example.com',
      address: '42, Anna Nagar, Coimbatore',
    });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <TouchableOpacity onPress={() => router.back()} style={styles.back}>
            <Icon name="arrow-left" size={24} color={COLORS.text.primary} />
          </TouchableOpacity>

          <View style={styles.heroSection}>
            <LinearGradient colors={COLORS.gradient.primary} style={styles.heroBg}>
              <Text style={styles.heroEmoji}>{'\ud83d\uded2'}</Text>
              <Text style={styles.heroTitle}>Customer Login</Text>
              <Text style={styles.heroSub}>Enter your mobile number to continue</Text>
            </LinearGradient>
          </View>

          <View style={styles.form}>
            <Text style={styles.label}>Mobile Number</Text>
            <View style={styles.inputRow}>
              <View style={styles.prefix}>
                <Text style={styles.prefixText}>{'\ud83c\uddee\ud83c\uddf3'} +91</Text>
              </View>
              <TextInput
                style={styles.input}
                placeholder="Enter 10-digit number"
                placeholderTextColor={COLORS.text.muted}
                keyboardType="phone-pad"
                maxLength={10}
                value={phone}
                onChangeText={setPhone}
              />
            </View>

            <TouchableOpacity
              style={[styles.btn, phone.length < 10 && styles.btnDisabled]}
              onPress={handleSendOTP}
              disabled={phone.length < 10}
            >
              <LinearGradient
                colors={phone.length < 10 ? ['#CCC', '#BBB'] : COLORS.gradient.primary}
                style={styles.btnGrad}
              >
                <Text style={styles.btnText}>Send OTP</Text>
              </LinearGradient>
            </TouchableOpacity>

            <View style={styles.divider}>
              <View style={styles.divLine} />
              <Text style={styles.divText}>OR</Text>
              <View style={styles.divLine} />
            </View>

            <TouchableOpacity style={styles.demoBtn} onPress={demoLogin}>
              <Text style={styles.demoBtnText}>{'\u26a1'} Demo Login (Skip OTP)</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => router.push('/(auth)/register')} style={styles.registerLink}>
              <Text style={styles.registerText}>
                New user? <Text style={{ color: COLORS.primary, fontWeight: '700' }}>Register here</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFF' },
  container: { flexGrow: 1 },
  back: { padding: SPACING.base },
  heroSection: { overflow: 'hidden' },
  heroBg: {
    paddingVertical: 48, paddingHorizontal: 24,
    alignItems: 'center',
  },
  heroEmoji: { fontSize: 52, marginBottom: 12 },
  heroTitle: { fontSize: 26, fontWeight: '800', color: '#FFF', marginBottom: 8 },
  heroSub: { fontSize: 14, color: 'rgba(255,255,255,0.8)' },
  form: { padding: 24 },
  label: { fontSize: 13, color: COLORS.text.secondary, fontWeight: '600', marginBottom: 8, marginTop: 8 },
  inputRow: {
    flexDirection: 'row',
    borderWidth: 1.5, borderColor: COLORS.border,
    borderRadius: RADIUS.md, overflow: 'hidden', marginBottom: 20,
  },
  prefix: {
    paddingHorizontal: 14, paddingVertical: 14,
    backgroundColor: COLORS.background, borderRightWidth: 1, borderRightColor: COLORS.border,
    justifyContent: 'center',
  },
  prefixText: { fontWeight: '600', color: COLORS.text.secondary, fontSize: 14 },
  input: { flex: 1, paddingHorizontal: 14, fontSize: 16, color: COLORS.text.primary },
  btn: { borderRadius: RADIUS.full, overflow: 'hidden', marginBottom: 16 },
  btnDisabled: {},
  btnGrad: { paddingVertical: 15, alignItems: 'center' },
  btnText: { color: '#FFF', fontWeight: '700', fontSize: 16 },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 16 },
  divLine: { flex: 1, height: 1, backgroundColor: COLORS.border },
  divText: { marginHorizontal: 12, color: COLORS.text.muted, fontSize: 13 },
  demoBtn: {
    borderWidth: 1.5, borderColor: COLORS.primary,
    borderRadius: RADIUS.full, paddingVertical: 13,
    alignItems: 'center', marginBottom: 16,
  },
  demoBtnText: { color: COLORS.primary, fontWeight: '700', fontSize: 15 },
  registerLink: { alignItems: 'center', marginTop: 8 },
  registerText: { fontSize: 14, color: COLORS.text.secondary },
});
