import React from 'react';
import {
  Modal,
  TouchableOpacity,
  View,
  StyleSheet,
  TouchableWithoutFeedback,
  ActivityIndicator,
} from 'react-native';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { useThemeColor } from '@/hooks/useThemeColor';
import type { SpotifyUser } from '@/services/spotifyAuthService';

interface SpotifyAuthModalProps {
  visible: boolean;
  onClose: () => void;
  onLogin: () => void;
  onLogout: () => void;
  isLoggingIn: boolean;
  isLoggingOut: boolean;
  user: SpotifyUser | null;
}

export const SpotifyAuthModal: React.FC<SpotifyAuthModalProps> = ({
  visible,
  onClose,
  onLogin,
  onLogout,
  isLoggingIn,
  isLoggingOut,
  user,
}) => {
  const backgroundColor = useThemeColor({}, 'background');
  const borderColor = useThemeColor({}, 'tabIconDefault');

  const handleBackdropPress = () => {
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={handleBackdropPress}>
        <View style={styles.backdrop}>
          <TouchableWithoutFeedback>
            <ThemedView style={[styles.container, { backgroundColor, borderColor }]}>
              <View style={styles.header}>
                <ThemedText style={styles.title}>Spotify</ThemedText>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={onClose}
                  activeOpacity={0.7}
                >
                  <ThemedText style={styles.closeText}>×</ThemedText>
                </TouchableOpacity>
              </View>
              {user && (
                <View style={styles.userInfo}>
                  <ThemedText style={styles.userText}>
                    Logged in as: {user.display_name || user.id}
                  </ThemedText>
                  <ThemedText style={styles.userText}>Email: {user.email}</ThemedText>
                </View>
              )}
              <TouchableOpacity
                style={[styles.authButton, { opacity: isLoggingIn ? 0.6 : 1 }]}
                onPress={onLogin}
                disabled={isLoggingIn}
              >
                {isLoggingIn ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <ThemedText style={styles.authButtonText}>
                    {user ? 'Reconnect Spotify' : 'Login to Spotify'}
                  </ThemedText>
                )}
              </TouchableOpacity>
              {user && (
                <TouchableOpacity
                  style={[
                    styles.authButton,
                    styles.logoutButton,
                    { opacity: isLoggingOut ? 0.6 : 1 },
                  ]}
                  onPress={onLogout}
                  disabled={isLoggingOut}
                >
                  {isLoggingOut ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <ThemedText style={styles.authButtonText}>Logout from Spotify</ThemedText>
                  )}
                </TouchableOpacity>
              )}
            </ThemedView>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: '80%',
    maxWidth: 320,
    borderRadius: 10,
    padding: 20,
    borderWidth: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
  },
  closeButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 16,
  },
  closeText: {
    fontSize: 24,
    lineHeight: 24,
  },
  userInfo: {
    marginBottom: 16,
  },
  userText: {
    fontSize: 14,
    marginBottom: 4,
  },
  authButton: {
    backgroundColor: '#1DB954',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  logoutButton: {
    backgroundColor: '#ff4444',
  },
  authButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default SpotifyAuthModal;
