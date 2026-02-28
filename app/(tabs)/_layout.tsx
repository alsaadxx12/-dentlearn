import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Tabs } from 'expo-router';
import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { useI18n } from '../../constants/i18n';
import { useTheme } from '../../constants/theme';
import { useCart } from '../../context/CartContext';

function TabBarIcon({ name, color, focused }: { name: keyof typeof Ionicons.glyphMap; color: string; focused: boolean }) {
  return (
    <View style={styles.iconContainer}>
      {focused && (
        <View style={styles.activeIndicator}>
          <LinearGradient colors={['#00B894', '#55E6C1']} style={styles.indicatorGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} />
        </View>
      )}
      <Ionicons name={name} size={24} color={color} />
    </View>
  );
}

function CartTabIcon({ color, focused }: { color: string; focused: boolean }) {
  const { itemCount } = useCart();
  const { colors } = useTheme();
  return (
    <View style={styles.iconContainer}>
      {focused && (
        <View style={styles.activeIndicator}>
          <LinearGradient colors={['#00B894', '#55E6C1']} style={styles.indicatorGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} />
        </View>
      )}
      <Ionicons name={focused ? 'cart' : 'cart-outline'} size={24} color={color} />
      {itemCount > 0 && (
        <View style={[styles.badge, { backgroundColor: colors.secondary }]}>
          <View style={styles.badgeInner}>
            <Ionicons name="ellipse" size={5} color="#FFF" />
          </View>
        </View>
      )}
    </View>
  );
}

function ProfileTabIcon({ color, focused }: { color: string; focused: boolean }) {
  return (
    <View style={styles.iconContainer}>
      {focused && (
        <View style={styles.activeIndicator}>
          <LinearGradient colors={['#00B894', '#55E6C1']} style={styles.indicatorGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} />
        </View>
      )}
      <View style={[styles.profileIcon, { borderColor: focused ? color : 'transparent' }]}>
        <Ionicons name={focused ? 'person' : 'person-outline'} size={18} color={color} />
      </View>
    </View>
  );
}

export default function TabLayout() {
  const { colors } = useTheme();
  const { t } = useI18n();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.backgroundLight,
          borderTopWidth: 0,
          height: Platform.OS === 'ios' ? 88 : 75,
          paddingBottom: Platform.OS === 'ios' ? 28 : 16,
          paddingTop: 8,
          ...Platform.select({
            ios: { shadowColor: '#000', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.08, shadowRadius: 12 },
            android: { elevation: 15 },
          }),
        },
        tabBarLabelStyle: { fontSize: 10, fontWeight: '600', marginTop: 2 },
      }}
    >
      <Tabs.Screen
        name="profile"
        options={{
          title: t('profile'),
          tabBarIcon: ({ color, focused }) => <ProfileTabIcon color={color} focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="index"
        options={{
          title: t('home'),
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon name={focused ? 'home' : 'home-outline'} color={color} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="wallet"
        options={{
          title: t('wallet'),
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon name={focused ? 'wallet' : 'wallet-outline'} color={color} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="my-courses"
        options={{
          title: t('myCourses'),
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon name={focused ? 'book' : 'book-outline'} color={color} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: t('cart'),
          tabBarIcon: ({ color, focused }) => <CartTabIcon color={color} focused={focused} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconContainer: { alignItems: 'center', justifyContent: 'center', position: 'relative' },
  activeIndicator: { position: 'absolute', top: -12, width: 24, height: 3, borderRadius: 2, overflow: 'hidden' },
  indicatorGradient: { flex: 1, borderRadius: 2 },
  badge: { position: 'absolute', top: -3, right: -6, width: 14, height: 14, borderRadius: 7 },
  badgeInner: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  profileIcon: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, justifyContent: 'center', alignItems: 'center' },
});
