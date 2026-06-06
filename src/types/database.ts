export type UserRole = "user" | "admin";

export type PoolStatus =
  | "draft"
  | "open"
  | "full"
  | "live"
  | "completed"
  | "cancelled";

export type Profile = {
  id: string;
  email: string;
  ff_uid: string;
  ff_name: string;
  wallet_balance: number;
  role: UserRole;
  age_confirmed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type Pool = {
  id: string;
  title: string;
  scheduled_at: string;
  entry_fee: number;
  per_kill_reward: number;
  max_players: number;
  status: PoolStatus;
  room_id: string | null;
  room_password: string | null;
  room_visible_at: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type PoolRegistration = {
  id: string;
  pool_id: string;
  user_id: string;
  ff_uid: string;
  ff_name: string;
  entry_fee_paid: number;
  status: string;
  created_at: string;
};

export type MatchResult = {
  id: string;
  pool_id: string;
  user_id: string;
  kills: number;
  reward_amount: number;
  created_at: string;
};

export type WalletTransaction = {
  id: string;
  user_id: string;
  amount: number;
  type: string;
  status: string;
  reference_id: string | null;
  description: string | null;
  pool_id: string | null;
  created_at: string;
};

export type WithdrawalRequest = {
  id: string;
  user_id: string;
  amount: number;
  upi_id: string;
  status: "pending" | "approved" | "rejected";
  admin_note: string | null;
  created_at: string;
};
