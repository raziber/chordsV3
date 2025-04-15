import React, {
  createContext,
  useState,
  useContext,
  ReactNode,
  useEffect,
} from "react";
import { Animated, Dimensions } from "react-native";

const { height } = Dimensions.get("window");

// Types for the modal content
export type ModalContent = {
  type: "tabDetails";
  data: any;
} | null;

// Interface for the modal context
interface ModalContextType {
  content: ModalContent;
  isVisible: boolean;
  isAnimating: boolean;
  slideAnim: Animated.Value;
  showModal: (content: ModalContent) => void;
  hideModal: () => void;
  setIsAnimating: React.Dispatch<React.SetStateAction<boolean>>;
}

// Create the context
const ModalContext = createContext<ModalContextType | undefined>(undefined);

// Provider component
export function ModalProvider({ children }: { children: ReactNode }) {
  const [isVisible, setIsVisible] = useState(false);
  const [content, setContent] = useState<ModalContent>(null);
  const [isAnimating, setIsAnimating] = useState(false);

  // Animation value - created once and initialized with screen height
  const slideAnim = React.useRef(new Animated.Value(height)).current;

  // Logger for debugging
  useEffect(() => {
    console.log(`[ModalContext] Provider mounted`);
    return () => console.log(`[ModalContext] Provider unmounting`);
  }, []);

  const showModal = (newContent: ModalContent) => {
    console.log(
      `[ModalContext] Showing modal with data size: ${
        newContent?.data ? JSON.stringify(newContent.data).length : 0
      } bytes`
    );
    setContent(newContent);
    setIsVisible(true);
  };

  const hideModal = () => {
    console.log(`[ModalContext] Hiding modal`);
    setIsVisible(false);

    // Clear content after animation completes
    setTimeout(() => {
      if (!isVisible) {
        setContent(null);
      }
    }, 300); // Match animation duration
  };

  const value = {
    content,
    isVisible,
    isAnimating,
    slideAnim,
    showModal,
    hideModal,
    setIsAnimating,
  };

  return (
    <ModalContext.Provider value={value}>{children}</ModalContext.Provider>
  );
}

// Custom hook for using the modal context
export function useModal() {
  const context = useContext(ModalContext);
  if (context === undefined) {
    throw new Error("useModal must be used within a ModalProvider");
  }
  return context;
}
