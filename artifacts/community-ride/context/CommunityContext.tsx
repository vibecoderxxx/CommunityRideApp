import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export interface Community {
  id: string;
  name: string;
  description: string;
  distanceMi: number;
  memberCount: number;
  neighborhood: string;
  color: string;
  emoji: string;
}

export interface CommunityRide {
  id: string;
  communityId: string;
  type: "request" | "offer";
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

export interface CommunityMessage {
  id: string;
  communityId: string;
  authorName: string;
  text: string;
  timestamp: number;
}

interface CommunityContextValue {
  communities: Community[];
  joinedIds: string[];
  join: (id: string) => Promise<void>;
  leave: (id: string) => Promise<void>;
  communityRides: Record<string, CommunityRide[]>;
  communityMessages: Record<string, CommunityMessage[]>;
  addRide: (communityId: string, ride: Omit<CommunityRide, "id" | "communityId" | "createdAt">) => Promise<void>;
  acceptRide: (communityId: string, rideId: string, userName: string) => Promise<void>;
  sendMessage: (communityId: string, text: string, authorName: string) => Promise<void>;
}

const JOINED_KEY = "comm_joined_v1";
const RIDES_KEY = "comm_rides_v1";
const MSGS_KEY = "comm_msgs_v1";

function makeId() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

export const COMMUNITIES: Community[] = [
  {
    id: "c1",
    name: "Riverside Heights",
    description: "A quiet riverside neighbourhood helping each other get around.",
    distanceMi: 0.2,
    memberCount: 48,
    neighborhood: "Riverside Heights",
    color: "#2d7a4f",
    emoji: "🌿",
  },
  {
    id: "c2",
    name: "Oak Park Circle",
    description: "Families and seniors sharing rides across Oak Park.",
    distanceMi: 0.5,
    memberCount: 63,
    neighborhood: "Oak Park",
    color: "#1a7aa1",
    emoji: "🌳",
  },
  {
    id: "c3",
    name: "Maple District",
    description: "Neighbours supporting each other with daily errands and trips.",
    distanceMi: 0.8,
    memberCount: 31,
    neighborhood: "Maple District",
    color: "#8e6020",
    emoji: "🍁",
  },
  {
    id: "c4",
    name: "Downtown Eastside",
    description: "Connecting downtown residents with affordable community rides.",
    distanceMi: 1.1,
    memberCount: 94,
    neighborhood: "Downtown East",
    color: "#6c63ff",
    emoji: "🏙️",
  },
  {
    id: "c5",
    name: "Sunset Commons",
    description: "A friendly group helping neighbours reach clinics and markets.",
    distanceMi: 1.4,
    memberCount: 27,
    neighborhood: "Sunset Commons",
    color: "#e8672a",
    emoji: "🌅",
  },
  {
    id: "c6",
    name: "Hillcrest Village",
    description: "Hillcrest residents carpooling and keeping community close.",
    distanceMi: 1.9,
    memberCount: 55,
    neighborhood: "Hillcrest",
    color: "#2d6a7a",
    emoji: "⛰️",
  },
];

const SEED_RIDES: Record<string, CommunityRide[]> = {
  c1: [
    { id: "r1-1", communityId: "c1", type: "offer", authorName: "Martha", from: "Oak Street", to: "Central Market", date: "Today", time: "10:00 AM", note: "Happy to help with groceries", seats: 2, createdAt: Date.now() - 3600000 },
    { id: "r1-2", communityId: "c1", type: "request", authorName: "Bob", from: "Pine Road", to: "Riverside Clinic", date: "Tomorrow", time: "9:00 AM", note: "Doctor appointment", createdAt: Date.now() - 7200000 },
    { id: "r1-3", communityId: "c1", type: "offer", authorName: "Helen", from: "Maple Ave", to: "Town Library", date: "Today", time: "2:00 PM", seats: 3, createdAt: Date.now() - 1800000 },
  ],
  c2: [
    { id: "r2-1", communityId: "c2", type: "request", authorName: "George", from: "Elm Drive", to: "Pharmacy", date: "Today", time: "4:30 PM", note: "Picking up medication", createdAt: Date.now() - 900000 },
    { id: "r2-2", communityId: "c2", type: "offer", authorName: "Sandra", from: "Oak Park Ave", to: "Supermarket", date: "Tomorrow", time: "11:00 AM", seats: 2, createdAt: Date.now() - 5400000 },
  ],
  c3: [
    { id: "r3-1", communityId: "c3", type: "offer", authorName: "James", from: "Maple St", to: "Community Centre", date: "Today", time: "3:00 PM", seats: 4, createdAt: Date.now() - 2700000 },
    { id: "r3-2", communityId: "c3", type: "request", authorName: "Linda", from: "Birch Lane", to: "Hospital", date: "Friday", time: "8:00 AM", note: "Outpatient appointment", createdAt: Date.now() - 10800000 },
  ],
  c4: [
    { id: "r4-1", communityId: "c4", type: "offer", authorName: "Tom", from: "Main Street", to: "Airport", date: "Tomorrow", time: "6:00 AM", seats: 3, note: "Early flight pickup", createdAt: Date.now() - 3200000 },
  ],
  c5: [
    { id: "r5-1", communityId: "c5", type: "request", authorName: "Anne", from: "Sunset Blvd", to: "Riverside Clinic", date: "Today", time: "1:00 PM", note: "Monthly checkup", createdAt: Date.now() - 4500000 },
    { id: "r5-2", communityId: "c5", type: "offer", authorName: "Mike", from: "Commons Park", to: "City Market", date: "Saturday", time: "9:30 AM", seats: 2, createdAt: Date.now() - 6000000 },
  ],
  c6: [
    { id: "r6-1", communityId: "c6", type: "offer", authorName: "Carol", from: "Hillcrest Rd", to: "Library", date: "Today", time: "5:00 PM", seats: 2, createdAt: Date.now() - 1200000 },
  ],
};

const SEED_MSGS: Record<string, CommunityMessage[]> = {
  c1: [
    { id: "m1-1", communityId: "c1", authorName: "Margaret", text: "Good morning everyone! Happy to help with rides this week 😊", timestamp: Date.now() - 1000 * 60 * 60 * 3 },
    { id: "m1-2", communityId: "c1", authorName: "David", text: "Thanks Margaret! Anyone heading toward the market on Thursday?", timestamp: Date.now() - 1000 * 60 * 60 * 2 },
    { id: "m1-3", communityId: "c1", authorName: "Rose", text: "I can take 2 passengers Thursday morning, leaving at 9am 🚗", timestamp: Date.now() - 1000 * 60 * 45 },
  ],
  c2: [
    { id: "m2-1", communityId: "c2", authorName: "Sandra", text: "Hi Oak Park! Looking forward to helping out this month 🌳", timestamp: Date.now() - 1000 * 60 * 90 },
    { id: "m2-2", communityId: "c2", authorName: "George", text: "Does anyone pass by Oak Park Pharmacy on weekday mornings?", timestamp: Date.now() - 1000 * 60 * 40 },
  ],
  c3: [
    { id: "m3-1", communityId: "c3", authorName: "James", text: "Maple District crew — morning! I'm free Tuesday for any errands.", timestamp: Date.now() - 1000 * 60 * 120 },
    { id: "m3-2", communityId: "c3", authorName: "Linda", text: "James thank you so much! I may need a hand Friday morning 🙏", timestamp: Date.now() - 1000 * 60 * 55 },
  ],
  c4: [
    { id: "m4-1", communityId: "c4", authorName: "Tom", text: "Welcome to Downtown Eastside! Great to have a local group 🏙️", timestamp: Date.now() - 1000 * 60 * 200 },
  ],
  c5: [
    { id: "m5-1", communityId: "c5", authorName: "Anne", text: "Hello Sunset Commons! Anyone available Tuesday afternoon?", timestamp: Date.now() - 1000 * 60 * 70 },
    { id: "m5-2", communityId: "c5", authorName: "Mike", text: "I'm free Tuesday after 12pm Anne, what do you need? 😊", timestamp: Date.now() - 1000 * 60 * 30 },
  ],
  c6: [
    { id: "m6-1", communityId: "c6", authorName: "Carol", text: "Hi Hillcrest! So glad this group exists. Let's keep the community strong ⛰️", timestamp: Date.now() - 1000 * 60 * 180 },
  ],
};

const CommunityContext = createContext<CommunityContextValue>({
  communities: COMMUNITIES,
  joinedIds: [],
  join: async () => {},
  leave: async () => {},
  communityRides: SEED_RIDES,
  communityMessages: SEED_MSGS,
  addRide: async () => {},
  acceptRide: async () => {},
  sendMessage: async () => {},
});

export function CommunityProvider({ children }: { children: React.ReactNode }) {
  const [joinedIds, setJoinedIds] = useState<string[]>([]);
  const [communityRides, setCommunityRides] = useState<Record<string, CommunityRide[]>>(SEED_RIDES);
  const [communityMessages, setCommunityMessages] = useState<Record<string, CommunityMessage[]>>(SEED_MSGS);

  useEffect(() => {
    (async () => {
      try {
        const [j, r, m] = await Promise.all([
          AsyncStorage.getItem(JOINED_KEY),
          AsyncStorage.getItem(RIDES_KEY),
          AsyncStorage.getItem(MSGS_KEY),
        ]);
        if (j) setJoinedIds(JSON.parse(j));
        if (r) setCommunityRides(JSON.parse(r));
        if (m) setCommunityMessages(JSON.parse(m));
      } catch {}
    })();
  }, []);

  const join = useCallback(async (id: string) => {
    setJoinedIds((prev) => {
      const next = prev.includes(id) ? prev : [...prev, id];
      AsyncStorage.setItem(JOINED_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const leave = useCallback(async (id: string) => {
    setJoinedIds((prev) => {
      const next = prev.filter((x) => x !== id);
      AsyncStorage.setItem(JOINED_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const addRide = useCallback(async (communityId: string, ride: Omit<CommunityRide, "id" | "communityId" | "createdAt">) => {
    const newRide: CommunityRide = { ...ride, id: makeId(), communityId, createdAt: Date.now() };
    setCommunityRides((prev) => {
      const next = { ...prev, [communityId]: [newRide, ...(prev[communityId] ?? [])] };
      AsyncStorage.setItem(RIDES_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const acceptRide = useCallback(async (communityId: string, rideId: string, userName: string) => {
    setCommunityRides((prev) => {
      const rides = (prev[communityId] ?? []).map((r) =>
        r.id === rideId ? { ...r, acceptedBy: userName } : r
      );
      const next = { ...prev, [communityId]: rides };
      AsyncStorage.setItem(RIDES_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const sendMessage = useCallback(async (communityId: string, text: string, authorName: string) => {
    const msg: CommunityMessage = { id: makeId(), communityId, authorName, text, timestamp: Date.now() };
    setCommunityMessages((prev) => {
      const next = { ...prev, [communityId]: [...(prev[communityId] ?? []), msg] };
      AsyncStorage.setItem(MSGS_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  return (
    <CommunityContext.Provider value={{ communities: COMMUNITIES, joinedIds, join, leave, communityRides, communityMessages, addRide, acceptRide, sendMessage }}>
      {children}
    </CommunityContext.Provider>
  );
}

export function useCommunity() {
  return useContext(CommunityContext);
}
