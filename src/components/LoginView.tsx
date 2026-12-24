"use client";

// Email sign-in by default, which also signs up new emails (no password needed). The email carries a
// magic link and a 6-digit code; the code is typed here, so it works in the iOS home-screen app
// where the link would open Safari instead. Password sign-in and sign-up stay as the backup for when
// the email quota is used up: a rate-limited magic link switches the screen to the password form.
import Link from "next/link";
import { useRef, useState } from "react";
import { AppLogo } from "./AppLogo";
import { DemoVideo } from "./DemoVideo";
import { EMAIL_CODE_LENGTH, isCompleteEmailCode, sanitizeEmailCode } from "@/lib/emailCode";
import { SPLIT_VIEW_QUERY, useMediaQuery } from "@/lib/useMediaQuery";
import { useAuth } from "./AuthProvider";
import { Sheet, Spinner } from "./ui";

const fieldClass = "w-full rounded-[10px] bg-gray6 p-4 text-[17px] outline-none";
const primaryButton =
  "flex w-full items-center justify-center rounded-[10px] bg-ios-blue p-4 text-[17px] font-semibold text-white disabled:opacity-50";
const linkButton = "text-[17px] text-ios-blue";

/** "link": default, ask for a magic link · "password": password sign-in · "sent": code and link emailed. */
type Mode = "password" | "link" | "sent";

