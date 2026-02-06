import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import {
    ActivityIndicator,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { logger } from "../debug/logger";
import { validateEmail } from "../utils/validator";

interface ForgotPasswordScreenProps {
  navigation: any;
}

type Step = "email" | "code" | "newPassword" | "success";

export const ForgotPasswordScreen: React.FC<ForgotPasswordScreenProps> = ({
  navigation,
}) => {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSendCode = async () => {
    setError("");

    if (!email.trim()) {
      setError("Email is required");
      return;
    }

    if (!validateEmail(email)) {
      setError("Please enter a valid email address");
      return;
    }

    setIsLoading(true);
    try {
      logger.info(`Sending reset code to ${email}`);
      // Simulate API call to send reset code
      await new Promise((resolve) => setTimeout(resolve, 1500));
      logger.info("Reset code sent successfully");
      setStep("code");
    } catch (err: any) {
      logger.error("Failed to send reset code", err);
      setError("Failed to send reset code. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCode = async () => {
    setError("");

    if (!code.trim()) {
      setError("Verification code is required");
      return;
    }

    if (code.length < 4) {
      setError("Please enter a valid verification code");
      return;
    }

    setIsLoading(true);
    try {
      logger.info("Verifying reset code");
      // Simulate API call to verify code
      await new Promise((resolve) => setTimeout(resolve, 1500));
      logger.info("Code verified successfully");
      setStep("newPassword");
    } catch (err: any) {
      logger.error("Failed to verify code", err);
      setError("Invalid verification code. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async () => {
    setError("");

    if (!newPassword.trim()) {
      setError("New password is required");
      return;
    }

    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setIsLoading(true);
    try {
      logger.info("Resetting password");
      // Simulate API call to reset password
      await new Promise((resolve) => setTimeout(resolve, 1500));
      logger.info("Password reset successful");
      setStep("success");
    } catch (err: any) {
      logger.error("Failed to reset password", err);
      setError("Failed to reset password. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const getTitle = () => {
    switch (step) {
      case "email":
        return "Forgot Password";
      case "code":
        return "Verify Code";
      case "newPassword":
        return "Create New Password";
      case "success":
        return "Success!";
    }
  };

  const getSubtitle = () => {
    switch (step) {
      case "email":
        return "Enter your email to receive a reset code";
      case "code":
        return `We sent a code to ${email}`;
      case "newPassword":
        return "Create a strong new password";
      case "success":
        return "Your password has been reset successfully";
    }
  };

  const renderEmailStep = () => (
    <>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Email</Text>
        <TextInput
          style={[styles.input, error && styles.inputError]}
          placeholder="Enter your email"
          placeholderTextColor="#6b7280"
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            setError("");
          }}
          keyboardType="email-address"
          autoCapitalize="none"
          editable={!isLoading}
        />
      </View>

      <TouchableOpacity
        style={[styles.primaryButton, isLoading && styles.buttonDisabled]}
        onPress={handleSendCode}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.primaryButtonText}>Send Reset Code</Text>
        )}
      </TouchableOpacity>
    </>
  );

  const renderCodeStep = () => (
    <>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Verification Code</Text>
        <TextInput
          style={[styles.input, error && styles.inputError]}
          placeholder="Enter verification code"
          placeholderTextColor="#6b7280"
          value={code}
          onChangeText={(text) => {
            setCode(text);
            setError("");
          }}
          keyboardType="number-pad"
          editable={!isLoading}
        />
      </View>

      <TouchableOpacity
        style={[styles.primaryButton, isLoading && styles.buttonDisabled]}
        onPress={handleVerifyCode}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.primaryButtonText}>Verify Code</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.resendButton}
        onPress={handleSendCode}
        disabled={isLoading}
      >
        <Text style={styles.resendText}>
          Didn&apos;t receive the code?{" "}
          <Text style={styles.resendLink}>Resend</Text>
        </Text>
      </TouchableOpacity>
    </>
  );

  const renderNewPasswordStep = () => (
    <>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>New Password</Text>
        <View style={styles.passwordContainer}>
          <TextInput
            style={[
              styles.input,
              styles.passwordInput,
              error && styles.inputError,
            ]}
            placeholder="Enter new password"
            placeholderTextColor="#6b7280"
            value={newPassword}
            onChangeText={(text) => {
              setNewPassword(text);
              setError("");
            }}
            secureTextEntry={!showNewPassword}
            editable={!isLoading}
          />
          <TouchableOpacity
            style={styles.eyeButton}
            onPress={() => setShowNewPassword(!showNewPassword)}
          >
            <Ionicons
              name={showNewPassword ? "eye-off" : "eye"}
              size={20}
              color="#6b7280"
            />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Confirm Password</Text>
        <View style={styles.passwordContainer}>
          <TextInput
            style={[
              styles.input,
              styles.passwordInput,
              error && styles.inputError,
            ]}
            placeholder="Confirm new password"
            placeholderTextColor="#6b7280"
            value={confirmPassword}
            onChangeText={(text) => {
              setConfirmPassword(text);
              setError("");
            }}
            secureTextEntry={!showConfirmPassword}
            editable={!isLoading}
          />
          <TouchableOpacity
            style={styles.eyeButton}
            onPress={() => setShowConfirmPassword(!showConfirmPassword)}
          >
            <Ionicons
              name={showConfirmPassword ? "eye-off" : "eye"}
              size={20}
              color="#6b7280"
            />
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.primaryButton, isLoading && styles.buttonDisabled]}
        onPress={handleResetPassword}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.primaryButtonText}>Reset Password</Text>
        )}
      </TouchableOpacity>
    </>
  );

  const renderSuccessStep = () => (
    <>
      <View style={styles.successIcon}>
        <Ionicons name="checkmark-circle" size={80} color="#10b981" />
      </View>

      <Text style={styles.successMessage}>
        Your password has been reset successfully. You can now login with your
        new password.
      </Text>

      <TouchableOpacity
        style={styles.primaryButton}
        onPress={() => navigation.navigate("Login")}
      >
        <Text style={styles.primaryButtonText}>Back to Login</Text>
      </TouchableOpacity>
    </>
  );

  const renderStepContent = () => {
    switch (step) {
      case "email":
        return renderEmailStep();
      case "code":
        return renderCodeStep();
      case "newPassword":
        return renderNewPasswordStep();
      case "success":
        return renderSuccessStep();
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Header with gradient */}
      <LinearGradient
        colors={["#1a237e", "#0d1b3e", "#0a1628"]}
        style={styles.header}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => {
            if (step === "email" || step === "success") {
              navigation.goBack();
            } else if (step === "code") {
              setStep("email");
            } else if (step === "newPassword") {
              setStep("code");
            }
          }}
        >
          <Ionicons name="chevron-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.title}>{getTitle()}</Text>
        <Text style={styles.subtitle}>{getSubtitle()}</Text>
      </LinearGradient>

      {/* Form Section */}
      <ScrollView
        style={styles.formContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Progress Indicator */}
        {step !== "success" && (
          <View style={styles.progressContainer}>
            <View
              style={[
                styles.progressDot,
                step === "email" && styles.progressDotActive,
              ]}
            />
            <View style={styles.progressLine} />
            <View
              style={[
                styles.progressDot,
                step === "code" && styles.progressDotActive,
              ]}
            />
            <View style={styles.progressLine} />
            <View
              style={[
                styles.progressDot,
                step === "newPassword" && styles.progressDotActive,
              ]}
            />
          </View>
        )}

        {error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {renderStepContent()}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0a0f1a",
  },
  header: {
    paddingTop: 60,
    paddingBottom: 40,
    paddingHorizontal: 24,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#ffffff",
    lineHeight: 36,
  },
  subtitle: {
    fontSize: 14,
    color: "rgba(255,255,255,0.6)",
    marginTop: 8,
  },
  formContainer: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 32,
  },
  progressContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 32,
  },
  progressDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#2d3748",
  },
  progressDotActive: {
    backgroundColor: "#ec4899",
  },
  progressLine: {
    width: 40,
    height: 2,
    backgroundColor: "#2d3748",
    marginHorizontal: 8,
  },
  errorContainer: {
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    borderLeftWidth: 4,
    borderLeftColor: "#ef4444",
    padding: 12,
    marginBottom: 16,
    borderRadius: 8,
  },
  errorText: {
    color: "#ef4444",
    fontSize: 14,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    color: "#9ca3af",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#1a1f2e",
    borderWidth: 1,
    borderColor: "#2d3748",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: "#ffffff",
  },
  inputError: {
    borderColor: "#ef4444",
  },
  passwordContainer: {
    position: "relative",
  },
  passwordInput: {
    paddingRight: 50,
  },
  eyeButton: {
    position: "absolute",
    right: 16,
    top: 14,
  },
  primaryButton: {
    backgroundColor: "#ec4899",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 8,
    marginBottom: 24,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  primaryButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
  resendButton: {
    alignItems: "center",
    marginBottom: 24,
  },
  resendText: {
    color: "#9ca3af",
    fontSize: 14,
  },
  resendLink: {
    color: "#ec4899",
    fontWeight: "600",
  },
  successIcon: {
    alignItems: "center",
    marginVertical: 32,
  },
  successMessage: {
    color: "#9ca3af",
    fontSize: 16,
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 32,
  },
});

export default ForgotPasswordScreen;
