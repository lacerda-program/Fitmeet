export interface User {
  id: string;
  name: string;
  email: string;
  cpf: string;
  avatar: string | null;
  xp: number;
  level: number;
  achievements: Achievement[];
}

export interface Achievement {
  name: string;
  criterion: string;
}

export interface ActivityType {
  id: string;
  name: string;
  description: string;
  image: string;
}

export interface Activity {
  id: string;
  title: string;
  description: string;
  type: string;
  image: string;
  confirmationCode?: string;
  participantCount: number;
  address: { latitude: number; longitude: number };
  scheduledDate: string;
  createdAt: string;
  completedAt: string | null;
  private_: boolean;
  creator: { id: string; name: string; avatar: string | null };
  userSubscriptionStatus: "PENDING" | "APPROVED" | "CONFIRMED" | "REJECTED" | null;
}

export interface Participant {
  id: string;
  userId: string;
  name: string;
  avatar: string | null;
  subscriptionStatus: "PENDING" | "APPROVED" | "CONFIRMED" | "REJECTED";
  confirmedAt: string | null;
}

export interface PaginatedActivities {
  page: number;
  pageSize: number;
  totalActivities: number;
  totalPages: number;
  previous: string | null;
  next: string | null;
  activities: Activity[];
}