export type SavingsGoal = {
  id: number;
  name: string;
  goal_type: "target" | "free";
  target_amount: string;
  current_amount: string;
  deadline: string | null;
  status: "active" | "completed" | "archived";
};
