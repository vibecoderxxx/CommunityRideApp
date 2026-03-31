import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type RideType = "request" | "offer";

export type CompanionMode = "bike" | "car" | "bus" | "walk";

export interface Ride {
  id: string;
  type: RideType;
  authorName: string;
  from: string;
  to: string;
  date: string;
  time: string;
  note?: string;
  seats?: number;
  wantsCompanion?: boolean;
  companionMode?: CompanionMode;
  acceptedBy?: string;
  createdAt: number;
}

export interface Notification {
  id: string;
  message: string;
  read: boolean;
  createdAt: number;
}

interface RideContextValue {
  rides: Ride[];
  notifications: Notification[];
  completedTripIds: string[];
  addRide: (ride: Omit<Ride, "id" | "createdAt">) => Promise<void>;
  acceptRide: (rideId: string, userName: string) => Promise<void>;
  markTripComplete: (rideId: string) => Promise<void>;
  markAllRead: () => void;
  unreadCount: number;
  isLoading: boolean;
}

const RideContext = createContext<RideContextValue>({
  rides: [],
  notifications: [],
  completedTripIds: [],
  addRide: async () => {},
  acceptRide: async () => {},
  markTripComplete: async () => {},
  markAllRead: () => {},
  unreadCount: 0,
  isLoading: true,
});

const STORAGE_KEY   = "community_ride_data_v2";
const NOTIF_KEY     = "community_ride_notifications_v2";
const COMPLETE_KEY  = "community_ride_completed_v1";

function generateId() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

const SEED_RIDES: Ride[] = [
  {
    id: "seed-1",
    type: "offer",
    authorName: "Martha",
    from: "Oak Street",
    to: "Central Market",
    date: "Today",
    time: "10:00 AM",
    note: "Happy to help with groceries",
    seats: 2,
    createdAt: Date.now() - 3600000,
  },
  {
    id: "seed-2",
    type: "request",
    authorName: "Bob",
    from: "Pine Road",
    to: "Riverside Clinic",
    date: "Tomorrow",
    time: "9:00 AM",
    note: "Doctor appointment",
    createdAt: Date.now() - 7200000,
  },
  {
    id: "seed-3",
    type: "offer",
    authorName: "Helen",
    from: "Maple Ave",
    to: "Town Library",
    date: "Today",
    time: "2:00 PM",
    seats: 3,
    createdAt: Date.now() - 1800000,
  },
  {
    id: "seed-4",
    type: "request",
    authorName: "George",
    from: "Elm Drive",
    to: "Pharmacy",
    date: "Today",
    time: "4:30 PM",
    note: "Picking up medication",
    createdAt: Date.now() - 900000,
  },
];

const SEED_NOTIFS: Notification[] = [
  {
    id: "notif-seed-1",
    message: "Martha is offering a ride to Central Market at 10:00 AM today",
    read: false,
    createdAt: Date.now() - 3600000,
  },
  {
    id: "notif-seed-2",
    message: "Bob needs a ride to Riverside Clinic tomorrow at 9:00 AM",
    read: false,
    createdAt: Date.now() - 7200000,
  },
];

