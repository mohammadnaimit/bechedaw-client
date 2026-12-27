export type Role = "admin" | "user" | "seller";
export type SellerStatus = "pending" | "approved" | "rejected";

/** Authenticated user shape returned by GET /api/users/me */
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  image: string;
  phone: string;
  address: string;
  role: Role;
  sellerStatus?: SellerStatus;
  businessName: string;
  businessDescription: string;
  isBanned: boolean;
  /** IDs of listings the user saved for later. */
  wishlist?: string[];
}

export interface SignUpInput {
  name: string;
  email: string;
  password: string;
  image: string;
  role: "user" | "seller";
  phone?: string;
  address?: string;
}
