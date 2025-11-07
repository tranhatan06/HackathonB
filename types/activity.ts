export type ActivityType =
  | "planting"
  | "recycling"
  | "cleanup"
  | "transport"
  | "energy";

export type ActivityStatus = "verified" | "pending" | "rejected";

export interface Activity {
  id: string;
  type: ActivityType;
  title: string;
  description: string;
  imageUrl: string;
  location: string;
  timestamp: number;
  status: ActivityStatus;
  points: number;
  certificateId?: string;
  verifiedBy?: "ai" | "human";
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt?: number;
  progress: number;
  maxProgress: number;
}

export interface UserProfile {
  id: string;
  name: string;
  avatar: string;
  greenScore: number;
  totalActivities: number;
  co2Offset: number;
  achievements: Achievement[];
  activities: Activity[];
}
