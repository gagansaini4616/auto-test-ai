import { createContext } from "react";
import { User } from "@/db"; // Adjust path to where your schema types are exported

interface UserDetailContextType {
  userDetail: User | null;
  setUserDetail: React.Dispatch<React.SetStateAction<User | null>>;
}

export const UserDetailContext = createContext<UserDetailContextType>({
  userDetail: null,
  setUserDetail: () => {},
});