import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type RideType = "request" | "offer";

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
  acceptedBy?: string;
  createdAt: number;
}

interface Notification {
  id: string;
  message: string;
  read: boolean;
  createdAt: number;
}

interface RideContextValue {
  rides: Ride[];
  notifications: Notification[];
  addRide: (ride: Omit<Ride, "id" | "createdAt">) => void;
  acceptRide: (rideId: string, userName: string) => void;
  markAllRead: () => void;
  unreadCount: number;
}

const RideContext = createContext<RideContextValue | null>(null);

const STORAGE_KEY = "community_ride_data";
const NOTIF_KEY = "community_ride_notifications";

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

export function RideProvider({ children }: { children: React.ReactNode }) {
  const [rides, setRides] = useState<Ride[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loaded, setLoaded] = useState(false);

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
          const seedNotifs: Notification[] = [
            {
              id: "notif-1",
              message: "Martha offered a ride to Central Market at 10:00 AM",
              read: false,
              createdAt: Date.now() - 3600000,
            },
            {
              id: "notif-2",
              message: "Bob needs a ride to Riverside Clinic tomorrow",
              read: false,
              createdAt: Date.now() - 7200000,
            },
          ];
          setNotifications(seedNotifs);
          await AsyncStorage.setItem(NOTIF_KEY, JSON.stringify(seedNotifs));
        }
      } catch (e) {
        setRides(SEED_RIDES);
      } finally {
        setLoaded(true);
      }
    }
    load();
  }, []);

  const saveRides = useCallback(async (updated: Ride[]) => {
    setRides(updated);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }, []);

  const saveNotifications = useCallback(async (updated: Notification[]) => {
    setNotifications(updated);
    await AsyncStorage.setItem(NOTIF_KEY, JSON.stringify(updated));
  }, []);

  const addRide = useCallback(
    (ride: Omit<Ride, "id" | "createdAt">) => {
      const newRide: Ride = {
        ...ride,
        id: generateId(),
        createdAt: Date.now(),
      };
      const updated = [newRide, ...rides];
      saveRides(updated);

      const notifMsg =
        ride.type === "request"
          ? `${ride.authorName} needs a ride from ${ride.from} to ${ride.to}`
          : `${ride.authorName} offered a ride from ${ride.from} to ${ride.to}`;
      const notif: Notification = {
        id: generateId(),
        message: notifMsg,
        read: false,
        createdAt: Date.now(),
      };
      saveNotifications([notif, ...notifications]);
    },
    [rides, notifications, saveRides, saveNotifications]
  );

  const acceptRide = useCallback(
    (rideId: string, userName: string) => {
      const updated = rides.map((r) =>
        r.id === rideId ? { ...r, acceptedBy: userName } : r
      );
      saveRides(updated);

      const ride = rides.find((r) => r.id === rideId);
      if (ride) {
        const notif: Notification = {
          id: generateId(),
          message: `${userName} accepted ${ride.authorName}'s ride to ${ride.to}`,
          read: false,
          createdAt: Date.now(),
        };
        saveNotifications([notif, ...notifications]);
      }
    },
    [rides, notifications, saveRides, saveNotifications]
  );

  const markAllRead = useCallback(() => {
    const updated = notifications.map((n) => ({ ...n, read: true }));
    saveNotifications(updated);
  }, [notifications, saveNotifications]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  if (!loaded) return null;

  return (
    <RideContext.Provider
      value={{ rides, notifications, addRide, acceptRide, markAllRead, unreadCount }}
    >
      {children}
    </RideContext.Provider>
  );
}

export function useRides() {
  const ctx = useContext(RideContext);
  if (!ctx) throw new Error("useRides must be used within RideProvider");
  return ctx;
}
