// app/(auth)/otp.tsx - OTP Verification Screen
import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity, SafeAreaView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, useLocalSearchParams } from 'expo-router';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { COLORS, RADIUS, SPACING } from '@/src/utils/theme';
import { useAuth } from '@/context/AuthContext';

export default function OTPScreen() {
  const router = useRouter();
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const { login } = useAuth();
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [timer, setTimer] = useState(30);
  const [error, setError] = useState('');
  const inputs = useRef<(TextInput | null)[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimer(t => (t > 0 ? t - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleChange = (val: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = val;
    setOtp(newOtp);
    setError('');
    if (val && index < 5) inputs.current[index + 1]?.focus();
  };

  const handleVerify = () => {
    const code = otp.join('');
    if (code === '123456') {
      login({
        id: Date.now().toString(),
        name: 'Customer',
        phone: phone || '9876543210',
        role: 'customer',
      });
    } else {
      setError('Invalid OTP. Use 123456 for demo.');
    }
  };

  const fullOtp = otp.join('');

  return (
    <SafeAreaView style={styles.safe}>
      <TouchableOpacity onPress={() => router.back()} style={styles.back}>
        <Icon name="arrow-left" size={24} color={COLORS.text.primary} />
      </TouchableOpacity>

      <View style={styles.container}>
        <Text style={styles.icon}>{'\ud83d\udcf1'}</Text>
        <Text style={styles.title}>Verify OTP</Text>
        <Text style={styles.sub}>Enter the 6-digit code sent to +91 {phone}</Text>

        <View style={styles.otpRow}>
          {otp.map((val, i) => (
            <TextInput
              key={i}
              ref={ref => { inputs.current[i] = ref; }}
              style={[styles.otpBox, val ? styles.otpBoxFilled : null]}
              maxLength={1}
              keyboardType="number-pad"
              value={val}
              onChangeText={v => handleChange(v, i)}
              onKeyPress={({ nativeEvent }) => {
                if (nativeEvent.key === 'Backspace' && !val && i > 0) {
                  inputs.current[i - 1]?.focus();
                }
              }}
            />
          ))}
        </View>

        <Text style={styles.hint}>Use 123456 for demo</Text>
        {error ? <Text style={styles.error}>{error}</Text> : null}

        <TouchableOpacity
          style={[styles.btn, fullOtp.length < 6 && styles.btnOff]}
          onPress={handleVerify}
          disabled={fullOtp.length < 6}
        >
          <LinearGradient
            colors={fullOtp.length < 6 ? ['#CCC', '#BBB'] : COLORS.gradient.primary}
            style={styles.btnGrad}
          >
            <Text style={styles.btnText}>Verify & Login</Text>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity disabled={timer > 0} style={styles.resend}>
          <Text style={[styles.resendText, timer > 0 && { color: COLORS.text.muted }]}>
            {timer > 0 ? `Resend OTP in ${timer}s` : 'Resend OTP'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFF' },
  back: { padding: SPACING.base },
  container: { flex: 1, paddingHorizontal: 24, paddingTop: 24, alignItems: 'center' },
  icon: { fontSize: 60, marginBottom: 20 },
  title: { fontSize: 26, fontWeight: '800', color: COLORS.text.primary, marginBottom: 10 },
  sub: { fontSize: 14, color: COLORS.text.secondary, textAlign: 'center', marginBottom: 36 },
  otpRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  otpBox: {
    width: 48, height: 56, borderRadius: RADIUS.md,
    borderWidth: 1.5, borderColor: COLORS.border,
    textAlign: 'center', fontSize: 22, fontWeight: '700',
    color: COLORS.text.primary,
  },
  otpBoxFilled: { borderColor: COLORS.primary, backgroundColor: COLORS.primary + '10' },
  hint: { fontSize: 12, color: COLORS.text.muted, marginBottom: 8 },
  error: { fontSize: 12, color: COLORS.status.error, marginBottom: 16 },
  btn: { width: '100%', borderRadius: RADIUS.full, overflow: 'hidden', marginBottom: 16 },
  btnOff: {},
  btnGrad: { paddingVertical: 15, alignItems: 'center' },
  btnText: { color: '#FFF', fontWeight: '700', fontSize: 16 },
  resend: { padding: 8 },
  resendText: { color: COLORS.primary, fontWeight: '600', fontSize: 14 },
});