export function RideProvider({ children }: { children: React.ReactNode }) {
  const [rides, setRides]                     = useState<Ride[]>([]);
  const [notifications, setNotifications]     = useState<Notification[]>([]);
  const [completedTripIds, setCompletedTripIds] = useState<string[]>([]);
  const [isLoading, setIsLoading]             = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) {
          setRides(JSON.parse(stored));
        } else {
          setRides(SEED_RIDES);
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_RIDES));
        }
        const storedNotifs = await AsyncStorage.getItem(NOTIF_KEY);
        if (storedNotifs) {
          setNotifications(JSON.parse(storedNotifs));
        } else {
          setNotifications(SEED_NOTIFS);
          await AsyncStorage.setItem(NOTIF_KEY, JSON.stringify(SEED_NOTIFS));
        }
        const storedCompleted = await AsyncStorage.getItem(COMPLETE_KEY);
        if (storedCompleted) {
          setCompletedTripIds(JSON.parse(storedCompleted));
        }
      } catch (e) {
        setRides(SEED_RIDES);
        setNotifications(SEED_NOTIFS);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  const persistRides = useCallback(async (updated: Ride[]) => {
    setRides(updated);
    try { await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated)); } catch {}
  }, []);

  const persistNotifications = useCallback(async (updated: Notification[]) => {
    setNotifications(updated);
    try { await AsyncStorage.setItem(NOTIF_KEY, JSON.stringify(updated)); } catch {}
  }, []);

  const persistCompleted = useCallback(async (updated: string[]) => {
    setCompletedTripIds(updated);
    try { await AsyncStorage.setItem(COMPLETE_KEY, JSON.stringify(updated)); } catch {}
  }, []);

  const addRide = useCallback(
    async (ride: Omit<Ride, "id" | "createdAt">) => {
      const newRide: Ride = { ...ride, id: generateId(), createdAt: Date.now() };
      const updatedRides = [newRide, ...rides];
      await persistRides(updatedRides);

      const companionLabel = ride.companionMode
        ? { bike: "by bike", car: "by car", bus: "by bus", walk: "on foot" }[ride.companionMode]
        : "";
      const notifMsg =
        ride.type === "request"
          ? ride.wantsCompanion
            ? `${ride.authorName} is looking for a travel companion ${companionLabel} from ${ride.from} to ${ride.to} on ${ride.date} at ${ride.time}`
            : `${ride.authorName} needs a ride from ${ride.from} to ${ride.to} on ${ride.date} at ${ride.time}`
          : `${ride.authorName} is offering a ride from ${ride.from} to ${ride.to} on ${ride.date} at ${ride.time}`;

      const newNotif: Notification = {
        id: generateId(),
        message: notifMsg,
        read: false,
        createdAt: Date.now(),
      };
      await persistNotifications([newNotif, ...notifications]);
    },
    [rides, notifications, persistRides, persistNotifications]
  );

  const acceptRide = useCallback(
    async (rideId: string, userName: string) => {
      const updatedRides = rides.map((r) =>
        r.id === rideId ? { ...r, acceptedBy: userName } : r
      );
      await persistRides(updatedRides);

      const ride = rides.find((r) => r.id === rideId);
      if (ride) {
        const newNotif: Notification = {
          id: generateId(),
          message:
            ride.type === "request"
              ? `You offered to help ${ride.authorName} get to ${ride.to}`
              : `You joined ${ride.authorName}'s ride to ${ride.to}`,
          read: false,
          createdAt: Date.now(),
        };
        await persistNotifications([newNotif, ...notifications]);
      }
    },
    [rides, notifications, persistRides, persistNotifications]
  );

  const markTripComplete = useCallback(
    async (rideId: string) => {
      if (completedTripIds.includes(rideId)) return;
      const updated = [...completedTripIds, rideId];
      await persistCompleted(updated);

      const ride = rides.find((r) => r.id === rideId);
      if (ride) {
        const newNotif: Notification = {
          id: generateId(),
          message: `Trip to ${ride.to} completed — great work!`,
          read: false,
          createdAt: Date.now(),
        };
        await persistNotifications([newNotif, ...notifications]);
      }
    },
    [completedTripIds, rides, notifications, persistCompleted, persistNotifications]
  );

  const markAllRead = useCallback(() => {
    const updated = notifications.map((n) => ({ ...n, read: true }));
    persistNotifications(updated);
  }, [notifications, persistNotifications]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <RideContext.Provider
      value={{
        rides,
        notifications,
        completedTripIds,
        addRide,
        acceptRide,
        markTripComplete,
        markAllRead,
        unreadCount,
        isLoading,
      }}
    >
      {children}
    </RideContext.Provider>
  );
}

export function useRides() {
  return useContext(RideContext);
}
