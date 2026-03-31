import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

interface UserContextValue {
  userName: string;
  setUserName: (name: string) => void;
  isOnboarded: boolean;
}

const UserContext = createContext<UserContextValue | null>(null);

const USER_KEY = "community_ride_user";

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [userName, setUserNameState] = useState("");
  const [isOnboarded, setIsOnboarded] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const stored = await AsyncStorage.getItem(USER_KEY);
        if (stored) {
          setUserNameState(stored);
          setIsOnboarded(true);
        }
      } finally {
        setLoaded(true);
      }
    }
    load();
  }, []);

  const setUserName = async (name: string) => {
    setUserNameState(name);
    setIsOnboarded(true);
    await AsyncStorage.setItem(USER_KEY, name);
  };

  if (!loaded) return null;

  return (
    <UserContext.Provider value={{ userName, setUserName, isOnboarded }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used within UserProvider");
  return ctx;
}
