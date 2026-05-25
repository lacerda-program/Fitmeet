export interface User {
  id: string;
  name: string;
  email: string;
  cpf: string;
  avatar: string;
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

export interface Address {
  latitude: number;
  longitude: number;
}

export interface Creator {
  id: string;
  name: string;
  avatar: string;
}

export interface Activity {
  id: string;
  title: string;
  description: string;
  type: string;
  image: string;
  confirmationCode?: string;
  participantCount: number;
  address: Address;
  scheduledDate: string;
  createdAt: string;
  completedAt?: string;
  private_: boolean;
  creator: Creator;
  userSubscriptionStatus: "PENDING" | "APPROVED" | "CONFIRMED" | null;
}

export interface ActivityPage {
  page: number;
  pageSize: number;
  totalActivities: number;
  totalPages: number;
  previous: number | null;
  next: number | null;
  activities: Activity[];
}

export interface Participant {
  id: string;
  userId: string;
  name: string;
  avatar: string;
  subscriptionStatus: string;
  confirmedAt: string | null;
}

export interface Preference {
  typeId: string;
  typeName: string;
  typeDescription: string;
}

export interface AuthResponse {
  token: string;
  id: string;
  name: string;
  email: string;
  cpf: string;
  avatar: string;
  xp: number;
  level: number;
  achievements: Achievement[];
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  cpf: string;
  password: string;
}