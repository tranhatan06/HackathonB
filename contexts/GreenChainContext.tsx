import createContextHook from "@nkzw/create-context-hook";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useState, useEffect, useMemo, useCallback } from "react";
import { Activity, UserProfile } from "@/types/activity";
import { mockUserProfile, mockActivities } from "@/mocks/activities";

const STORAGE_KEY = "greenchain_profile";

export const [GreenChainProvider, useGreenChain] = createContextHook(() => {
  const [profile, setProfile] = useState<UserProfile>(mockUserProfile);
  const [activities, setActivities] = useState<Activity[]>(mockActivities);

  const profileQuery = useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : mockUserProfile;
    },
  });

  const { mutate: saveData } = useMutation({
    mutationFn: async (data: {
      profile: UserProfile;
      activities: Activity[];
    }) => {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return data;
    },
  });

  useEffect(() => {
    if (profileQuery.data) {
      setProfile(profileQuery.data);
      setActivities(profileQuery.data.activities || mockActivities);
    }
  }, [profileQuery.data]);

  const addActivity = useCallback(
    (activity: Activity) => {
      const updated = [activity, ...activities];
      setActivities(updated);
      const updatedProfile = {
        ...profile,
        activities: updated,
        totalActivities: profile.totalActivities + 1,
        greenScore: profile.greenScore + activity.points,
      };
      setProfile(updatedProfile);
      saveData({ profile: updatedProfile, activities: updated });
    },
    [activities, profile, saveData]
  );

  const verifiedActivities = useMemo(
    () => activities.filter((a) => a.status === "verified"),
    [activities]
  );

  const pendingActivities = useMemo(
    () => activities.filter((a) => a.status === "pending"),
    [activities]
  );

  return useMemo(
    () => ({
      profile,
      activities,
      verifiedActivities,
      pendingActivities,
      addActivity,
      isLoading: profileQuery.isLoading,
    }),
    [
      profile,
      activities,
      verifiedActivities,
      pendingActivities,
      addActivity,
      profileQuery.isLoading,
    ]
  );
});
