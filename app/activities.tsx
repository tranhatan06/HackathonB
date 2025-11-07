import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Pressable,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Image } from "expo-image";
import { ArrowLeft, CheckCircle, Clock, XCircle } from "lucide-react-native";
import { useGreenChain } from "@/contexts/GreenChainContext";
import colors from "@/constants/colors";
import { Activity } from "@/types/activity";

export default function ActivitiesScreen() {
  const router = useRouter();
  const { activities } = useGreenChain();

  const renderActivity = (activity: Activity) => {
    const getStatusIcon = () => {
      switch (activity.status) {
        case "verified":
          return <CheckCircle color={colors.success} size={20} />;
        case "pending":
          return <Clock color={colors.warning} size={20} />;
        case "rejected":
          return <XCircle color={colors.error} size={20} />;
      }
    };

    const getStatusColor = () => {
      switch (activity.status) {
        case "verified":
          return colors.success;
        case "pending":
          return colors.warning;
        case "rejected":
          return colors.error;
      }
    };

    return (
      <Pressable key={activity.id} style={styles.activityCard}>
        <Image
          source={{ uri: activity.imageUrl }}
          style={styles.activityImage}
        />
        <View style={styles.activityContent}>
          <View style={styles.activityHeader}>
            <Text style={styles.activityTitle} numberOfLines={1}>
              {activity.title}
            </Text>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: getStatusColor() + "20" },
              ]}
            >
              {getStatusIcon()}
            </View>
          </View>

          <Text style={styles.activityDescription} numberOfLines={2}>
            {activity.description}
          </Text>

          <View style={styles.activityMeta}>
            <Text style={styles.activityLocation} numberOfLines={1}>
              📍 {activity.location}
            </Text>
            <Text style={styles.activityTime}>
              {new Date(activity.timestamp).toLocaleDateString()}
            </Text>
          </View>

          <View style={styles.activityFooter}>
            <View style={styles.activityPoints}>
              <Text style={styles.pointsText}>+{activity.points} pts</Text>
            </View>

            {activity.certificateId && (
              <View style={styles.certificateInfo}>
                <Text style={styles.certificateLabel}>NFT:</Text>
                <Text style={styles.certificateId}>
                  {activity.certificateId}
                </Text>
              </View>
            )}
          </View>

          {activity.verifiedBy && (
            <View style={styles.verificationInfo}>
              <Text style={styles.verifiedBy}>
                Verified by {activity.verifiedBy === "ai" ? "AI" : "Human"}
              </Text>
            </View>
          )}
        </View>
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <SafeAreaView edges={["top"]} style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <ArrowLeft color={colors.text} size={24} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>All Activities</Text>
          <View style={{ width: 40 }} />
        </View>
      </SafeAreaView>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {activities.map(renderActivity)}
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
    backgroundColor: colors.cardBackground,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "flex-start",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700" as const,
    color: colors.text,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  activityCard: {
    backgroundColor: colors.cardBackground,
    borderRadius: 16,
    marginBottom: 16,
    overflow: "hidden",
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  activityImage: {
    width: "100%",
    height: 180,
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
    fontSize: 18,
    fontWeight: "700" as const,
    color: colors.text,
    flex: 1,
    marginRight: 12,
  },
  statusBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  activityDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: 12,
  },
  activityMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  activityLocation: {
    fontSize: 13,
    color: colors.textLight,
    flex: 1,
    marginRight: 8,
  },
  activityTime: {
    fontSize: 12,
    color: colors.textLight,
  },
  activityFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  activityPoints: {
    backgroundColor: colors.accent,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  pointsText: {
    fontSize: 14,
    fontWeight: "700" as const,
    color: colors.primary,
  },
  certificateInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  certificateLabel: {
    fontSize: 12,
    fontWeight: "600" as const,
    color: colors.blockchain,
  },
  certificateId: {
    fontSize: 12,
    fontWeight: "600" as const,
    color: colors.blockchain,
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
  },
  verificationInfo: {
    backgroundColor: colors.backgroundGray,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: "flex-start",
  },
  verifiedBy: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: "500" as const,
  },
});
