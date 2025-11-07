import { useState, useRef } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Platform,
  Alert,
  ActivityIndicator,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { CameraView, CameraType, useCameraPermissions } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import {
  X,
  Camera as CameraIcon,
  FlipHorizontal,
  CheckCircle,
  Sparkles,
  ImageIcon,
  RotateCcw,
} from "lucide-react-native";
import { useGreenChain } from "@/contexts/GreenChainContext";
import colors from "@/constants/colors";
import { ActivityType } from "@/types/activity";
import * as Haptics from "expo-haptics";
import { generateObject, generateText } from "@rork/toolkit-sdk";
import { z } from "zod";

const ACTIVITY_TYPES: { type: ActivityType; label: string; icon: string }[] = [
  { type: "planting", label: "Planting", icon: "🌱" },
  { type: "recycling", label: "Recycling", icon: "♻️" },
  { type: "cleanup", label: "Cleanup", icon: "🧹" },
  { type: "transport", label: "Transport", icon: "🚴" },
  { type: "energy", label: "Energy", icon: "⚡" },
];

export default function RecordScreen() {
  const router = useRouter();
  const { addActivity } = useGreenChain();
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>("back");
  const [selectedType, setSelectedType] = useState<ActivityType | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const cameraRef = useRef<CameraView>(null);

  if (!permission) {
    return (
      <View style={styles.container}>
        <SafeAreaView style={styles.centerContent}>
          <Text style={styles.messageText}>Loading camera...</Text>
        </SafeAreaView>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <SafeAreaView style={styles.centerContent}>
          <Text style={styles.messageText}>
            We need camera access to record activities
          </Text>
          <TouchableOpacity
            style={styles.permissionButton}
            onPress={requestPermission}
          >
            <Text style={styles.permissionButtonText}>Grant Permission</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </View>
    );
  }

  const toggleCameraFacing = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setFacing((current) => (current === "back" ? "front" : "back"));
  };

  const handleCapture = async () => {
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    try {
      if (cameraRef.current) {
        const photo = await cameraRef.current.takePictureAsync({
          base64: true,
          quality: 0.7,
        });

        if (photo?.base64) {
          setCapturedImage(`data:image/jpeg;base64,${photo.base64}`);
          setShowConfirmation(true);
        }
      }
    } catch (error) {
      console.error("Failed to capture image:", error);
      Alert.alert("Error", "Failed to capture image. Please try again.");
    }
  };

  const handleGalleryPick = async () => {
    try {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (status !== "granted") {
        Alert.alert(
          "Permission Required",
          "We need gallery access to upload photos"
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: "images",
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.7,
        base64: true,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        if (asset.base64) {
          setCapturedImage(`data:image/jpeg;base64,${asset.base64}`);
          setShowConfirmation(true);
        } else if (asset.uri) {
          setCapturedImage(asset.uri);
          setShowConfirmation(true);
        }
      }
    } catch (error) {
      console.error("Failed to pick image:", error);
      Alert.alert("Error", "Failed to pick image. Please try again.");
    }
  };

  const handleConfirmPhoto = async () => {
    if (!capturedImage) return;

    setShowConfirmation(false);
    setIsAnalyzing(true);

    try {
      let base64Image = capturedImage;

      if (capturedImage.startsWith("data:image")) {
        base64Image = capturedImage.split(",")[1];
      } else if (capturedImage.startsWith("file://")) {
        const response = await fetch(capturedImage);
        const blob = await response.blob();
        const reader = new FileReader();
        base64Image = await new Promise<string>((resolve) => {
          reader.onloadend = () => {
            const result = reader.result as string;
            resolve(result.split(",")[1]);
          };
          reader.readAsDataURL(blob);
        });
      }

      const analysis = await analyzeActivity(base64Image);

      setSelectedType(analysis.activityType);
      setTitle(analysis.title);
      setDescription(analysis.description);
      setIsAnalyzing(false);
      setShowForm(true);
    } catch (error) {
      console.error("Failed to analyze image:", error);
      Alert.alert("Error", "Failed to analyze image. Please try again.");
      setIsAnalyzing(false);
      setCapturedImage(null);
    }
  };

  const handleRetakePhoto = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setCapturedImage(null);
    setShowConfirmation(false);
  };

  const analyzeActivity = async (base64Image: string) => {
    try {
      const imageData = `data:image/jpeg;base64,${base64Image}`;

      const result = await generateObject({
        schema: z.object({
          activityType: z
            .enum(["planting", "recycling", "cleanup", "transport", "energy"])
            .describe("Type of eco-friendly activity detected in the image"),
          title: z
            .string()
            .describe("Short, engaging title for the activity (max 50 chars)"),
          description: z
            .string()
            .describe("Detailed description of what's happening in the image"),
          confidence: z
            .number()
            .min(0)
            .max(1)
            .describe("Confidence level of the detection"),
          suggestedPoints: z
            .number()
            .min(0)
            .describe("Suggested points based on activity impact"),
        }),
        messages: [
          {
            role: "user",
            content: [
              {
                type: "image",
                image: imageData,
              },
              {
                type: "text",
                text: `Analyze this image and detect what eco-friendly activity is being performed. Categories:
- planting: Trees, plants, gardening, reforestation
- recycling: Sorting waste, recycling materials, waste management
- cleanup: Beach cleanup, park cleanup, removing trash
- transport: Biking, walking, public transit, electric vehicles
- energy: Solar panels, renewable energy, energy conservation

Provide a title, description, activity type, confidence (0-1), and suggested points (50-300 based on impact).`,
              },
            ],
          },
        ],
      });

      console.log("AI Analysis Result:", result);

      if (result.confidence < 0.6) {
        Alert.alert(
          "Low Confidence",
          "The AI is not very confident about this activity. Please verify the details."
        );
      }

      return result;
    } catch (error) {
      console.error("Failed to analyze activity:", error);
      return {
        activityType: "cleanup" as ActivityType,
        title: "Eco Activity",
        description: "Please add details about your activity",
        confidence: 0.5,
        suggestedPoints: 100,
      };
    }
  };

  const handleSubmit = async () => {
    if (!selectedType || !title.trim()) {
      Alert.alert(
        "Missing Information",
        "Please select an activity type and enter a title"
      );
      return;
    }

    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    const points = await calculatePoints(selectedType, title, description);

    addActivity({
      id: Date.now().toString(),
      type: selectedType,
      title: title.trim(),
      description: description.trim(),
      imageUrl:
        capturedImage ||
        "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800",
      location: "Current Location",
      timestamp: Date.now(),
      status: "verified",
      points,
      verifiedBy: "ai",
      certificateId: `0x${Math.random()
        .toString(16)
        .substr(2, 8)}...${Math.random().toString(16).substr(2, 4)}`,
    });

    router.back();
  };

  const handleClose = () => {
    router.back();
  };

  const calculatePoints = async (
    type: ActivityType,
    title: string,
    desc: string
  ): Promise<number> => {
    try {
      const result = await generateText({
        messages: [
          {
            role: "user",
            content: `Calculate green points for this eco activity:
Type: ${type}
Title: ${title}
Description: ${desc}

Return ONLY a number between 50-300 based on environmental impact. Higher impact = more points.`,
          },
        ],
      });

      const points = parseInt(result.trim());
      return isNaN(points) ? 100 : Math.min(Math.max(points, 50), 300);
    } catch (error) {
      console.error("Failed to calculate points:", error);
      return 100;
    }
  };

  if (isAnalyzing) {
    return (
      <View style={styles.container}>
        <SafeAreaView style={styles.centerContent}>
          <Sparkles color={colors.primary} size={48} strokeWidth={2} />
          <Text style={styles.analyzingTitle}>Analyzing Activity...</Text>
          <Text style={styles.analyzingText}>
            AI is verifying your eco-friendly action
          </Text>
          <ActivityIndicator
            size="large"
            color={colors.primary}
            style={{ marginTop: 20 }}
          />
        </SafeAreaView>
      </View>
    );
  }

  if (showConfirmation && capturedImage) {
    return (
      <View style={styles.container}>
        <SafeAreaView edges={["top"]} style={styles.confirmationHeader}>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Confirm Photo</Text>
            <TouchableOpacity
              onPress={() => {
                setCapturedImage(null);
                setShowConfirmation(false);
              }}
              style={styles.closeButton}
            >
              <X color={colors.text} size={24} />
            </TouchableOpacity>
          </View>
        </SafeAreaView>

        <View style={styles.confirmationContainer}>
          <View style={styles.imagePreviewContainer}>
            <Image
              source={{ uri: capturedImage }}
              style={styles.imagePreview}
              resizeMode="contain"
            />
          </View>

          <View style={styles.confirmationActions}>
            <TouchableOpacity
              style={styles.retakeButton}
              onPress={handleRetakePhoto}
            >
              <RotateCcw color={colors.primary} size={24} />
              <Text style={styles.retakeButtonText}>Retake</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.usePhotoButton}
              onPress={handleConfirmPhoto}
            >
              <CheckCircle color="#FFFFFF" size={24} />
              <Text style={styles.usePhotoButtonText}>Use Photo</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  if (showForm) {
    return (
      <View style={styles.container}>
        <SafeAreaView edges={["top"]} style={styles.formHeader}>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Record Activity</Text>
            <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
              <X color={colors.text} size={24} />
            </TouchableOpacity>
          </View>
        </SafeAreaView>

        <View style={styles.formContainer}>
          <Text style={styles.sectionTitle}>Activity Type</Text>
          <View style={styles.typesGrid}>
            {ACTIVITY_TYPES.map((type) => (
              <TouchableOpacity
                key={type.type}
                style={[
                  styles.typeButton,
                  selectedType === type.type && styles.typeButtonSelected,
                ]}
                onPress={() => setSelectedType(type.type)}
              >
                <Text style={styles.typeIcon}>{type.icon}</Text>
                <Text
                  style={[
                    styles.typeLabel,
                    selectedType === type.type && styles.typeLabelSelected,
                  ]}
                >
                  {type.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.sectionTitle}>Title *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Planted 5 trees"
            placeholderTextColor={colors.textLight}
            value={title}
            onChangeText={setTitle}
          />

          <Text style={styles.sectionTitle}>Description</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Describe your activity..."
            placeholderTextColor={colors.textLight}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />

          <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
            <CheckCircle color="#FFFFFF" size={20} />
            <Text style={styles.submitButtonText}>Submit for Verification</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView ref={cameraRef} style={styles.camera} facing={facing}>
        <SafeAreaView edges={["top"]} style={styles.cameraHeader}>
          <TouchableOpacity
            onPress={handleClose}
            style={styles.cameraCloseButton}
          >
            <View style={styles.closeButtonBg}>
              <X color="#FFFFFF" size={24} />
            </View>
          </TouchableOpacity>
        </SafeAreaView>

        <SafeAreaView edges={["bottom"]} style={styles.cameraControls}>
          <TouchableOpacity
            onPress={toggleCameraFacing}
            style={styles.controlButton}
          >
            <View style={styles.controlButtonBg}>
              <FlipHorizontal color="#FFFFFF" size={28} />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleCapture}
            style={styles.captureButton}
          >
            <View style={styles.captureButtonInner}>
              <CameraIcon color="#FFFFFF" size={32} />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleGalleryPick}
            style={styles.controlButton}
          >
            <View style={styles.controlButtonBg}>
              <ImageIcon color="#FFFFFF" size={28} />
            </View>
          </TouchableOpacity>
        </SafeAreaView>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centerContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  messageText: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: "center",
    marginBottom: 20,
  },
  permissionButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  permissionButtonText: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#FFFFFF",
  },
  camera: {
    flex: 1,
  },
  cameraHeader: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  cameraCloseButton: {
    alignSelf: "flex-start",
  },
  closeButtonBg: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  cameraControls: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingVertical: 24,
    paddingHorizontal: 20,
  },
  controlButton: {
    width: 60,
  },
  controlButtonBg: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  captureButtonInner: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  formHeader: {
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
  headerTitle: {
    fontSize: 20,
    fontWeight: "700" as const,
    color: colors.text,
  },
  closeButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "flex-end",
  },
  formContainer: {
    flex: 1,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: colors.text,
    marginBottom: 12,
    marginTop: 8,
  },
  typesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 24,
  },
  typeButton: {
    backgroundColor: colors.backgroundGray,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 2,
    borderColor: "transparent",
  },
  typeButtonSelected: {
    backgroundColor: colors.accent,
    borderColor: colors.primary,
  },
  typeIcon: {
    fontSize: 20,
  },
  typeLabel: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: colors.textSecondary,
  },
  typeLabelSelected: {
    color: colors.primary,
  },
  input: {
    backgroundColor: colors.backgroundGray,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: colors.text,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  textArea: {
    minHeight: 100,
    paddingTop: 16,
  },
  submitButton: {
    backgroundColor: colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 24,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: "#FFFFFF",
  },
  analyzingTitle: {
    fontSize: 24,
    fontWeight: "700" as const,
    color: colors.text,
    marginTop: 24,
    marginBottom: 8,
  },
  analyzingText: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: "center",
  },
  confirmationHeader: {
    backgroundColor: colors.cardBackground,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  confirmationContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  imagePreviewContainer: {
    flex: 1,
    backgroundColor: "#000000",
    justifyContent: "center",
    alignItems: "center",
  },
  imagePreview: {
    width: "100%",
    height: "100%",
  },
  confirmationActions: {
    flexDirection: "row",
    gap: 12,
    padding: 20,
    paddingBottom: 32,
    backgroundColor: colors.cardBackground,
  },
  retakeButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: colors.backgroundGray,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  retakeButtonText: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: colors.primary,
  },
  usePhotoButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  usePhotoButtonText: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: "#FFFFFF",
  },
});
