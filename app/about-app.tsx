import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React from 'react';
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useI18n } from '../constants/i18n';
import { BorderRadius, FontSize, Spacing, useTheme } from '../constants/theme';

export default function AboutApp() {
    const insets = useSafeAreaInsets();
    const router = useRouter();
    const { colors } = useTheme();
    const { t } = useI18n();

    const features = [
        { icon: 'medical' as const, title: 'كورسات متخصصة', desc: 'محتوى تعليمي من أفضل أطباء الأسنان', color: '#00B894' },
        { icon: 'play-circle' as const, title: 'فيديوهات عالية الجودة', desc: 'محاضرات مسجلة بأعلى دقة وجودة', color: '#6C5CE7' },
        { icon: 'trophy' as const, title: 'شهادات معتمدة', desc: 'احصل على شهادة إتمام لكل كورس', color: '#FDCB6E' },
        { icon: 'people' as const, title: 'مجتمع تعليمي', desc: 'تواصل مع زملاء المهنة والمتخصصين', color: '#E17055' },
    ];

    const openWhatsApp = () => {
        Linking.openURL('https://wa.me/9647700000000?text=مرحباً، أحتاج مساعدة بخصوص تطبيق طب الأسنان');
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <LinearGradient colors={['#00B894', '#00CEC9']} style={[styles.headerGrad, { paddingTop: insets.top + 10 }]}>
                <View style={styles.headerRow}>
                    <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
                        <Ionicons name="arrow-forward" size={22} color="#FFF" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>{t('aboutAppTitle')}</Text>
                    <View style={{ width: 36 }} />
                </View>
            </LinearGradient>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* App Logo & Info */}
                <View style={[styles.appInfoCard, { backgroundColor: colors.card }]}>
                    <View style={styles.logoWrap}>
                        <LinearGradient colors={['#00B894', '#00CEC9']} style={styles.logoGrad}>
                            <Ionicons name="medical" size={32} color="#FFF" />
                        </LinearGradient>
                    </View>
                    <Text style={[styles.appName, { color: colors.text }]}>Dental Academy</Text>
                    <Text style={[styles.appVersion, { color: colors.textMuted }]}>{t('appVersion')}: 1.0.0</Text>
                    <View style={[styles.divider, { backgroundColor: colors.border }]} />
                    <Text style={[styles.appDesc, { color: colors.textSecondary }]}>{t('aboutAppDesc')}</Text>
                </View>

                {/* Features */}
                <Text style={[styles.sectionTitle, { color: colors.text }]}>مميزات التطبيق</Text>
                <View style={styles.featuresGrid}>
                    {features.map((feat, i) => (
                        <View key={i} style={[styles.featureCard, { backgroundColor: colors.card }]}>
                            <View style={[styles.featureIcon, { backgroundColor: feat.color + '15' }]}>
                                <Ionicons name={feat.icon} size={22} color={feat.color} />
                            </View>
                            <Text style={[styles.featureTitle, { color: colors.text }]}>{feat.title}</Text>
                            <Text style={[styles.featureDesc, { color: colors.textMuted }]}>{feat.desc}</Text>
                        </View>
                    ))}
                </View>

                {/* Contact Support */}
                <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('contactSupport')}</Text>
                <TouchableOpacity activeOpacity={0.8} onPress={openWhatsApp}>
                    <LinearGradient colors={['#25D366', '#128C7E']} style={styles.whatsappBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                        <Ionicons name="logo-whatsapp" size={24} color="#FFF" />
                        <View style={styles.whatsappInfo}>
                            <Text style={styles.whatsappTitle}>{t('whatsappSupport')}</Text>
                            <Text style={styles.whatsappNum}>+964 770 000 0000</Text>
                        </View>
                        <Ionicons name="arrow-back-circle" size={24} color="rgba(255,255,255,0.7)" />
                    </LinearGradient>
                </TouchableOpacity>

                {/* Call Support */}
                <TouchableOpacity
                    style={[styles.callBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
                    onPress={() => Linking.openURL('tel:+9647700000000')}
                    activeOpacity={0.7}
                >
                    <View style={[styles.callIconWrap, { backgroundColor: colors.primary + '15' }]}>
                        <Ionicons name="call" size={20} color={colors.primary} />
                    </View>
                    <View style={styles.callInfo}>
                        <Text style={[styles.callTitle, { color: colors.text }]}>اتصل بنا</Text>
                        <Text style={[styles.callNum, { color: colors.textMuted }]}>+964 770 000 0000</Text>
                    </View>
                    <Ionicons name="chevron-back" size={18} color={colors.textMuted} />
                </TouchableOpacity>

                <View style={{ height: 60 }} />
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    headerGrad: { paddingBottom: Spacing.xl, paddingHorizontal: Spacing.xl },
    headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    backBtn: { width: 36, height: 36, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
    headerTitle: { color: '#FFF', fontSize: FontSize.xl, fontWeight: '800' },
    scrollContent: { padding: Spacing.xl },
    appInfoCard: { borderRadius: BorderRadius.xl, padding: Spacing.xxl, alignItems: 'center', marginBottom: Spacing.xl },
    logoWrap: { marginBottom: Spacing.lg },
    logoGrad: { width: 70, height: 70, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
    appName: { fontSize: FontSize.xxl, fontWeight: '800', marginBottom: 4 },
    appVersion: { fontSize: FontSize.sm },
    divider: { height: 1, width: '80%', marginVertical: Spacing.lg },
    appDesc: { fontSize: FontSize.md, lineHeight: 24, textAlign: 'center' },
    sectionTitle: { fontSize: FontSize.lg, fontWeight: '800', marginBottom: Spacing.lg },
    featuresGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md, marginBottom: Spacing.xxl },
    featureCard: { width: '47%', borderRadius: BorderRadius.lg, padding: Spacing.lg },
    featureIcon: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.sm },
    featureTitle: { fontSize: FontSize.sm, fontWeight: '700', marginBottom: 4 },
    featureDesc: { fontSize: FontSize.xs, lineHeight: 16 },
    whatsappBtn: { flexDirection: 'row', alignItems: 'center', borderRadius: BorderRadius.lg, padding: Spacing.lg, gap: Spacing.md, marginBottom: Spacing.md },
    whatsappInfo: { flex: 1 },
    whatsappTitle: { color: '#FFF', fontSize: FontSize.md, fontWeight: '700' },
    whatsappNum: { color: 'rgba(255,255,255,0.7)', fontSize: FontSize.sm },
    callBtn: { flexDirection: 'row', alignItems: 'center', borderRadius: BorderRadius.lg, padding: Spacing.lg, gap: Spacing.md, borderWidth: 1 },
    callIconWrap: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    callInfo: { flex: 1 },
    callTitle: { fontSize: FontSize.md, fontWeight: '700' },
    callNum: { fontSize: FontSize.sm },
});
