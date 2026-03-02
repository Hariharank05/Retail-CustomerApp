// app/(auth)/register.tsx - Register Screen
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  ScrollView, SafeAreaView, KeyboardAvoidingView, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter } from 'expo-router';
import { COLORS, RADIUS, SPACING } from '@/src/utils/theme';

export default function RegisterScreen() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', phone: '', address: '' });

  const update = (key: string, val: string) => setForm(f => ({ ...f, [key]: val }));

  const handleRegister = () => {
    router.push({ pathname: '/(auth)/otp', params: { phone: form.phone } });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <TouchableOpacity onPress={() => router.back()} style={styles.back}>
            <Icon name="arrow-left" size={24} color={COLORS.text.primary} />
          </TouchableOpacity>

          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.sub}>Register as customer</Text>

          <View style={styles.field}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your name"
              placeholderTextColor={COLORS.text.muted}
              value={form.name}
              onChangeText={v => update('name', v)}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Mobile Number</Text>
            <TextInput
              style={styles.input}
              placeholder="10-digit mobile number"
              placeholderTextColor={COLORS.text.muted}
              keyboardType="phone-pad"
              maxLength={10}
              value={form.phone}
              onChangeText={v => update('phone', v)}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Address</Text>
            <TextInput
              style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
              placeholder="Enter your full address"
              placeholderTextColor={COLORS.text.muted}
              multiline
              numberOfLines={3}
              value={form.address}
              onChangeText={v => update('address', v)}
            />
          </View>

          <TouchableOpacity style={styles.btn} onPress={handleRegister}>
            <LinearGradient colors={COLORS.gradient.primary} style={styles.btnGrad}>
              <Text style={styles.btnText}>Register & Get OTP</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.push('/(auth)/login')} style={styles.loginLink}>
            <Text style={styles.loginText}>
              Already have an account? <Text style={{ color: COLORS.primary, fontWeight: '700' }}>Login</Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFF' },
  container: { flexGrow: 1, paddingHorizontal: 24 },
  back: { paddingVertical: SPACING.base },
  title: { fontSize: 28, fontWeight: '800', color: COLORS.text.primary, marginBottom: 6 },
  sub: { fontSize: 15, color: COLORS.text.secondary, marginBottom: 28, textTransform: 'capitalize' },
  field: { marginBottom: 18 },
  label: { fontSize: 13, color: COLORS.text.secondary, fontWeight: '600', marginBottom: 8 },
  input: {
    borderWidth: 1.5, borderColor: COLORS.border,
    borderRadius: RADIUS.md, paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 15, color: COLORS.text.primary, backgroundColor: '#FAFAFA',
  },
  btn: { borderRadius: RADIUS.full, overflow: 'hidden', marginTop: 8, marginBottom: 16 },
  btnGrad: { paddingVertical: 15, alignItems: 'center' },
  btnText: { color: '#FFF', fontWeight: '700', fontSize: 16 },
  loginLink: { alignItems: 'center', marginBottom: 24 },
  loginText: { fontSize: 14, color: COLORS.text.secondary },
});