export function LoginView() {
  const { sendMagicLink, verifyEmailCode, signInWithPassword, isLoading, errorMessage, clearError } = useAuth();
  const wide = useMediaQuery(SPLIT_VIEW_QUERY);
  const [mode, setMode] = useState<Mode>("link");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showSignUp, setShowSignUp] = useState(false);
  const [code, setCode] = useState("");
  const codeInputRef = useRef<HTMLInputElement>(null);
  const [codeFocused, setCodeFocused] = useState(false);
  // Last code sent for verification, so autofill firing twice can't submit it twice.
  const lastSubmittedCode = useRef("");

  const switchTo = (next: Mode) => {
    clearError();
    setMode(next);
  };

  const verifyCode = async (value: string) => {
    if (!isCompleteEmailCode(value) || isLoading) return;
    lastSubmittedCode.current = value;
    const result = await verifyEmailCode(email.trim(), value);
    if (result === "ok") return;
    // Keep lastSubmittedCode on "retry" so the unchanged code isn't re-sent on its own; Sign In retries.
    if (result === "wrong") {
      setCode("");
      lastSubmittedCode.current = "";
      codeInputRef.current?.focus();
    }
  };

  const resend = async () => {
    setCode("");
    lastSubmittedCode.current = "";
    // Keep the rate-limit message visible: it explains why the password field appeared.
    const result = await sendMagicLink(email.trim());
    if (result === "rate_limited") setMode("password");
    if (result === "sent") codeInputRef.current?.focus();
  };

  const submit = async () => {
    if (mode === "sent") {
      await verifyCode(code);
      return;
    }
    if (mode === "password") {
      await signInWithPassword(email.trim(), password);
      return;
    }
    const result = await sendMagicLink(email.trim());
    if (result === "sent") setMode("sent");
    // Keep the rate-limit message visible: it explains why the password field appeared.
    if (result === "rate_limited") setMode("password");
  };

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-primary-bg p-4 lg:flex-row lg:gap-12 lg:px-10">
      <form
        className="flex w-full max-w-md flex-col items-center gap-5 p-4 lg:w-[400px] lg:shrink-0"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <AppLogo className="size-16" />
        <h1 className="text-[34px] font-bold leading-tight">{mode === "sent" ? "Check your email" : "Lifestyle OS"}</h1>

        {mode === "sent" ? (
          <div className="flex w-full flex-col gap-[15px] p-4 text-center">
            <p className="text-[17px] text-label-2">
              We sent a code to <b className="font-semibold text-label">{email.trim()}</b>. Enter it below, or
              open the link on this device.
            </p>
            {/* Six boxes are only the look: one real input lies on top of them (invisible text), so typing,
                paste and iOS "From Mail" autofill all work on a single field. */}
            <div className="relative">
              <div className="grid grid-cols-6 gap-2.5" aria-hidden>
                {Array.from({ length: EMAIL_CODE_LENGTH }, (_, i) => {
                  const active = codeFocused && i === Math.min(code.length, EMAIL_CODE_LENGTH - 1);
                  return (
                    <div
                      key={i}
                      className={`flex h-[52px] items-center justify-center rounded-lg border bg-primary-bg text-[22px] tabular-nums transition-colors ${
                        active ? "border-ios-blue ring-[3px] ring-ios-blue/15" : "border-separator"
                      }`}
                    >
                      {code[i] ?? ""}
                    </div>
                  );
                })}
              </div>
              <input
                ref={codeInputRef}
                className="absolute inset-0 h-full w-full bg-transparent text-[16px] text-transparent caret-transparent outline-none selection:bg-transparent"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]*"
                autoFocus
                aria-label="Sign-in code"
                value={code}
                onFocus={() => setCodeFocused(true)}
                onBlur={() => setCodeFocused(false)}
                onChange={(e) => {
                  const next = sanitizeEmailCode(e.target.value);
                  setCode(next);
                  if (!isCompleteEmailCode(next)) lastSubmittedCode.current = "";
                  if (next !== lastSubmittedCode.current) void verifyCode(next);
                }}
              />
            </div>
            {errorMessage && <p className="text-xs text-ios-red">{errorMessage}</p>}
            <button className={primaryButton} disabled={isLoading || !isCompleteEmailCode(code)}>
              {isLoading ? <Spinner className="text-white" /> : "Sign In"}
            </button>
            <button type="button" className={linkButton} disabled={isLoading} onClick={() => void resend()}>
              Resend Code
            </button>
            <button
              type="button"
              className={linkButton}
              onClick={() => {
                setCode("");
                lastSubmittedCode.current = "";
                switchTo("link");
              }}
            >
              Use a different email
            </button>
          </div>
        ) : (
          <div className="flex w-full flex-col gap-[15px] p-4">
            <input
              className={fieldClass}
              type="email"
              autoComplete="email"
              autoCapitalize="none"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {mode === "password" && (
              <input
                className={fieldClass}
                type="password"
                autoComplete="current-password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            )}
            {/* {mode === "link" && (
              <p className="text-center text-[15px] text-label-2">
                We&apos;ll email you a link to sign in.
              </p>
            )} */}
            {errorMessage && !showSignUp && <p className="text-center text-xs text-ios-red">{errorMessage}</p>}
            {mode === "link" ? (
              <>
                <button className={primaryButton} disabled={isLoading || !email.trim()}>
                  {isLoading ? <Spinner className="text-white" /> : "Sign in with Email"}
                </button>
                <button type="button" className="text-[15px] text-label-2" onClick={() => switchTo("password")}>
                  Sign in with password instead
                </button>
              </>
            ) : (
              <>
                <button className={primaryButton} disabled={isLoading || !email.trim() || !password}>
                  {isLoading ? <Spinner className="text-white" /> : "Sign In"}
                </button>
                <button
                  type="button"
                  className={linkButton}
                  onClick={() => {
                    clearError();
                    setShowSignUp(true);
                  }}
                >
                  Don&apos;t have an account? Sign Up
                </button>
                <button type="button" className="text-[15px] text-label-2" onClick={() => switchTo("link")}>
                  Sign in with an email link instead
                </button>
              </>
            )}
          </div>
        )}
        <p className="text-center text-[12px] text-label-2">
          By continuing you agree to the{" "}
          <Link href="/terms" className="text-ios-blue">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="text-ios-blue">
            Privacy policy
          </Link>
          .
        </p>
      </form>

      {/* Left of the form on wide screens, under it on phones. Phones drop it (and its sound) at the code step. */}
      {(wide || mode !== "sent") && (
        <DemoVideo className="mb-6 w-full max-w-[320px] lg:order-first lg:mb-0 lg:max-w-[880px] lg:min-w-0 lg:flex-1" />
      )}

      {showSignUp && (
        <SignUpSheet
          onClose={() => {
            clearError();
            setShowSignUp(false);
          }}
        />
      )}
    </div>
  );
}

function SignUpSheet({ onClose }: { onClose: () => void }) {
  const { signUp, isLoading, errorMessage } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const mismatch = confirm.length > 0 && password !== confirm;

  return (
    <Sheet onClose={onClose} right={{ label: "Cancel", onPress: onClose, bold: false }} background="primary">
      <form
        className="flex flex-col items-center gap-5 p-4"
        onSubmit={async (e) => {
          e.preventDefault();
          if (await signUp(email, password)) onClose();
        }}
      >
        <AppLogo className="size-14" />
        <h2 className="pb-5 text-[28px] font-bold">Create Account</h2>
        <div className="flex w-full flex-col gap-[15px] p-4">
          <input
            className={fieldClass}
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            className={fieldClass}
            type="password"
            autoComplete="new-password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <input
            className={fieldClass}
            type="password"
            autoComplete="new-password"
            placeholder="Confirm Password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
          {mismatch && <p className="text-center text-xs text-ios-red">Passwords do not match</p>}
          {errorMessage && <p className="text-center text-xs text-ios-red">{errorMessage}</p>}
          <button className={primaryButton} disabled={isLoading || !email || !password || password !== confirm}>
            {isLoading ? <Spinner className="text-white" /> : "Sign Up"}
          </button>
        </div>
      </form>
    </Sheet>
  );
}
