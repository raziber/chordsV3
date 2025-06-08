import {
  GoogleSignin,
  GoogleSigninButton,
  statusCodes,
  SignInResponse,
} from "@react-native-google-signin/google-signin";
import { View, Alert, StyleSheet } from "react-native";

const googleSignIn = async () => {
  try {
    await GoogleSignin.hasPlayServices();
    const response: SignInResponse = await GoogleSignin.signIn();

    if (response.type === "cancelled") {
      Alert.alert("Cancelled", "User cancelled the sign-in.");
      return;
    }

    const { user, idToken } = response.data;

    if (idToken) {
      Alert.alert("Signed in!", JSON.stringify(user, null, 2));
      // Optional: Send `idToken` to backend for verification
    }
  } catch (error: any) {
    if (error.code === statusCodes.SIGN_IN_CANCELLED) {
      Alert.alert("Cancelled", "User cancelled the sign-in.");
    } else {
      console.error("Google Sign-In Error:", error);
      Alert.alert("Error", error.message);
    }
  }
};

export default function SignInScreen() {
  return (
    <View style={styles.container}>
      <GoogleSigninButton onPress={googleSignIn} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },
});
