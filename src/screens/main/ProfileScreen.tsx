import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, FontSize, FontWeight, Shadow } from '../../constants/theme';
import { useUserStore } from '../../store/userStore';
import { Tag } from '../../components/common/Tag';

interface ProfileScreenProps {
  navigation: any;
}

export function ProfileScreen({ navigation }: ProfileScreenProps) {
  const { preferences, setPreferences } = useUserStore();

  function resetOnboarding() {
    Alert.alert('Reset Preferences', 'This will reset all your preferences.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset',
        style: 'destructive',
        onPress: () => {
          setPreferences({ onboardingComplete: false, cuisines: [], dietType: 'both', budget: 'mid' });
        },
      },
    ]);
  }

  const dietLabel = {
    veg: 'Vegetarian',
    'non-veg': 'Non-Vegetarian',
    both: 'Everything',
  }[preferences.dietType];

  const budgetLabel = {
    budget: 'Budget Friendly (Under ₹200)',
    mid: 'Mid-Range (₹200–₹600)',
    premium: 'Premium (₹600+)',
  }[preferences.budget];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={styles.header}>
          <Text style={styles.title}>Profile</Text>
        </View>

        {/* Avatar */}
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={40} color={Colors.white} />
          </View>
          <Text style={styles.userName}>Food Explorer</Text>
          <Text style={styles.userSub}>Discovering great dishes nearby</Text>
        </View>

        {/* Preferences */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>My Preferences</Text>

          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <Ionicons name="leaf-outline" size={18} color={Colors.vegGreen} />
              <Text style={styles.rowLabel}>Diet</Text>
            </View>
            <Tag label={dietLabel} variant={preferences.dietType === 'veg' ? 'veg' : preferences.dietType === 'non-veg' ? 'non-veg' : 'generic'} />
          </View>

          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <Ionicons name="wallet-outline" size={18} color={Colors.info} />
              <Text style={styles.rowLabel}>Budget</Text>
            </View>
            <Text style={styles.rowValue}>{budgetLabel}</Text>
          </View>

          <View style={[styles.row, { alignItems: 'flex-start' }]}>
            <View style={styles.rowLeft}>
              <Ionicons name="restaurant-outline" size={18} color={Colors.primary} />
              <Text style={styles.rowLabel}>Cuisines</Text>
            </View>
            <View style={styles.cuisineTags}>
              {preferences.cuisines.length > 0
                ? preferences.cuisines.slice(0, 4).map((c) => (
                    <Tag key={c} label={c} variant="popular" style={{ marginBottom: 4 }} />
                  ))
                : <Text style={styles.rowValue}>All cuisines</Text>
              }
              {preferences.cuisines.length > 4 && (
                <Text style={styles.moreText}>+{preferences.cuisines.length - 4} more</Text>
              )}
            </View>
          </View>
        </View>

        {/* Settings */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Settings</Text>

          {[
            { icon: 'options-outline', label: 'Edit Preferences', onPress: resetOnboarding, color: Colors.primary },
            { icon: 'notifications-outline', label: 'Notifications', onPress: () => {}, color: Colors.text },
            { icon: 'location-outline', label: 'Location Settings', onPress: () => {}, color: Colors.text },
            { icon: 'shield-checkmark-outline', label: 'Privacy', onPress: () => {}, color: Colors.text },
            { icon: 'help-circle-outline', label: 'Help & Support', onPress: () => {}, color: Colors.text },
          ].map(({ icon, label, onPress, color }) => (
            <TouchableOpacity
              key={label}
              style={styles.settingRow}
              onPress={onPress}
              accessibilityRole="button"
              accessibilityLabel={label}
            >
              <Ionicons name={icon as any} size={20} color={color} />
              <Text style={[styles.settingLabel, { color }]}>{label}</Text>
              <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.versionInfo}>
          <Text style={styles.versionText}>CraveSpot v1.0.0</Text>
          <Text style={styles.versionSub}>Made with ❤️ for foodies</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.md, paddingBottom: Spacing.lg },
  title: { fontSize: FontSize.xxxl, fontWeight: FontWeight.extrabold, color: Colors.text },

  avatarSection: { alignItems: 'center', paddingVertical: Spacing.xxl },
  avatar: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: Colors.primary,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: Spacing.lg,
    ...Shadow.card,
  },
  userName: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.text, marginBottom: 4 },
  userSub: { fontSize: FontSize.sm, color: Colors.textSecondary },

  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    marginHorizontal: Spacing.xl,
    marginBottom: Spacing.lg,
    padding: Spacing.xl,
    ...Shadow.sm,
  },
  cardTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.text, marginBottom: Spacing.lg },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rowLabel: { fontSize: FontSize.md, color: Colors.text, fontWeight: FontWeight.medium },
  rowValue: { fontSize: FontSize.sm, color: Colors.textSecondary, maxWidth: 180, textAlign: 'right' },
  cuisineTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, justifyContent: 'flex-end', maxWidth: 200 },
  moreText: { fontSize: FontSize.xs, color: Colors.textMuted, alignSelf: 'center' },

  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  settingLabel: { flex: 1, fontSize: FontSize.md, fontWeight: FontWeight.medium },

  versionInfo: { alignItems: 'center', paddingVertical: Spacing.xxl },
  versionText: { fontSize: FontSize.sm, color: Colors.textMuted },
  versionSub: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 4 },
});
