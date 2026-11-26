import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface User {
    gymId: string;
    gymName: string;
    role: string;
  }
  interface Session {
    user: {
      id: string;
      gymId: string;
      gymName: string;
      role: string;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    gymId: string;
    gymName: string;
    role: string;
  }
}
