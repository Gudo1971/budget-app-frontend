export type SavingsMovement = {
  id: string;
  savings_goal_id: number;
  savings_goal_name: string;
  amount: string;
  movement_type: "DEPOSIT" | "WITHDRAWAL" | "OPENING_BALANCE";
  source_type: string;
  source_reference: string | null;
  comment: string | null;
  comment_updated_at: string | null;
  created_at: string;
  balance_after: string;
};
export type SavingsTransfer = {
  id: string;
  type: "INTERNAL_TRANSFER";
  from_goal_id: number;
  from_goal_name: string;
  to_goal_id: number;
  to_goal_name: string;
  amount: number;
  from_balance_after: string;
  to_balance_after: string;
  comment: string | null;
  comment_updated_at: string | null;
  created_at: string;
};
export type SavingsTransaction = SavingsMovement | SavingsTransfer;
