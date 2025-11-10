import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';

import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '@/config/firebaseConfig';

export default function LoginScreen() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [secureText, setSecureText] = useState(true);
    const [loading, setLoading] = useState(false);

    const validateEmail = (e: string) => {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(e);
    };

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert('Error', 'Please enter both email and password.');
            return;
        }
        if (!validateEmail(email)) {
            Alert.alert('Error', 'Invalid email format.');
            return;
        }

        setLoading(true);
        try {
            const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
            Alert.alert('Success', `Login successful!`);
            router.replace('/(tabs)');
        } catch (err: any) {
            console.error('Login error', err);
            const code = err?.code || '';
            let message = 'Login failed. Please try again.';

            if (code === 'auth/user-not-found' || code?.includes('user-not-found')) {
                message = 'No account found with this email.';
            } else if (code === 'auth/wrong-password' || code?.includes('wrong-password')) {
                message = 'Incorrect password.';
            } else if (code === 'auth/invalid-email' || code?.includes('invalid-email')) {
                message = 'Invalid email address.';
            } else if (code === 'auth/user-disabled' || code?.includes('user-disabled')) {
                message = 'This account has been disabled.';
            } else if (code === 'auth/too-many-requests' || code?.includes('too-many-requests')) {
                message = 'Too many attempts. Please try again later.';
            }

            Alert.alert('Error', message);
        } finally {
            setLoading(false);
        }
    };

    const handleForgotPassword = async () => {
        if (!email) {
            Alert.alert('Notice', 'Please enter your email before requesting a password reset.');
            return;
        }
        if (!validateEmail(email)) {
            Alert.alert('Error', 'Invalid email format.');
            return;
        }

        setLoading(true);
        try {
            await sendPasswordResetEmail(auth, email.trim());
            Alert.alert('Success', 'Password reset email sent. Please check your inbox.');
        } catch (err: any) {
            console.error('Reset password error', err);
            const code = err?.code || '';
            let message = 'Could not send password reset email. Please try again.';
            if (code === 'auth/user-not-found' || code?.includes('user-not-found')) {
                message = 'No account found with this email.';
            } else if (code === 'auth/invalid-email' || code?.includes('invalid-email')) {
                message = 'Invalid email address.';
            }
            Alert.alert('Error', message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <StatusBar style="dark" />
            <ScrollView
                contentContainerStyle={styles.scrollContainer}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.headerContainer}>
                    <Text style={styles.title}>Welcome back</Text>
                    <Text style={styles.subtitle}>Log in to continue</Text>
                </View>

                <View style={styles.formContainer}>
                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Email</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="example@email.com"
                            placeholderTextColor="#999"
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            autoComplete="email"
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Password</Text>
                        <View style={styles.passwordContainer}>
                            <TextInput
                                style={styles.passwordInput}
                                placeholder="Enter your password"
                                placeholderTextColor="#999"
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry={secureText}
                                autoCapitalize="none"
                            />
                            <TouchableOpacity
                                onPress={() => setSecureText(!secureText)}
                                style={styles.eyeButton}
                            >
                                <Text style={styles.eyeText}>{secureText ? '👁️' : '👁️‍🗨️'}</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    <TouchableOpacity
                        style={[styles.loginButton, loading && { opacity: 0.8 }]}
                        onPress={handleLogin}
                        activeOpacity={0.8}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.loginButtonText}>Log In</Text>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={handleForgotPassword}
                        style={{ alignSelf: 'flex-end', marginBottom: 18 }}
                    >
                        <Text style={styles.forgotPasswordText}>Forgot password?</Text>
                    </TouchableOpacity>

                    <View style={styles.dividerContainer}>
                        <View style={styles.divider} />
                        <Text style={styles.dividerText}>or</Text>
                        <View style={styles.divider} />
                    </View>

                    <View style={styles.signupContainer}>
                        <Text style={styles.signupText}>Don’t have an account? </Text>
                        <TouchableOpacity>
                            <Text
                                style={styles.signupLink}
                                onPress={() => router.push('/(auth)/Register')}
                            >
                                Sign up now
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#ffffff',
    },
    scrollContainer: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 24,
    },
    headerContainer: {
        marginBottom: 40,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#1a1a1a',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: '#666',
    },
    formContainer: {
        width: '100%',
    },
    inputContainer: {
        marginBottom: 20,
    },
    label: {
        fontSize: 14,
        color: '#333',
        marginBottom: 8,
        fontWeight: '500',
    },
    input: {
        backgroundColor: '#f8f9fa',
        borderRadius: 12,
        padding: 16,
        fontSize: 16,
        color: '#1a1a1a',
        borderWidth: 1,
        borderColor: '#e0e0e0',
    },
    passwordContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f8f9fa',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#e0e0e0',
    },
    passwordInput: {
        flex: 1,
        padding: 16,
        fontSize: 16,
        color: '#1a1a1a',
    },
    eyeButton: {
        padding: 16,
    },
    eyeText: {
        fontSize: 20,
    },
    forgotPasswordText: {
        color: '#2ecc71',
        fontSize: 14,
        fontWeight: '500',
    },
    loginButton: {
        backgroundColor: '#2ecc71',
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
        marginBottom: 8,
        shadowColor: '#2ecc71',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    loginButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    dividerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 24,
    },
    divider: {
        flex: 1,
        height: 1,
        backgroundColor: '#e0e0e0',
    },
    dividerText: {
        color: '#999',
        paddingHorizontal: 16,
        fontSize: 14,
    },
    signupContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    signupText: {
        color: '#666',
        fontSize: 14,
    },
    signupLink: {
        color: '#2ecc71',
        fontSize: 14,
        fontWeight: 'bold',
    },
});