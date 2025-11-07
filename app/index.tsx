import { StyleSheet, View, Text, TouchableOpacity, ScrollView, Animated, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Image } from "expo-image";
import { Leaf, Award, TrendingUp, Plus, List, User } from "lucide-react-native";
import { useGreenChain } from "@/contexts/GreenChainContext";
import colors from "@/constants/colors";
import { useRef, useEffect } from "react";
import * as Haptics from "expo-haptics";

export default function HomeScreen() {
  const router = useRouter();
  const { profile, verifiedActivities, pendingActivities } = useGreenChain();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.05,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [scaleAnim]);

  const handlePressIn = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleRecord = () => {
    handlePressIn();
    router.push("/record");
  };

  const handleActivities = () => {
    handlePressIn();
    router.push("/activities");
  };

  const handleProfile = () => {
    handlePressIn();
    router.push("/profile");
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[colors.primary, colors.primaryDark]}
        style={styles.header}
      >
        <SafeAreaView edges={["top"]} style={styles.headerContent}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.greeting}>Hello,</Text>
              <Text style={styles.name}>{profile.name}</Text>
            </View>
            <TouchableOpacity onPress={handleProfile} style={styles.avatar}>
              <Image source={{ uri: profile.avatar }} style={styles.avatarImage} />
            </TouchableOpacity>
          </View>

          <Animated.View style={[styles.scoreCard, { transform: [{ scale: scaleAnim }] }]}>
            <View style={styles.scoreContent}>
              <Leaf color={colors.primary} size={32} strokeWidth={2.5} />
              <View style={styles.scoreText}>
                <Text style={styles.scoreLabel}>Green Score</Text>
                <Text style={styles.scoreValue}>{profile.greenScore.toLocaleString()}</Text>
              </View>
            </View>
          </Animated.View>
        </SafeAreaView>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: colors.accent }]}>
              <Award color={colors.primary} size={24} />
            </View>
            <Text style={styles.statValue}>{profile.totalActivities}</Text>
            <Text style={styles.statLabel}>Activities</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: "#DBEAFE" }]}>
              <TrendingUp color={colors.verified} size={24} />
            </View>
            <Text style={styles.statValue}>{profile.co2Offset}t</Text>
            <Text style={styles.statLabel}>CO₂ Offset</Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Activities</Text>
            <TouchableOpacity onPress={handleActivities}>
              <Text style={styles.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>

          {verifiedActivities.slice(0, 3).map((activity) => (
            <TouchableOpacity key={activity.id} style={styles.activityCard}>
              <Image source={{ uri: activity.imageUrl }} style={styles.activityImage} />
              <View style={styles.activityContent}>
                <View style={styles.activityHeader}>
                  <Text style={styles.activityTitle} numberOfLines={1}>
                    {activity.title}
                  </Text>
                  {activity.status === "verified" && (
                    <View style={styles.verifiedBadge}>
                      <Text style={styles.verifiedText}>✓</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.activityDescription} numberOfLines={2}>
                  {activity.description}
                </Text>
                <View style={styles.activityFooter}>
                  <Text style={styles.activityLocation}>{activity.location}</Text>
                  <Text style={styles.activityPoints}>+{activity.points} pts</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}

          {pendingActivities.length > 0 && (
            <View style={styles.pendingSection}>
              <Text style={styles.pendingTitle}>
                {pendingActivities.length} activities pending verification
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      <SafeAreaView edges={["bottom"]} style={styles.bottomNav}>
        <View style={styles.navContent}>
          <TouchableOpacity style={styles.navButton} onPress={handleActivities}>
            <List color={colors.textSecondary} size={24} />
            <Text style={styles.navLabel}>Activities</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.fabButton} onPress={handleRecord}>
            <LinearGradient
              colors={[colors.primary, colors.primaryDark]}
              style={styles.fabGradient}
            >
              <Plus color="#FFFFFF" size={32} strokeWidth={3} />
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity style={styles.navButton} onPress={handleProfile}>
            <User color={colors.textSecondary} size={24} />
            <Text style={styles.navLabel}>Profile</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundGray,
  },
  header: {
    paddingBottom: 24,
  },
  headerContent: {
    paddingHorizontal: 20,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  greeting: {
    fontSize: 16,
    color: "rgba(255, 255, 255, 0.8)",
    marginBottom: 4,
  },
  name: {
    fontSize: 24,
    fontWeight: "700" as const,
    color: "#FFFFFF",
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    overflow: "hidden",
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  scoreCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  scoreContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  scoreText: {
    flex: 1,
  },
  scoreLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  scoreValue: {
    fontSize: 36,
    fontWeight: "700" as const,
    color: colors.text,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  statsGrid: {
    flexDirection: "row",
    gap: 12,
    marginTop: 20,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.cardBackground,
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "700" as const,
    color: colors.text,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700" as const,
    color: colors.text,
  },
  seeAll: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: colors.primary,
  },
  activityCard: {
    backgroundColor: colors.cardBackground,
    borderRadius: 16,
    marginBottom: 12,
    overflow: "hidden",
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  activityImage: {
    width: "100%",
    height: 160,
    backgroundColor: colors.backgroundGray,
  },
  activityContent: {
    padding: 16,
  },
  activityHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  activityTitle: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: colors.text,
    flex: 1,
    marginRight: 8,
  },
  verifiedBadge: {
    backgroundColor: colors.success,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  verifiedText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700" as const,
  },
  activityDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 12,
    lineHeight: 20,
  },
  activityFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  activityLocation: {
    fontSize: 12,
    color: colors.textLight,
    flex: 1,
  },
  activityPoints: {
    fontSize: 14,
    fontWeight: "700" as const,
    color: colors.primary,
  },
  pendingSection: {
    backgroundColor: colors.warning + "20",
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
  },
  pendingTitle: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: colors.warning,
    textAlign: "center",
  },
  bottomNav: {
    backgroundColor: colors.cardBackground,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  navContent: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  navButton: {
    alignItems: "center",
    gap: 4,
  },
  navLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: "500" as const,
  },
  fabButton: {
    marginTop: -28,
  },
  fabGradient: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
});
