import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

// ── Types ─────────────────────────────────────────────────────────────────────
export interface PointEvent {
  id: string;
  points: number;
  reason: string;
  createdAt: number;
}

export interface UserStats {
  ridesHelped: number;
  ridesOffered: number;
  tripsCompleted: number;
  companionTrips: number;
}

export interface Level {
  name: string;
  emoji: string;
  minPoints: number;
  color: string;
}

export const LEVELS: Level[] = [
  { name: "Newcomer",        emoji: "🌱", minPoints: 0,   color: "#78a86a" },
  { name: "Helper",          emoji: "🤝", minPoints: 50,  color: "#2d7a4f" },
  { name: "Regular",         emoji: "⭐", minPoints: 150, color: "#e8672a" },
  { name: "Community Star",  emoji: "🌟", minPoints: 300, color: "#d4a017" },
  { name: "Champion",        emoji: "🏆", minPoints: 500, color: "#9b59b6" },
];

export function getLevel(points: number): Level {
  let level = LEVELS[0];
  for (const l of LEVELS) {
    if (points >= l.minPoints) level = l;
  }
  return level;
}

export function getNextLevel(points: number): Level | null {
  for (const l of LEVELS) {
    if (points < l.minPoints) return l;
  }
  return null;
}

interface UserContextValue {
  userName: string;
  setUserName: (name: string) => Promise<void>;
  isOnboarded: boolean;
  isLoading: boolean;
  // Points & stats
  points: number;
  pointEvents: PointEvent[];
  stats: UserStats;
  addPoints: (n: number, reason: string) => Promise<void>;
  updateStats: (update: Partial<UserStats>) => Promise<void>;
}

const DEFAULT_STATS: UserStats = {
  ridesHelped: 0,
  ridesOffered: 0,
  tripsCompleted: 0,
  companionTrips: 0,
};

const UserContext = createContext<UserContextValue>({
  userName: "",
  setUserName: async () => {},
  isOnboarded: false,
  isLoading: true,
  points: 0,
  pointEvents: [],
  stats: DEFAULT_STATS,
  addPoints: async () => {},
  updateStats: async () => {},
});

const USER_KEY   = "community_ride_user";
const POINTS_KEY = "community_ride_points_v1";
const EVENTS_KEY = "community_ride_point_events_v1";
const STATS_KEY  = "community_ride_stats_v1";

function generateId() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [userName, setUserNameState]   = useState("");
  const [isOnboarded, setIsOnboarded]  = useState(false);
  const [isLoading, setIsLoading]      = useState(true);
  const [points, setPoints]            = useState(0);
  const [pointEvents, setPointEvents]  = useState<PointEvent[]>([]);
  const [stats, setStats]              = useState<UserStats>(DEFAULT_STATS);

  useEffect(() => {
    async function load() {
      try {
        const stored = await AsyncStorage.getItem(USER_KEY);
        if (stored && stored.trim().length >= 2) {
          setUserNameState(stored);
          setIsOnboarded(true);
        }
        const storedPoints = await AsyncStorage.getItem(POINTS_KEY);
        if (storedPoints) setPoints(JSON.parse(storedPoints));

        const storedEvents = await AsyncStorage.getItem(EVENTS_KEY);
        if (storedEvents) setPointEvents(JSON.parse(storedEvents));

        const storedStats = await AsyncStorage.getItem(STATS_KEY);
        if (storedStats) setStats(JSON.parse(storedStats));
      } catch {}
      finally { setIsLoading(false); }
    }
    load();
  }, []);

  const setUserName = async (name: string) => {
    setUserNameState(name);
    setIsOnboarded(true);
    await AsyncStorage.setItem(USER_KEY, name);
    // Award welcome points
    const event: PointEvent = {
      id: generateId(),
      points: 5,
      reason: "Joined the community",
      createdAt: Date.now(),
    };
    const newEvents = [event];
    const newPoints = 5;
    setPoints(newPoints);
    setPointEvents(newEvents);
    try {
      await AsyncStorage.setItem(POINTS_KEY, JSON.stringify(newPoints));
      await AsyncStorage.setItem(EVENTS_KEY, JSON.stringify(newEvents));
    } catch {}
  };

  const addPoints = useCallback(async (n: number, reason: string) => {
    const event: PointEvent = { id: generateId(), points: n, reason, createdAt: Date.now() };
    setPoints((p) => {
      const next = p + n;
      AsyncStorage.setItem(POINTS_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
    setPointEvents((prev) => {
      const next = [event, ...prev].slice(0, 50); // keep last 50
      AsyncStorage.setItem(EVENTS_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const updateStats = useCallback(async (update: Partial<UserStats>) => {
    setStats((prev) => {
      const next = { ...prev, ...update, ...Object.fromEntries(
        Object.entries(update).map(([k, v]) => [k, (prev[k as keyof UserStats] || 0) + (v as number)])
      )};
      AsyncStorage.setItem(STATS_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  return (
    <UserContext.Provider
      value={{ userName, setUserName, isOnboarded, isLoading, points, pointEvents, stats, addPoints, updateStats }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  return useContext(UserContext);
}
