import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export interface ChatMessage {
  id: string;
  authorName: string;
  text: string;
  timestamp: number;
}

interface RideChats {
  [rideId: string]: ChatMessage[];
}

interface ChatContextValue {
  communityMessages: ChatMessage[];
  rideChats: RideChats;
  sendCommunityMessage: (text: string, authorName: string) => Promise<void>;
  sendRideMessage: (
    rideId: string,
    text: string,
    authorName: string
  ) => Promise<void>;
  isLoading: boolean;
}

const COMMUNITY_KEY = "community_ride_chat_community_v1";
const RIDES_KEY = "community_ride_chat_rides_v1";

const ChatContext = createContext<ChatContextValue>({
  communityMessages: [],
  rideChats: {},
  sendCommunityMessage: async () => {},
  sendRideMessage: async () => {},
  isLoading: true,
});

function makeId() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

const SEED_MESSAGES: ChatMessage[] = [
  {
    id: "seed1",
    authorName: "Margaret",
    text: "Good morning everyone! Happy to help with any rides this week 😊",
    timestamp: Date.now() - 1000 * 60 * 60 * 3,
  },
  {
    id: "seed2",
    authorName: "David",
    text: "Thanks Margaret! Anyone heading toward the market on Thursday?",
    timestamp: Date.now() - 1000 * 60 * 60 * 2,
  },
  {
    id: "seed3",
    authorName: "Rose",
    text: "I can take 2 passengers on Thursday morning, leaving at 9am 🚗",
    timestamp: Date.now() - 1000 * 60 * 45,
  },
];

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [communityMessages, setCommunityMessages] = useState<ChatMessage[]>([]);
  const [rideChats, setRideChats] = useState<RideChats>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [rawComm, rawRides] = await Promise.all([
          AsyncStorage.getItem(COMMUNITY_KEY),
          AsyncStorage.getItem(RIDES_KEY),
        ]);
        const comm: ChatMessage[] = rawComm
          ? JSON.parse(rawComm)
          : SEED_MESSAGES;
        const rides: RideChats = rawRides ? JSON.parse(rawRides) : {};
        setCommunityMessages(comm);
        setRideChats(rides);
        if (!rawComm) {
          await AsyncStorage.setItem(COMMUNITY_KEY, JSON.stringify(SEED_MESSAGES));
        }
      } catch (_) {}
      setIsLoading(false);
    })();
  }, []);

  const sendCommunityMessage = useCallback(
    async (text: string, authorName: string) => {
      const msg: ChatMessage = {
        id: makeId(),
        authorName,
        text,
        timestamp: Date.now(),
      };
      setCommunityMessages((prev) => {
        const next = [...prev, msg];
        AsyncStorage.setItem(COMMUNITY_KEY, JSON.stringify(next)).catch(
          () => {}
        );
        return next;
      });
    },
    []
  );

  const sendRideMessage = useCallback(
    async (rideId: string, text: string, authorName: string) => {
      const msg: ChatMessage = {
        id: makeId(),
        authorName,
        text,
        timestamp: Date.now(),
      };
      setRideChats((prev) => {
        const thread = [...(prev[rideId] ?? []), msg];
        const next = { ...prev, [rideId]: thread };
        AsyncStorage.setItem(RIDES_KEY, JSON.stringify(next)).catch(() => {});
        return next;
      });
    },
    []
  );

  return (
    <ChatContext.Provider
      value={{
        communityMessages,
        rideChats,
        sendCommunityMessage,
        sendRideMessage,
        isLoading,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  return useContext(ChatContext);
}
