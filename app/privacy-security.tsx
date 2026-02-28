import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useI18n } from '../constants/i18n';
import { BorderRadius, FontSize, Spacing, useTheme } from '../constants/theme';

export default function PrivacySecurity() {
    const insets = useSafeAreaInsets();
    const router = useRouter();
    const { colors } = useTheme();
    const { t } = useI18n();
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);

    const handleSave = () => {
        if (!currentPassword || !newPassword || !confirmPassword) {
            Alert.alert('تنبيه', 'يرجى ملء جميع الحقول');
            return;
        }
        if (newPassword !== confirmPassword) {
            Alert.alert('تنبيه', 'كلمة المرور الجديدة غير متطابقة');
            return;
        }
        if (newPassword.length < 6) {
            Alert.alert('تنبيه', 'كلمة المرور يجب أن تكون 6 أحرف على الأقل');
            return;
        }
        Alert.alert('✅', t('passwordChanged'));
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <LinearGradient colors={['#00B894', '#00CEC9']} style={[styles.headerGrad, { paddingTop: insets.top + 10 }]}>
                <View style={styles.headerRow}>
                    <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
                        <Ionicons name="arrow-forward" size={22} color="#FFF" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>{t('privacy')}</Text>
                    <View style={{ width: 36 }} />
                </View>
            </LinearGradient>

            <View style={styles.content}>
                <View style={[styles.sectionCard, { backgroundColor: colors.card }]}>
                    <View style={styles.sectionHeader}>
                        <Ionicons name="lock-closed-outline" size={20} color={colors.primary} />
                        <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('changePassword')}</Text>
                    </View>

                    <View style={styles.fieldGroup}>
                        <Text style={[styles.fieldLabel, { color: colors.textMuted }]}>{t('currentPassword')}</Text>
                        <View style={[styles.inputRow, { backgroundColor: colors.background, borderColor: colors.border }]}>
                            <TextInput
                                style={[styles.input, { color: colors.text }]}
                                value={currentPassword}
                                onChangeText={setCurrentPassword}
                                secureTextEntry={!showCurrent}
                                placeholder="••••••"
                                placeholderTextColor={colors.textMuted}
                            />
                            <TouchableOpacity onPress={() => setShowCurrent(!showCurrent)}>
                                <Ionicons name={showCurrent ? 'eye-off' : 'eye'} size={20} color={colors.textMuted} />
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View style={styles.fieldGroup}>
                        <Text style={[styles.fieldLabel, { color: colors.textMuted }]}>{t('newPassword')}</Text>
                        <View style={[styles.inputRow, { backgroundColor: colors.background, borderColor: colors.border }]}>
                            <TextInput
                                style={[styles.input, { color: colors.text }]}
                                value={newPassword}
                                onChangeText={setNewPassword}
                                secureTextEntry={!showNew}
                                placeholder="••••••"
                                placeholderTextColor={colors.textMuted}
                            />
                            <TouchableOpacity onPress={() => setShowNew(!showNew)}>
                                <Ionicons name={showNew ? 'eye-off' : 'eye'} size={20} color={colors.textMuted} />
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View style={styles.fieldGroup}>
                        <Text style={[styles.fieldLabel, { color: colors.textMuted }]}>{t('confirmPassword')}</Text>
                        <View style={[styles.inputRow, { backgroundColor: colors.background, borderColor: colors.border }]}>
                            <TextInput
                                style={[styles.input, { color: colors.text }]}
                                value={confirmPassword}
                                onChangeText={setConfirmPassword}
                                secureTextEntry
                                placeholder="••••••"
                                placeholderTextColor={colors.textMuted}
                            />
                        </View>
                    </View>
                </View>

                <TouchableOpacity activeOpacity={0.8} onPress={handleSave}>
                    <LinearGradient colors={['#00B894', '#00CEC9']} style={styles.saveBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                        <Ionicons name="checkmark-circle" size={20} color="#FFF" />
                        <Text style={styles.saveBtnText}>{t('saveChanges')}</Text>
                    </LinearGradient>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    headerGrad: { paddingBottom: Spacing.xl, paddingHorizontal: Spacing.xl },
    headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    backBtn: { width: 36, height: 36, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
    headerTitle: { color: '#FFF', fontSize: FontSize.xl, fontWeight: '800' },
    content: { padding: Spacing.xl, gap: Spacing.xl },
    sectionCard: { borderRadius: BorderRadius.xl, padding: Spacing.xl },
    sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.xl },
    sectionTitle: { fontSize: FontSize.lg, fontWeight: '800' },
    fieldGroup: { marginBottom: Spacing.lg },
    fieldLabel: { fontSize: FontSize.sm, fontWeight: '600', marginBottom: Spacing.sm },
    inputRow: { flexDirection: 'row', alignItems: 'center', borderRadius: BorderRadius.lg, borderWidth: 1, paddingHorizontal: Spacing.lg, height: 50 },
    input: { flex: 1, fontSize: FontSize.md, textAlign: 'right' },
    saveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, borderRadius: BorderRadius.lg, paddingVertical: Spacing.lg },
    saveBtnText: { color: '#FFF', fontSize: FontSize.md, fontWeight: '800' },
});
