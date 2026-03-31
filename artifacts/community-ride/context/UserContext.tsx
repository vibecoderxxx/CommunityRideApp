import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

interface UserContextValue {
  userName: string;
  setUserName: (name: string) => Promise<void>;
  isOnboarded: boolean;
  isLoading: boolean;
}

const UserContext = createContext<UserContextValue>({
  userName: "",
  setUserName: async () => {},
  isOnboarded: false,
  isLoading: true,
});

const USER_KEY = "community_ride_user";

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [userName, setUserNameState] = useState("");
  const [isOnboarded, setIsOnboarded] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const stored = await AsyncStorage.getItem(USER_KEY);
        if (stored && stored.trim().length >= 2) {
          setUserNameState(stored);
          setIsOnboarded(true);
        }
      } catch (e) {
        // ignore
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  const setUserName = async (name: string) => {
    setUserNameState(name);
    setIsOnboarded(true);
    await AsyncStorage.setItem(USER_KEY, name);
  };

  return (
    <UserContext.Provider value={{ userName, setUserName, isOnboarded, isLoading }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  return useContext(UserContext);
}
