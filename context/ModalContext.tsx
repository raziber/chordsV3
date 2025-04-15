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
  callback?: () => void;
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

  // Animation value - created once and reused
  const slideAnim = useState(() => new Animated.Value(height))[0];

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

    // First set the content
    setContent(newContent);

    // Then trigger visibility change which will start the animation
    setTimeout(() => {
      setIsVisible(true);

      // Execute callback when modal becomes visible
      if (newContent?.callback) {
        console.log(`[ModalContext] Executing visibility callback`);
        setTimeout(newContent.callback, 250);
      }
    }, 50);
  };

  const hideModal = () => {
    console.log(`[ModalContext] Hiding modal`);
    setIsVisible(false);

    // Clear content after animation completes
    setTimeout(() => {
      if (!isVisible) {
        setContent(null);
      }
    }, 350); // A bit longer than animation duration to ensure completion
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
