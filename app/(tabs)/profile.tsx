import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { signOut } from 'firebase/auth';
import React from 'react';
import {
    Image,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useI18n } from '../../constants/i18n';
import { BorderRadius, FontSize, Spacing, useTheme } from '../../constants/theme';
import { useCart } from '../../context/CartContext';
import { auth } from '../../firebase';

export default function ProfileScreen() {
    const insets = useSafeAreaInsets();
    const router = useRouter();
    const { colors, isDark, toggleTheme } = useTheme();
    const { t, lang, toggleLang } = useI18n();
    const { user, logout } = useCart();

    const handleLogout = async () => {
        await signOut(auth);
        logout();
    };

    const menuItems = [
        { icon: 'person-outline' as const, label: t('editProfile'), color: colors.primary, onPress: () => { } },
        { icon: 'heart' as const, label: 'المفضلة', color: '#FF6B6B', onPress: () => router.push('/favorites' as any) },
        { icon: 'location-outline' as const, label: t('savedLocation'), color: '#E17055', onPress: () => { } },
        { icon: 'notifications-outline' as const, label: t('notifications'), color: '#FDCB6E', onPress: () => router.push('/notifications-settings' as any) },
        { icon: 'shield-checkmark-outline' as const, label: t('privacy'), color: '#6C5CE7', onPress: () => router.push('/privacy-security' as any) },
        { icon: 'chatbubbles-outline' as const, label: t('helpSupport'), color: '#00CEC9', onPress: () => router.push('/support-chat' as any) },
        { icon: 'information-circle-outline' as const, label: t('about'), color: '#636E72', onPress: () => router.push('/about-app' as any) },
    ];

    return (
        <ScrollView style={[styles.container, { backgroundColor: colors.background }]} showsVerticalScrollIndicator={false}>
            <LinearGradient colors={['#00B894', '#00CEC9']} style={[styles.header, { paddingTop: insets.top + 10 }]}>
                <View style={styles.headerCircle1} />
                <View style={styles.headerCircle2} />
                <View style={styles.avatarContainer}>
                    <View style={styles.avatar}>
                        {user?.photoURL ? (
                            <Image source={{ uri: user.photoURL }} style={styles.avatarImage} />
                        ) : (
                            <Text style={styles.avatarText}>{user?.avatar || '👤'}</Text>
                        )}
                    </View>
                    <TouchableOpacity style={styles.editAvatarBtn}>
                        <Ionicons name="camera" size={14} color="#FFF" />
                    </TouchableOpacity>
                </View>
                <Text style={styles.userName}>{user?.name || 'مستخدم'}</Text>
                <Text style={styles.userEmail}>{user?.email || 'student@gmail.com'}</Text>
                <View style={styles.phoneRow}>
                    <Ionicons name="call-outline" size={14} color="rgba(255,255,255,0.7)" />
                    <Text style={styles.userPhone}>{user?.phone || '0770 000 0000'}</Text>
                </View>
            </LinearGradient>

            {/* Settings Section */}
            <View style={styles.menuContainer}>
                {/* Dark Mode Toggle */}
                <View style={[styles.menuItem, { backgroundColor: colors.card }]}>
                    <View style={[styles.menuIcon, { backgroundColor: '#6C5CE7' + '15' }]}>
                        <Ionicons name={isDark ? 'moon' : 'sunny'} size={20} color="#6C5CE7" />
                    </View>
                    <Text style={[styles.menuLabel, { color: colors.text }]}>{t('darkMode')}</Text>
                    <Switch
                        value={isDark}
                        onValueChange={toggleTheme}
                        trackColor={{ false: colors.border, true: colors.primary + '50' }}
                        thumbColor={isDark ? colors.primary : colors.textMuted}
                    />
                </View>

                {/* Language Toggle */}
                <TouchableOpacity style={[styles.menuItem, { backgroundColor: colors.card }]} onPress={toggleLang}>
                    <View style={[styles.menuIcon, { backgroundColor: colors.accent + '15' }]}>
                        <Ionicons name="language" size={20} color={colors.accent} />
                    </View>
                    <Text style={[styles.menuLabel, { color: colors.text }]}>{t('language')}</Text>
                    <View style={[styles.langBadge, { backgroundColor: colors.primary + '15' }]}>
                        <Text style={[styles.langText, { color: colors.primary }]}>{lang === 'ar' ? 'عربي' : 'EN'}</Text>
                    </View>
                </TouchableOpacity>
            </View>

            {/* Menu Items */}
            <View style={styles.menuContainer}>
                {menuItems.map((item, index) => (
                    <TouchableOpacity key={index} style={[styles.menuItem, { backgroundColor: colors.card }]} activeOpacity={0.7} onPress={item.onPress}>
                        <View style={[styles.menuIcon, { backgroundColor: item.color + '15' }]}>
                            <Ionicons name={item.icon} size={20} color={item.color} />
                        </View>
                        <Text style={[styles.menuLabel, { color: colors.text }]}>{item.label}</Text>
                        <Ionicons name="chevron-back" size={18} color={colors.textMuted} />
                    </TouchableOpacity>
                ))}
            </View>

            {/* Logout */}
            <TouchableOpacity style={[styles.logoutBtn, { borderColor: colors.secondary + '30' }]} activeOpacity={0.7} onPress={handleLogout}>
                <Ionicons name="log-out-outline" size={20} color={colors.secondary} />
                <Text style={[styles.logoutText, { color: colors.secondary }]}>{t('logout')}</Text>
            </TouchableOpacity>

            <View style={{ height: 120 }} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { alignItems: 'center', paddingBottom: Spacing.xxl, overflow: 'hidden' },
    headerCircle1: { position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(255,255,255,0.05)', top: -50, right: -40 },
    headerCircle2: { position: 'absolute', width: 150, height: 150, borderRadius: 75, backgroundColor: 'rgba(255,255,255,0.03)', bottom: 0, left: -30 },
    avatarContainer: { position: 'relative', marginBottom: Spacing.md },
    avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
    avatarImage: { width: 80, height: 80, borderRadius: 40 },
    avatarText: { fontSize: 36 },
    editAvatarBtn: { position: 'absolute', bottom: 0, right: -2, width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.3)', justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: 'rgba(255,255,255,0.5)' },
    userName: { color: '#FFF', fontSize: FontSize.xxl, fontWeight: '800', marginBottom: 2 },
    userEmail: { color: 'rgba(255,255,255,0.7)', fontSize: FontSize.md, marginBottom: 4 },
    phoneRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    userPhone: { color: 'rgba(255,255,255,0.7)', fontSize: FontSize.sm },
    menuContainer: { marginTop: Spacing.lg, paddingHorizontal: Spacing.xl, gap: Spacing.sm },
    menuItem: { flexDirection: 'row', alignItems: 'center', borderRadius: BorderRadius.lg, padding: Spacing.lg },
    menuIcon: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: Spacing.md },
    menuLabel: { flex: 1, fontSize: FontSize.md, fontWeight: '600' },
    langBadge: { paddingHorizontal: Spacing.md, paddingVertical: 4, borderRadius: BorderRadius.full },
    langText: { fontSize: FontSize.sm, fontWeight: '700' },
    logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, marginTop: Spacing.xxl, marginHorizontal: Spacing.xl, paddingVertical: Spacing.lg, backgroundColor: 'rgba(255,107,107,0.08)', borderRadius: BorderRadius.lg, borderWidth: 1 },
    logoutText: { fontSize: FontSize.md, fontWeight: '700' },
});
