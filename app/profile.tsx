import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Image } from "expo-image";
import {
  ArrowLeft,
  Award,
  TrendingUp,
  Leaf,
  Lock,
  Unlock,
} from "lucide-react-native";
import { useGreenChain } from "@/contexts/GreenChainContext";
import colors from "@/constants/colors";

export default function ProfileScreen() {
  const router = useRouter();
  const { profile } = useGreenChain();

  const unlockedAchievements = profile.achievements.filter((a) => a.unlockedAt);
  const lockedAchievements = profile.achievements.filter((a) => !a.unlockedAt);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[colors.primary, colors.primaryDark]}
        style={styles.header}
      >
        <SafeAreaView edges={["top"]} style={styles.headerContent}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <View style={styles.backButtonBg}>
              <ArrowLeft color="#FFFFFF" size={24} />
            </View>
          </TouchableOpacity>

          <View style={styles.profileInfo}>
            <View style={styles.avatarContainer}>
              <Image source={{ uri: profile.avatar }} style={styles.avatar} />
            </View>
            <Text style={styles.profileName}>{profile.name}</Text>
            <Text style={styles.profileBio}>
              Eco Warrior • Blockchain Verified
            </Text>

            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{profile.greenScore}</Text>
                <Text style={styles.statLabel}>Green Score</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{profile.totalActivities}</Text>
                <Text style={styles.statLabel}>Activities</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{profile.co2Offset}t</Text>
                <Text style={styles.statLabel}>CO₂ Offset</Text>
              </View>
            </View>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.impactCard}>
          <View style={styles.impactHeader}>
            <Leaf color={colors.primary} size={24} />
            <Text style={styles.impactTitle}>Environmental Impact</Text>
          </View>
          <View style={styles.impactStats}>
            <View style={styles.impactItem}>
              <Text style={styles.impactValue}>
                🌳 {Math.floor(profile.totalActivities * 2.5)}
              </Text>
              <Text style={styles.impactLabel}>Trees Saved</Text>
            </View>
            <View style={styles.impactItem}>
              <Text style={styles.impactValue}>
                💧 {Math.floor(profile.totalActivities * 150)}L
              </Text>
              <Text style={styles.impactLabel}>Water Saved</Text>
            </View>
            <View style={styles.impactItem}>
              <Text style={styles.impactValue}>
                ♻️ {Math.floor(profile.totalActivities * 5)}kg
              </Text>
              <Text style={styles.impactLabel}>Recycled</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Award color={colors.primary} size={20} />
            <Text style={styles.sectionTitle}>
              Achievements ({unlockedAchievements.length}/
              {profile.achievements.length})
            </Text>
          </View>

          <View style={styles.achievementsGrid}>
            {unlockedAchievements.map((achievement) => (
              <View key={achievement.id} style={styles.achievementCard}>
                <View style={styles.achievementIconContainer}>
                  <Text style={styles.achievementIcon}>{achievement.icon}</Text>
                  <View style={styles.unlockedBadge}>
                    <Unlock color="#FFFFFF" size={12} />
                  </View>
                </View>
                <Text style={styles.achievementTitle} numberOfLines={1}>
                  {achievement.title}
                </Text>
                <Text style={styles.achievementDescription} numberOfLines={2}>
                  {achievement.description}
                </Text>
                {achievement.unlockedAt && (
                  <Text style={styles.achievementDate}>
                    {new Date(achievement.unlockedAt).toLocaleDateString()}
                  </Text>
                )}
              </View>
            ))}

            {lockedAchievements.map((achievement) => (
              <View
                key={achievement.id}
                style={[styles.achievementCard, styles.achievementLocked]}
              >
                <View style={styles.achievementIconContainer}>
                  <Text style={styles.achievementIconLocked}>
                    {achievement.icon}
                  </Text>
                  <View style={styles.lockedBadge}>
                    <Lock color="#FFFFFF" size={12} />
                  </View>
                </View>
                <Text
                  style={[styles.achievementTitle, styles.textLocked]}
                  numberOfLines={1}
                >
                  {achievement.title}
                </Text>
                <View style={styles.progressBar}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${
                          (achievement.progress / achievement.maxProgress) * 100
                        }%`,
                      },
                    ]}
                  />
                </View>
                <Text style={styles.progressText}>
                  {achievement.progress}/{achievement.maxProgress}
                </Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <TrendingUp color={colors.verified} size={20} />
            <Text style={styles.sectionTitle}>Blockchain Certificates</Text>
          </View>

          <View style={styles.certificatesCard}>
            <Text style={styles.certificatesCount}>
              {profile.activities.filter((a) => a.certificateId).length}
            </Text>
            <Text style={styles.certificatesLabel}>
              Verified NFT/SBT Certificates
            </Text>
            <Text style={styles.certificatesDescription}>
              All your verified activities are permanently recorded on the
              blockchain, ensuring transparency and authenticity.
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundGray,
  },
  header: {
    paddingBottom: 32,
  },
  headerContent: {
    paddingHorizontal: 20,
  },
  backButton: {
    alignSelf: "flex-start",
    marginBottom: 20,
  },
  backButtonBg: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  profileInfo: {
    alignItems: "center",
  },
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 4,
    borderColor: "#FFFFFF",
    overflow: "hidden",
    marginBottom: 16,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  avatar: {
    width: "100%",
    height: "100%",
  },
  profileName: {
    fontSize: 24,
    fontWeight: "700" as const,
    color: "#FFFFFF",
    marginBottom: 4,
  },
  profileBio: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.8)",
    marginBottom: 24,
  },
  statsRow: {
    flexDirection: "row",
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    gap: 16,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statValue: {
    fontSize: 20,
    fontWeight: "700" as const,
    color: "#FFFFFF",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.8)",
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  impactCard: {
    backgroundColor: colors.cardBackground,
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  impactHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  impactTitle: {
    fontSize: 18,
    fontWeight: "700" as const,
    color: colors.text,
  },
  impactStats: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  impactItem: {
    alignItems: "center",
  },
  impactValue: {
    fontSize: 20,
    fontWeight: "700" as const,
    marginBottom: 4,
  },
  impactLabel: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700" as const,
    color: colors.text,
  },
  achievementsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  achievementCard: {
    backgroundColor: colors.cardBackground,
    borderRadius: 12,
    padding: 16,
    width: "48%",
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  achievementLocked: {
    opacity: 0.6,
  },
  achievementIconContainer: {
    position: "relative",
    alignSelf: "flex-start",
    marginBottom: 8,
  },
  achievementIcon: {
    fontSize: 40,
  },
  achievementIconLocked: {
    fontSize: 40,
    opacity: 0.5,
  },
  unlockedBadge: {
    position: "absolute",
    bottom: -4,
    right: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.success,
    justifyContent: "center",
    alignItems: "center",
  },
  lockedBadge: {
    position: "absolute",
    bottom: -4,
    right: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.textLight,
    justifyContent: "center",
    alignItems: "center",
  },
  achievementTitle: {
    fontSize: 14,
    fontWeight: "700" as const,
    color: colors.text,
    marginBottom: 4,
  },
  achievementDescription: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 16,
    marginBottom: 8,
  },
  achievementDate: {
    fontSize: 10,
    color: colors.textLight,
  },
  textLocked: {
    color: colors.textLight,
  },
  progressBar: {
    height: 4,
    backgroundColor: colors.backgroundGray,
    borderRadius: 2,
    overflow: "hidden",
    marginBottom: 4,
  },
  progressFill: {
    height: "100%",
    backgroundColor: colors.primary,
  },
  progressText: {
    fontSize: 10,
    color: colors.textLight,
    textAlign: "center",
  },
  certificatesCard: {
    backgroundColor: colors.cardBackground,
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  certificatesCount: {
    fontSize: 48,
    fontWeight: "700" as const,
    color: colors.blockchain,
    marginBottom: 8,
  },
  certificatesLabel: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: colors.text,
    marginBottom: 12,
  },
  certificatesDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 20,
  },
});
