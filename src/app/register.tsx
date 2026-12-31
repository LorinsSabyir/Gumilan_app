import { LinearGradient } from 'expo-linear-gradient';
import * as LocalAuthentication from 'expo-local-authentication';
import { router } from 'expo-router';
import { FirebaseError } from 'firebase/app';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { auth } from '@/lib/firebase';

export default function RegisterScreen() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(false);

  const getRegistrationErrorMessage = (error: unknown) => {
    if (!(error instanceof FirebaseError)) {
      return 'Unable to create your account right now.';
    }

    switch (error.code) {
      case 'auth/email-already-in-use':
        return 'An account already exists with this email.';
      case 'auth/invalid-email':
        return 'Please enter a valid email address.';
      case 'auth/weak-password':
        return 'Password must be at least 6 characters.';
      case 'auth/network-request-failed':
        return 'Check your internet connection and try again.';
      default:
        return 'Unable to create your account right now.';
    }
  };

  const verifyBiometricAccess = async () => {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();

    if (!hasHardware) {
      Alert.alert(
        'Biometrics Unavailable',
        'This device does not support biometric authentication.',
      );
      return false;
    }

    if (!isEnrolled) {
      Alert.alert(
        'Biometrics Not Set Up',
        'Enroll a fingerprint or face in your device settings first.',
      );
      return false;
    }

    const authentication = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Confirm your identity to enable biometrics',
      cancelLabel: 'Cancel',
      disableDeviceFallback: false,
    });

    if (!authentication.success) {
      Alert.alert(
        'Verification Failed',
        'Biometric verification was not completed.',
      );
      return false;
    }

    return true;
  };

  const handleRegister = async () => {
    const normalizedName = fullName.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedName || !normalizedEmail || !password || !confirmPassword) {
      Alert.alert('Required Fields', 'Please complete all fields.');
      return;
    }

    if (!/\S+@\S+\.\S+/.test(normalizedEmail)) {
      Alert.alert('Invalid Email', 'Please enter a valid email address.');
      return;
    }

    if (password.length < 8) {
      Alert.alert('Weak Password', 'Password must have at least 8 characters.');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Password Error', 'Passwords do not match.');
      return;
    }

    setIsSubmitting(true);

    try {
      if (
        biometricEnabled &&
        Platform.OS !== 'web' &&
        !(await verifyBiometricAccess())
      ) {
        return;
      }

      const credential = await createUserWithEmailAndPassword(
        auth,
        normalizedEmail,
        password,
      );

      await updateProfile(credential.user, {
        displayName: normalizedName,
      });

      Alert.alert(
        'Registration Successful',
        'Your account has been created.',
        [{ text: 'Continue', onPress: () => router.replace('/') }],
      );
    } catch (error) {
      Alert.alert(
        'Registration Failed',
        getRegistrationErrorMessage(error),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#66A8F5', '#DDF7FF', '#58A6F7']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
          accessibilityRole="button"
          hitSlop={8}
        >
          <Text style={styles.backText}>← Back to Login</Text>
        </Pressable>

        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subtitle}>
          Register your school head account
        </Text>

        <Text style={styles.label}>Full Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your full name"
          value={fullName}
          onChangeText={setFullName}
          textContentType="name"
          autoComplete="name"
          editable={!isSubmitting}
        />

        <Text style={styles.label}>Email Address</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          textContentType="emailAddress"
          autoComplete="email"
          autoCapitalize="none"
          editable={!isSubmitting}
        />

        <Text style={styles.label}>Password</Text>
        <View style={styles.passwordContainer}>
          <TextInput
            style={styles.passwordInput}
            placeholder="Create a password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            textContentType="newPassword"
            autoComplete="new-password"
            editable={!isSubmitting}
          />
          <Pressable
            onPress={() => setShowPassword((visible) => !visible)}
            accessibilityRole="button"
            accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
            disabled={isSubmitting}
            style={styles.passwordToggle}
          >
            <Text style={styles.passwordToggleText}>
              {showPassword ? 'Hide' : 'Show'}
            </Text>
          </Pressable>
        </View>

        <Text style={styles.label}>Confirm Password</Text>
        <View style={styles.passwordContainer}>
          <TextInput
            style={styles.passwordInput}
            placeholder="Confirm your password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry={!showConfirmPassword}
            textContentType="newPassword"
            autoComplete="new-password"
            editable={!isSubmitting}
            onSubmitEditing={handleRegister}
            returnKeyType="done"
          />
          <Pressable
            onPress={() =>
              setShowConfirmPassword((visible) => !visible)
            }
            accessibilityRole="button"
            accessibilityLabel={
              showConfirmPassword
                ? 'Hide confirm password'
                : 'Show confirm password'
            }
            disabled={isSubmitting}
            style={styles.passwordToggle}
          >
            <Text style={styles.passwordToggleText}>
              {showConfirmPassword ? 'Hide' : 'Show'}
            </Text>
          </Pressable>
        </View>

        {Platform.OS !== 'web' && (
          <View style={styles.biometricRow}>
            <View style={styles.biometricText}>
              <Text style={styles.biometricTitle}>Use Biometrics</Text>
              <Text style={styles.biometricDescription}>
                Verify with fingerprint or face at login
              </Text>
            </View>
            <Switch
              value={biometricEnabled}
              onValueChange={setBiometricEnabled}
              trackColor={{ false: '#CDD6DF', true: '#CDD6DF' }}
              thumbColor={biometricEnabled ? '#2B5282' : '#FFFFFF'}
              disabled={isSubmitting}
            />
          </View>
        )}

        <Pressable
          style={({ pressed }) => [
            styles.registerButton,
            (isSubmitting || pressed) && styles.buttonPressed,
          ]}
          onPress={handleRegister}
          disabled={isSubmitting}
          accessibilityRole="button"
        >
          <Text style={styles.registerButtonText}>
            {isSubmitting ? 'CREATING ACCOUNT...' : 'CREATE ACCOUNT'}
          </Text>
        </Pressable>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account?</Text>
          <Pressable
            onPress={() => router.replace('/')}
            accessibilityRole="link"
            hitSlop={8}
          >
            <Text style={styles.loginLink}> Login</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#DDF7FF' },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 25,
  },
  backButton: { alignSelf: 'flex-start', marginBottom: 35 },
  backText: { color: '#2B5282', fontSize: 15, fontWeight: '600' },
  title: { fontSize: 28, fontWeight: 'bold', color: '#2B5282' },
  subtitle: {
    fontSize: 14,
    color: '#777',
    marginTop: 8,
    marginBottom: 25,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2B5282',
    marginBottom: 8,
    marginTop: 15,
  },
  input: {
    height: 52,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DDE3E8',
    borderRadius: 10,
    paddingHorizontal: 15,
    fontSize: 15,
    color: '#222',
  },
  passwordContainer: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DDE3E8',
    borderRadius: 10,
  },
  passwordInput: {
    flex: 1,
    height: '100%',
    paddingHorizontal: 15,
    fontSize: 15,
    color: '#222',
  },
  passwordToggle: {
    height: '100%',
    justifyContent: 'center',
    paddingHorizontal: 15,
  },
  passwordToggleText: {
    color: '#2B5282',
    fontSize: 14,
    fontWeight: '600',
  },
  biometricRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20,
    paddingVertical: 12,
  },
  biometricText: { flex: 1, paddingRight: 15 },
  biometricTitle: { color: '#333', fontSize: 14, fontWeight: '600' },
  biometricDescription: { color: '#777', fontSize: 12, marginTop: 4 },
  registerButton: {
    height: 53,
    backgroundColor: '#2B5282',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 30,
  },
  buttonPressed: { opacity: 0.75 },
  registerButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 25,
  },
  footerText: { color: '#777' },
  loginLink: { color: '#2B5282', fontWeight: 'bold' },
});
