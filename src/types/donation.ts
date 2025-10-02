export interface CreateDonationInput {
  donorName: string;
  email?: string;
  amount: number;
  currency?: string;
  paymentMethod: string;
  message?: string;
  isAnonymous?: boolean;
  isRecurring?: boolean;
  frequency?: string;
  category?: string;
  campaignId?: string;
}

export interface CreateRecurringDonationInput {
  donorName: string;
  email: string;
  amount: number;
  currency?: string;
  paymentMethod: string;
  frequency: string;
}

export interface CreateCampaignInput {
  title: string;
  description?: string;
  goalAmount?: number;
  startDate: Date;
  endDate?: Date;
  image?: string;
}

export interface DonationResponse {
  id: string;
  donorName: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  paymentStatus: string;
  isAnonymous: boolean;
  category: string;
  message?: string;
  donor?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  campaign?: {
    id: string;
    title: string;
  };
  createdAt: Date;
}

export interface DonationSummary {
  totalAmount: number;
  totalDonations: number;
  monthlyAmount: number;
  recurringAmount: number;
  currency: string;
}

export interface CampaignResponse {
  id: string;
  title: string;
  description?: string;
  goalAmount?: number;
  currentAmount: number;
  progress: number;
  status: string;
  startDate: Date;
  endDate?: Date;
  donationCount: number;
}
