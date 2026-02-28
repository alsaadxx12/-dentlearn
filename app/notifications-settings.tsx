import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useI18n } from '../constants/i18n';
import { BorderRadius, FontSize, Spacing, useTheme } from '../constants/theme';

export default function NotificationsSettings() {
    const insets = useSafeAreaInsets();
    const router = useRouter();
    const { colors } = useTheme();
    const { t } = useI18n();
    const [discounts, setDiscounts] = useState(true);
    const [offers, setOffers] = useState(true);
    const [specialties, setSpecialties] = useState(false);

    const toggleItems = [
        { label: t('discountNotifications'), desc: 'احصل على إشعارات عند توفر خصومات جديدة', icon: 'pricetag' as const, value: discounts, onToggle: setDiscounts, color: '#E17055' },
        { label: t('offerNotifications'), desc: 'تنبيهات للعروض الخاصة والحملات الترويجية', icon: 'megaphone' as const, value: offers, onToggle: setOffers, color: '#FDCB6E' },
        { label: t('specialtyNotifications'), desc: 'إشعارات عند إضافة كورسات جديدة في تخصصاتك المفضلة', icon: 'heart' as const, value: specialties, onToggle: setSpecialties, color: '#E84393' },
    ];

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <LinearGradient colors={['#00B894', '#00CEC9']} style={[styles.headerGrad, { paddingTop: insets.top + 10 }]}>
                <View style={styles.headerRow}>
                    <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
                        <Ionicons name="arrow-forward" size={22} color="#FFF" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>{t('notificationSettings')}</Text>
                    <View style={{ width: 36 }} />
                </View>
            </LinearGradient>

            <View style={styles.content}>
                {toggleItems.map((item, i) => (
                    <View key={i} style={[styles.card, { backgroundColor: colors.card }]}>
                        <View style={styles.cardRow}>
                            <View style={[styles.iconWrap, { backgroundColor: item.color + '15' }]}>
                                <Ionicons name={item.icon} size={20} color={item.color} />
                            </View>
                            <View style={styles.textWrap}>
                                <Text style={[styles.cardLabel, { color: colors.text }]}>{item.label}</Text>
                                <Text style={[styles.cardDesc, { color: colors.textMuted }]}>{item.desc}</Text>
                            </View>
                            <Switch
                                value={item.value}
                                onValueChange={item.onToggle}
                                trackColor={{ false: colors.border, true: colors.primary + '50' }}
                                thumbColor={item.value ? colors.primary : colors.textMuted}
                            />
                        </View>
                    </View>
                ))}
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
    content: { padding: Spacing.xl, gap: Spacing.md },
    card: { borderRadius: BorderRadius.lg, padding: Spacing.lg },
    cardRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
    iconWrap: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    textWrap: { flex: 1 },
    cardLabel: { fontSize: FontSize.md, fontWeight: '700', marginBottom: 2 },
    cardDesc: { fontSize: FontSize.xs, lineHeight: 16 },
});
