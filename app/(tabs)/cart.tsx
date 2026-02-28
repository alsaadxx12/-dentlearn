import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React from 'react';
import {
    Alert,
    FlatList,
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useI18n } from '../../constants/i18n';
import { BorderRadius, FontSize, Shadow, Spacing, useTheme } from '../../constants/theme';
import { useCart } from '../../context/CartContext';

export default function CartScreen() {
    const insets = useSafeAreaInsets();
    const router = useRouter();
    const { colors } = useTheme();
    const { t, lang } = useI18n();
    const { cartItems, removeFromCart, clearCart, checkout, itemCount, walletBalance } = useCart();

    const subtotal = cartItems.reduce((sum, c) => sum + c.originalPrice, 0);
    const total = cartItems.reduce((sum, c) => sum + c.price, 0);
    const savings = subtotal - total;
    const hasEnoughBalance = walletBalance >= total;

    const handleCheckout = () => {
        if (!hasEnoughBalance) {
            Alert.alert(
                lang === 'ar' ? 'رصيد غير كافٍ' : 'Insufficient Balance',
                lang === 'ar'
                    ? `رصيد محفظتك (${walletBalance.toLocaleString()} د.ع) لا يكفي لشراء الكورسات (${total.toLocaleString()} د.ع). يرجى شحن المحفظة أولاً.`
                    : `Your wallet balance (${walletBalance.toLocaleString()} IQD) is not enough for this purchase (${total.toLocaleString()} IQD). Please top up first.`,
                [{ text: lang === 'ar' ? 'حسناً' : 'OK', style: 'cancel' }]
            );
            return;
        }

        Alert.alert(
            lang === 'ar' ? 'تأكيد الشراء' : 'Confirm Purchase',
            lang === 'ar'
                ? `سيتم خصم ${total.toLocaleString()} د.ع من رصيد محفظتك.\nالرصيد الحالي: ${walletBalance.toLocaleString()} د.ع\nالرصيد بعد الشراء: ${(walletBalance - total).toLocaleString()} د.ع`
                : `${total.toLocaleString()} IQD will be deducted from your wallet.\nCurrent balance: ${walletBalance.toLocaleString()} IQD\nBalance after: ${(walletBalance - total).toLocaleString()} IQD`,
            [
                { text: lang === 'ar' ? 'إلغاء' : 'Cancel', style: 'cancel' },
                {
                    text: lang === 'ar' ? 'شراء الآن' : 'Buy Now',
                    onPress: () => {
                        const success = checkout();
                        if (success) {
                            Alert.alert(
                                lang === 'ar' ? '✅ تم الشراء بنجاح' : '✅ Purchase Successful',
                                lang === 'ar' ? 'يمكنك الآن مشاهدة الكورسات في صفحة كورساتي' : 'You can now watch the courses in My Courses',
                            );
                        }
                    },
                },
            ]
        );
    };

    const displayTitle = (course: any) => lang === 'en' && course.titleEn ? course.titleEn : course.title;

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={[styles.header, { paddingTop: insets.top + 12, backgroundColor: colors.backgroundLight }]}>
                <Text style={[styles.headerTitle, { color: colors.text }]}>{lang === 'ar' ? 'سلة المشتريات' : 'Shopping Cart'}</Text>
                {cartItems.length > 0 && (
                    <TouchableOpacity onPress={clearCart}>
                        <Text style={[styles.clearText, { color: colors.secondary }]}>{lang === 'ar' ? 'مسح الكل' : 'Clear All'}</Text>
                    </TouchableOpacity>
                )}
            </View>

            {cartItems.length === 0 ? (
                <View style={styles.emptyState}>
                    <Ionicons name="cart-outline" size={60} color={colors.textMuted} />
                    <Text style={[styles.emptyTitle, { color: colors.text }]}>{lang === 'ar' ? 'السلة فارغة' : 'Cart is Empty'}</Text>
                    <Text style={[styles.emptySub, { color: colors.textMuted }]}>{lang === 'ar' ? 'لم تقم بإضافة أي كورس بعد' : 'You haven\'t added any courses yet'}</Text>
                    <TouchableOpacity onPress={() => router.push('/(tabs)' as any)}>
                        <LinearGradient colors={['#00B894', '#00CEC9']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.emptyBtn}>
                            <Text style={styles.emptyBtnText}>{lang === 'ar' ? 'تصفح الكورسات' : 'Browse Courses'}</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            ) : (
                <>
                    <FlatList
                        data={cartItems}
                        keyExtractor={item => item.id}
                        contentContainerStyle={styles.listContent}
                        showsVerticalScrollIndicator={false}
                        renderItem={({ item }) => (
                            <View style={[styles.cartItem, { backgroundColor: colors.card }]}>
                                <Image source={{ uri: item.image }} style={styles.cartImage} />
                                <View style={styles.cartInfo}>
                                    <Text style={[styles.cartTitle, { color: colors.text }]} numberOfLines={2}>{displayTitle(item)}</Text>
                                    <Text style={[styles.cartInstructor, { color: colors.textMuted }]}>{item.instructorAvatar} {item.instructor}</Text>
                                    <View style={styles.cartPriceRow}>
                                        <Text style={[styles.cartPrice, { color: colors.primary }]}>{item.price.toLocaleString()} {lang === 'ar' ? 'د.ع' : 'IQD'}</Text>
                                        {item.originalPrice > item.price && (
                                            <Text style={[styles.cartOldPrice, { color: colors.textMuted }]}>{item.originalPrice.toLocaleString()}</Text>
                                        )}
                                    </View>
                                </View>
                                <TouchableOpacity style={styles.removeBtn} onPress={() => removeFromCart(item.id)}>
                                    <Ionicons name="trash-outline" size={18} color={colors.secondary} />
                                </TouchableOpacity>
                            </View>
                        )}
                    />

                    {/* Summary */}
                    <View style={[styles.summary, { backgroundColor: colors.backgroundLight, paddingBottom: insets.bottom + 8 }]}>
                        {/* Wallet Balance */}
                        <View style={[styles.walletRow, { backgroundColor: hasEnoughBalance ? '#E8F5E9' : '#FFEBEE', borderColor: hasEnoughBalance ? '#C8E6C9' : '#FFCDD2' }]}>
                            <View style={styles.walletInfo}>
                                <Ionicons name="wallet" size={18} color={hasEnoughBalance ? '#4CAF50' : '#F44336'} />
                                <Text style={[styles.walletLabel, { color: hasEnoughBalance ? '#2E7D32' : '#C62828' }]}>
                                    {lang === 'ar' ? 'رصيد المحفظة' : 'Wallet Balance'}
                                </Text>
                            </View>
                            <Text style={[styles.walletAmount, { color: hasEnoughBalance ? '#2E7D32' : '#C62828' }]}>
                                {walletBalance.toLocaleString()} {lang === 'ar' ? 'د.ع' : 'IQD'}
                            </Text>
                        </View>

                        <View style={styles.summaryRow}>
                            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>{lang === 'ar' ? 'المجموع الفرعي' : 'Subtotal'}</Text>
                            <Text style={[styles.summaryValue, { color: colors.textSecondary }]}>{subtotal.toLocaleString()} {lang === 'ar' ? 'د.ع' : 'IQD'}</Text>
                        </View>
                        {savings > 0 && (
                            <View style={styles.summaryRow}>
                                <Text style={[styles.summaryLabel, { color: '#4CAF50' }]}>{lang === 'ar' ? 'التوفير' : 'Savings'}</Text>
                                <Text style={[styles.summaryValue, { color: '#4CAF50' }]}>-{savings.toLocaleString()} {lang === 'ar' ? 'د.ع' : 'IQD'}</Text>
                            </View>
                        )}
                        <View style={[styles.divider, { backgroundColor: colors.border }]} />
                        <View style={styles.summaryRow}>
                            <Text style={[styles.totalLabel, { color: colors.text }]}>{lang === 'ar' ? 'الإجمالي' : 'Total'}</Text>
                            <Text style={[styles.totalValue, { color: colors.primary }]}>{total.toLocaleString()} {lang === 'ar' ? 'د.ع' : 'IQD'}</Text>
                        </View>
                        <TouchableOpacity onPress={handleCheckout} activeOpacity={0.85}>
                            <LinearGradient
                                colors={hasEnoughBalance ? ['#00B894', '#00CEC9'] : ['#B2BEC3', '#636E72']}
                                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                                style={styles.checkoutBtn}>
                                <Ionicons name={hasEnoughBalance ? 'wallet' : 'alert-circle'} size={20} color="#FFF" />
                                <Text style={styles.checkoutText}>
                                    {hasEnoughBalance
                                        ? (lang === 'ar' ? 'شراء من المحفظة' : 'Pay from Wallet')
                                        : (lang === 'ar' ? 'رصيد غير كافٍ' : 'Insufficient Balance')}
                                </Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                </>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.xl, paddingBottom: Spacing.lg },
    headerTitle: { fontSize: FontSize.xxl, fontWeight: '800' },
    clearText: { fontSize: FontSize.sm, fontWeight: '600' },
    emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: Spacing.md, paddingBottom: 80 },
    emptyTitle: { fontSize: FontSize.xxl, fontWeight: '800' },
    emptySub: { fontSize: FontSize.md, textAlign: 'center' },
    emptyBtn: { paddingHorizontal: Spacing.xxl, paddingVertical: Spacing.md, borderRadius: BorderRadius.xl, marginTop: Spacing.md },
    emptyBtnText: { color: '#FFF', fontSize: FontSize.lg, fontWeight: '700' },
    listContent: { padding: Spacing.xl, paddingBottom: 280 },
    cartItem: { flexDirection: 'row', borderRadius: BorderRadius.lg, marginBottom: Spacing.md, overflow: 'hidden', ...Shadow.sm },
    cartImage: { width: 90, height: 90 },
    cartInfo: { flex: 1, padding: Spacing.md, justifyContent: 'center' },
    cartTitle: { fontSize: FontSize.sm, fontWeight: '700', marginBottom: 2, lineHeight: 18 },
    cartInstructor: { fontSize: FontSize.xs, marginBottom: Spacing.xs },
    cartPriceRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
    cartPrice: { fontSize: FontSize.md, fontWeight: '800' },
    cartOldPrice: { fontSize: FontSize.xs, textDecorationLine: 'line-through' },
    removeBtn: { padding: Spacing.md, justifyContent: 'center' },
    summary: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: Spacing.xl, borderTopLeftRadius: BorderRadius.xxl, borderTopRightRadius: BorderRadius.xxl, ...Shadow.md },
    walletRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, borderWidth: 1, marginBottom: Spacing.md },
    walletInfo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    walletLabel: { fontSize: 13, fontWeight: '700' },
    walletAmount: { fontSize: 15, fontWeight: '800' },
    summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.sm },
    summaryLabel: { fontSize: FontSize.md },
    summaryValue: { fontSize: FontSize.md, fontWeight: '600' },
    divider: { height: 1, marginVertical: Spacing.sm },
    totalLabel: { fontSize: FontSize.lg, fontWeight: '800' },
    totalValue: { fontSize: FontSize.xl, fontWeight: '900' },
    checkoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, borderRadius: BorderRadius.xl, paddingVertical: Spacing.md + 2, marginTop: Spacing.lg },
    checkoutText: { color: '#FFF', fontSize: FontSize.lg, fontWeight: '700' },
});
