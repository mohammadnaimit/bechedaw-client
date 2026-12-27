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
  /** Listing status distribution (aggregation $facet). */
  listingStats: {
    total: number;
    active: number;
    pending: number;
    sold: number;
    rejected: number;
  };
  /** Monthly new listings + how many are still pending (last 6 months). */
  listingTrend: { month: string; listings: number; pending: number }[];
  /** Seller application outcomes: totals + monthly trend. */
  applicationStats: {
    pending: number;
    approved: number;
    rejected: number;
    byMonth: { month: string; applications: number; approved: number; rejected: number }[];
  };
}

export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  image?: string;
  phone?: string;
  address?: string;
  role: string;
  sellerStatus?: string;
  businessName?: string;
  businessDescription?: string;
  isBanned: boolean;
  createdAt: string;
}

/** GET /api/users/:id — admin view of one account with its activity. */
export interface AdminUserDetails {
  success: boolean;
  user: AdminUser & { wishlist?: string[] };
  orders: Array<{
    _id: string;
    listingTitle: string;
    amount: number;
    status: string;
    paymentStatus: string;
    createdAt: string;
    sellerId?: { name: string; businessName?: string } | string;
  }>;
  listings: Array<{
    _id: string;
    title: string;
    price: number;
    status: string;
    views: number;
    images?: string[];
    createdAt: string;
    categoryId?: { name: string } | string;
  }>;
  sales: {
    totalSales: number;
    revenue: number;
    paidSales: number;
    pendingShipments: number;
    delivered: number;
    totalReviews: number;
    averageRating: number;
    recentOrders: Array<{
      _id: string;
      listingTitle: string;
      amount: number;
      status: string;
      paymentStatus: string;
      createdAt: string;
      buyerId?: { name: string; email?: string } | string;
    }>;
  };
}

/** One payment record returned by GET /api/payments (admin). */
export interface AdminPayment {
  _id: string;
  transactionId: string;
  amount: number;
  method: string;
  status: "pending" | "paid" | "failed" | "refunded";
  createdAt: string;
  orderId?:
    | {
        _id: string;
        listingTitle?: string;
        amount?: number;
        status?: string;
        paymentStatus?: string;
      }
    | string;
}

/** One review returned by GET /api/reviews (admin moderation). */
export interface AdminReview {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  reviewerId?: { name: string; email?: string } | string;
  sellerId?: { name: string; businessName?: string } | string;
  listingId?: { title: string } | string;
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
