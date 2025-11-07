import { Activity, Achievement, UserProfile } from "@/types/activity";

export const mockActivities: Activity[] = [
  {
    id: "1",
    type: "planting",
    title: "Planted 5 Trees",
    description: "Planted native trees in the community forest",
    imageUrl:
      "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800",
    location: "Ho Chi Minh City, Vietnam",
    timestamp: Date.now() - 2 * 60 * 60 * 1000,
    status: "verified",
    points: 150,
    certificateId: "0x7f8a...92c1",
    verifiedBy: "ai",
  },
  {
    id: "2",
    type: "recycling",
    title: "Recycled 10kg Plastic",
    description: "Collected and recycled plastic waste from the beach",
    imageUrl:
      "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=800",
    location: "Da Nang, Vietnam",
    timestamp: Date.now() - 1 * 24 * 60 * 60 * 1000,
    status: "verified",
    points: 100,
    certificateId: "0x3c2b...45a9",
    verifiedBy: "ai",
  },
  {
    id: "3",
    type: "cleanup",
    title: "Beach Cleanup Event",
    description: "Organized community beach cleanup with 20 volunteers",
    imageUrl:
      "https://images.unsplash.com/photo-1618477461853-cf6ed80faba5?w=800",
    location: "Nha Trang, Vietnam",
    timestamp: Date.now() - 3 * 24 * 60 * 60 * 1000,
    status: "pending",
    points: 200,
    verifiedBy: "ai",
  },
  {
    id: "4",
    type: "transport",
    title: "Bike to Work Week",
    description: "Used bicycle for daily commute for 5 consecutive days",
    imageUrl:
      "https://images.unsplash.com/photo-1571068316344-75bc76f77890?w=800",
    location: "Hanoi, Vietnam",
    timestamp: Date.now() - 5 * 24 * 60 * 60 * 1000,
    status: "verified",
    points: 80,
    certificateId: "0x9d1e...78f2",
    verifiedBy: "human",
  },
];

export const mockAchievements: Achievement[] = [
  {
    id: "1",
    title: "Tree Planter",
    description: "Plant your first tree",
    icon: "🌱",
    unlockedAt: Date.now() - 2 * 60 * 60 * 1000,
    progress: 5,
    maxProgress: 5,
  },
  {
    id: "2",
    title: "Eco Warrior",
    description: "Complete 10 verified activities",
    icon: "⚔️",
    progress: 3,
    maxProgress: 10,
  },
  {
    id: "3",
    title: "Carbon Neutral",
    description: "Offset 1 ton of CO2",
    icon: "🌍",
    unlockedAt: Date.now() - 24 * 60 * 60 * 1000,
    progress: 1000,
    maxProgress: 1000,
  },
  {
    id: "4",
    title: "Community Leader",
    description: "Organize 5 community events",
    icon: "👥",
    progress: 1,
    maxProgress: 5,
  },
];

export const mockUserProfile: UserProfile = {
  id: "user-1",
  name: "Nguyen Van A",
  avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200",
  greenScore: 1250,
  totalActivities: 24,
  co2Offset: 1.2,
  achievements: mockAchievements,
  activities: mockActivities,
};
