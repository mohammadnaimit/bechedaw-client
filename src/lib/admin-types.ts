export interface AdminAnalytics {
  kpis: {
    totalOrders: number;
    revenue: number;
    paidOrders: number;
    avgOrderValue: number;
    statusBreakdown: Record<string, number>;
    totalUsers: number;
    totalSellers: number;
    pendingSellerApplications: number;
    totalListings: number;
    pendingListings: number;
    totalReviews: number;
    averageRating: number;
  };
  revenueByMonth: { month: string; revenue: number; orders: number }[];
  topCategories: { categoryId: string; name: string; listings: number; totalValue: number; views: number }[];
  topSellers: { sellerId: string; name: string; businessName: string; revenue: number; sales: number }[];
  recentOrders: Array<{
    _id: string;
    amount: number;
    status: string;
    paymentStatus: string;
    listingTitle: string;
    createdAt: string;
    buyerId?: { name: string } | string;
    sellerId?: { name: string } | string;
  }>;
}

export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  role: string;
  sellerStatus?: string;
  businessName?: string;
  isBanned: boolean;
  createdAt: string;
}

export interface AdminApplication {
  _id: string;
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
  status: "pending" | "approved" | "rejected";
  rejectionReason: string;
  createdAt: string;
  reviewedAt?: string | null;
  userId: { _id: string; name: string; email: string; phone?: string; address?: string } | string;
}

export interface AdminCategory {
  _id: string;
  name: string;
  description: string;
  image: string;
  isActive: boolean;
  listingCount?: number;
}
