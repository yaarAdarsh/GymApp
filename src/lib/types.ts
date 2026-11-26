import type { MemberStatus } from "./utils";

export type ActionState = {
  ok?: boolean;
  error?: string;
  message?: string;
};

export type CheckInResult = {
  ok?: boolean;
  error?: string;
  already?: boolean;
  member?: {
    id: string;
    name: string;
    status: MemberStatus;
    endDate: string | null;
    daysLeft: number | null;
  };
  matches?: { id: string; name: string; phone: string }[];
};
