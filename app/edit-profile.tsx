// app/edit-profile.tsx - Edit Profile Screen
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, ScrollView, StatusBar, Alert, Image,
} from 'react-native';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { COLORS, RADIUS, SPACING, SHADOW } from '@/src/utils/theme';
import { useAuth } from '@/context/AuthContext';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function EditProfileScreen() {
  const router = useRouter();
  const { user, updateUser } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [email, setEmail] = useState(user?.email || '');
  const [address, setAddress] = useState(user?.address || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [saving, setSaving] = useState(false);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow access to your photo library.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setAvatar(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow access to your camera.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setAvatar(result.assets[0].uri);
    }
  };

  const handlePickAvatar = () => {
    Alert.alert('Profile Photo', 'Choose an option', [
      { text: 'Camera', onPress: takePhoto },
      { text: 'Gallery', onPress: pickImage },
      ...(avatar ? [{ text: 'Remove Photo', style: 'destructive' as const, onPress: () => setAvatar('') }] : []),
      { text: 'Cancel', style: 'cancel' as const },
    ]);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Required', 'Please enter your name.');
      return;
    }
    if (phone.length < 10) {
      Alert.alert('Required', 'Please enter a valid 10-digit phone number.');
      return;
    }

    setSaving(true);
    try {
      await updateUser({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        address: address.trim() || undefined,
        avatar: avatar || '',
      });
      Alert.alert('Success', 'Profile updated successfully.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch {
      Alert.alert('Error', 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const hasChanges =
    name.trim() !== (user?.name || '') ||
    phone.trim() !== (user?.phone || '') ||
    email.trim() !== (user?.email || '') ||
    address.trim() !== (user?.address || '') ||
    avatar !== (user?.avatar || '');

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        {/* Header */}
        <LinearGradient colors={['#B8E0CF', '#D6EFE3'] as const} style={styles.header}>
          <SafeAreaView edges={['top']} style={{ backgroundColor: 'transparent' }}>
            <View style={styles.headerRow}>
              <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                <Icon name="arrow-left" size={24} color={COLORS.text.primary} />
              </TouchableOpacity>
              <Text style={styles.headerTitle}>Edit Profile</Text>
              <View style={{ width: 40 }} />
            </View>
          </SafeAreaView>
        </LinearGradient>

        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          {/* Avatar */}
          <View style={styles.avatarSection}>
            <TouchableOpacity onPress={handlePickAvatar} activeOpacity={0.8}>
              {avatar ? (
                <View style={styles.avatarWrap}>
                  <Image source={{ uri: avatar }} style={styles.avatarImg} resizeMode="cover" />
                </View>
              ) : (
                <LinearGradient colors={COLORS.gradient.primary} style={styles.avatarCircle}>
                  <Text style={styles.avatarText}>
                    {name ? name.charAt(0).toUpperCase() : 'U'}
                  </Text>
                </LinearGradient>
              )}
              <View style={styles.camerabadge}>
                <Icon name="camera" size={14} color="#FFF" />
              </View>
            </TouchableOpacity>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <Text style={styles.label}>Full Name</Text>
            <View style={styles.inputWrap}>
              <Icon name="account-outline" size={20} color={COLORS.text.muted} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Enter your name"
                placeholderTextColor={COLORS.text.muted}
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
              />
            </View>

            <Text style={styles.label}>Phone Number</Text>
            <View style={styles.inputWrap}>
              <Icon name="phone-outline" size={20} color={COLORS.text.muted} style={styles.inputIcon} />
              <Text style={styles.prefix}>+91</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter 10-digit number"
                placeholderTextColor={COLORS.text.muted}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                maxLength={10}
              />
            </View>

            <Text style={styles.label}>Email (optional)</Text>
            <View style={styles.inputWrap}>
              <Icon name="email-outline" size={20} color={COLORS.text.muted} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Enter your email"
                placeholderTextColor={COLORS.text.muted}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <Text style={styles.label}>Address (optional)</Text>
            <View style={[styles.inputWrap, { minHeight: 56, alignItems: 'flex-start', paddingTop: 14 }]}>
              <Icon name="map-marker-outline" size={20} color={COLORS.text.muted} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { minHeight: 40 }]}
                placeholder="Enter your address"
                placeholderTextColor={COLORS.text.muted}
                value={address}
                onChangeText={setAddress}
                multiline
              />
            </View>
          </View>

          {/* Save Button */}
          <TouchableOpacity
            style={[styles.saveBtn, (!hasChanges || saving) && styles.saveBtnDisabled]}
            onPress={handleSave}
            disabled={!hasChanges || saving}
          >
            <Text style={styles.saveBtnText}>{saving ? 'Saving...' : 'Save Changes'}</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: {
    paddingBottom: SPACING.md,
    paddingHorizontal: SPACING.base,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: SPACING.sm,
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text.primary },
  container: { flexGrow: 1, paddingBottom: 40 },
  avatarSection: { alignItems: 'center', marginTop: 24, marginBottom: 8 },
  avatarCircle: {
    width: 80, height: 80, borderRadius: 40,
    justifyContent: 'center', alignItems: 'center',
  },
  avatarWrap: {
    width: 80, height: 80, borderRadius: 40, overflow: 'hidden' as const,
  },
  avatarImg: {
    width: 80, height: 80,
  },
  avatarText: { fontSize: 34, fontWeight: '800', color: '#FFF' },
  camerabadge: {
    position: 'absolute', bottom: 0, right: 0,
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: '#FFF',
  },
  form: { paddingHorizontal: 20, marginTop: 16 },
  label: {
    fontSize: 13, fontWeight: '600', color: COLORS.text.secondary,
    marginBottom: 6, marginTop: 16,
  },
  inputWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFF', borderRadius: RADIUS.lg,
    paddingHorizontal: 14, ...SHADOW.sm,
  },
  inputIcon: { marginRight: 10 },
  prefix: {
    fontSize: 14, fontWeight: '600', color: COLORS.text.secondary,
    marginRight: 6,
  },
  input: {
    flex: 1, fontSize: 15, color: COLORS.text.primary,
    paddingVertical: 14,
  },
  saveBtn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.full,
    paddingVertical: 15, alignItems: 'center',
    marginHorizontal: 20, marginTop: 32,
  },
  saveBtnDisabled: { backgroundColor: '#CCC' },
  saveBtnText: { color: '#FFF', fontWeight: '700', fontSize: 16 },
});
