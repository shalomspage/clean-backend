export interface CreatePrayerRequestInput {
  title: string;
  description: string;
  isAnonymous?: boolean;
  isUrgent?: boolean;
  isPublic?: boolean;
  ministryId?: string;
}

export interface UpdatePrayerRequestInput {
  title?: string;
  description?: string;
  status?: string;
  isUrgent?: boolean;
}

export interface CreatePrayerUpdateInput {
  content: string;
}

export interface PrayerRequestResponse {
  id: string;
  title: string;
  description: string;
  status: string;
  isAnonymous: boolean;
  isUrgent: boolean;
  isPublic: boolean;
  author: {
    id: string;
    firstName: string;
    lastName: string;
    avatar?: string;
  };
  ministry?: {
    id: string;
    name: string;
  };
  prayers: PrayerResponse[];
  updates: PrayerUpdateResponse[];
  prayerCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface PrayerResponse {
  id: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    avatar?: string;
  };
  createdAt: Date;
}

export interface PrayerUpdateResponse {
  id: string;
  content: string;
  author: {
    id: string;
    firstName: string;
    lastName: string;
    avatar?: string;
  };
  createdAt: Date;
}
