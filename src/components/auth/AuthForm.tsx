"use client";

import { useState, useEffect, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  Mail,
  UserRound,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Circle,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import PasswordInput from "./PasswordInput";
import { authService } from "@/services/auth.service";
import type { OtpChallenge } from "@/types/auth";

interface AuthFormProps {
  mode: "login" | "register";
}

export default function AuthForm({
  mode,
}: AuthFormProps) {

  const router = useRouter();

  const {
    login,
    verifyOtp,
    register,
    status,
    isAuthenticated,
  } = useAuth();

  const isRegister = mode === "register";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [error, setError] = useState("");
  const [registered, setRegistered] = useState(false);
  const [loading, setLoading] = useState(false);

  const [challenge, setChallenge] = useState<OtpChallenge | null>(null);
  const [otp, setOtp] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [resend, setResend] = useState(0);
  useEffect(() => {
    if (!challenge) return;
    const start = Date.now();
    const timer = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - start) / 1000);
      setSeconds(Math.max(0, challenge.expiresIn - elapsed));
      setResend(Math.max(0, challenge.resendAfter - elapsed));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [challenge]);
  function acceptChallenge(value: OtpChallenge) {
    setChallenge(value); setSeconds(value.expiresIn); setResend(value.resendAfter); setOtp("");
  }
  async function submitOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!challenge || loading || seconds === 0 || !/^\d{6}$/.test(otp)) return;
    setLoading(true); setError("");
    try { await verifyOtp(challenge.challengeId, otp); setChallenge(null); router.replace("/dashboard/"); }
    catch (error) { setError(error instanceof Error ? error.message : "Verification failed."); }
    finally { setLoading(false); setOtp(""); }
  }
  async function requestResend() {
    if (!challenge || loading || resend > 0) return;
    setLoading(true); setError("");
    try { acceptChallenge(await authService.resendOtp(challenge.challengeId)); }
    catch (error) { setError(error instanceof Error ? error.message : "Unable to resend."); }
    finally { setLoading(false); }
  }

  const passwordChecks = [
    {
      label: "At least 15 characters",
      passed: password.length >= 15,
    },
    {
      label: "Uppercase and lowercase letters",
      passed: /[A-Z]/.test(password) && /[a-z]/.test(password),
    },
    {
      label: "Includes a number",
      passed: /[0-9]/.test(password),
    },
    {
      label: "Includes a special character",
      passed: /[^A-Za-z0-9\s]/.test(password),
    },
  ];

  const strength = passwordChecks.filter(
    (check) => check.passed
  ).length;

  const strengthColors = [
    "bg-slate-200",
    "bg-red-500",
    "bg-orange-500",
    "bg-yellow-500",
    "bg-emerald-600",
  ];

  const inputClass =
    "h-14 w-full rounded-xl border border-slate-200 bg-slate-50 pl-12 pr-4 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10";

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {

    event.preventDefault();

    if (loading || status === "loading") return;

    setError("");

    if (isRegister && name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (isRegister && password.length < 15) {
      setError("Password must contain at least 15 characters.");
      return;
    }

    if (isRegister && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {

      if (isRegister) {

        await register({
          name: name.trim(),
          email: email.trim(),
          password,
        });

        setPassword("");
        setConfirmPassword("");
        setRegistered(true);

      } else {

        const result = await login({ email: email.trim(), password });
        setPassword("");
        acceptChallenge(result);

      }

    } catch (error) {

      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );

    } finally {

      setLoading(false);

    }
  }

  // Already signed in
  if (isAuthenticated) {
    return (
      <div className="th-auth-success space-y-6 text-center">

        <CheckCircle2
          size={56}
          className="mx-auto text-emerald-700"
        />

        <h2 className="text-3xl font-extrabold text-slate-900">
          You are already signed in
        </h2>

        <Link
          href="/dashboard/"
          className="flex items-center justify-center gap-2 rounded-xl bg-emerald-700 p-4 font-bold text-white"
        >
          Open Dashboard
          <ArrowRight size={19} />
        </Link>

      </div>
    );
  }

  if (challenge) return (
    <div className="th-auth-form space-y-6">
      <div className="rounded-2xl bg-emerald-50 p-4 text-emerald-700 inline-flex"><Mail size={30} /></div>
      <div className="flex gap-2" aria-label="Step 2 of 2"><span className="h-1.5 flex-1 rounded bg-emerald-600"/><span className="h-1.5 flex-1 rounded bg-emerald-600"/></div>
      <h2 className="text-3xl font-extrabold text-slate-900">Verify your identity</h2>
      <p className="text-sm leading-6 text-slate-500">We sent a six-digit code to your registered email. Enter it to finish signing in.</p>
      <form onSubmit={submitOtp} className="space-y-4">
        <label htmlFor="login-otp" className="text-sm font-semibold text-slate-700">Verification code</label>
        <input id="login-otp" value={otp} onChange={e=>setOtp(e.target.value.replace(/\D/g, "").slice(0,6))} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required disabled={loading} className="h-16 w-full rounded-xl border border-slate-300 bg-slate-50 text-center text-3xl tracking-[0.3em] text-slate-900" />
        <p className="text-sm text-slate-500">{seconds ? `Code expires in ${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,"0")}` : "Code expired. Return to login to request a new code."}</p>
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <button type="submit" disabled={loading || otp.length!==6 || seconds===0} className="th-auth-submit h-14 w-full rounded-xl bg-emerald-700 font-bold text-white disabled:opacity-50">{loading ? "Please wait..." : "Verify & Sign In"}</button>
      </form>
      <button type="button" disabled={loading || resend>0 || seconds===0} onClick={requestResend} className="w-full text-sm font-semibold text-emerald-700 disabled:opacity-50">{resend>0 ? `Resend in ${resend}s` : "Resend code"}</button>
      <button type="button" disabled={loading} onClick={()=>{setChallenge(null);setOtp("");setError("");}} className="w-full text-sm text-slate-600">Back to login</button>
    </div>
  );

  // Registration success
  if (registered) {
    return (
      <div className="th-auth-success space-y-5 text-center">

        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">

          <CheckCircle2 size={42} />

        </div>

        <h2 className="text-3xl font-extrabold text-slate-900">
          Account Created!
        </h2>

        <p className="leading-7 text-slate-500">
          Your ThikanaHub merchant account has been
          successfully created. Sign in to continue.
        </p>

        <Link
          href="/login/"
          className="flex items-center justify-center gap-3 rounded-xl bg-emerald-700 p-4 font-bold text-white transition hover:bg-emerald-800"
        >
          Continue to Sign In
          <ArrowRight size={19} />
        </Link>

      </div>
    );
  }

  return (
    <div className="th-auth-form">

      {/* Heading */}
      <div className="th-auth-heading mb-8">

        <div className="mb-5 inline-flex rounded-2xl bg-emerald-50 p-4 text-emerald-700">
          <ShieldCheck size={30} />
        </div>

        <h2 className="text-4xl font-extrabold tracking-tight text-slate-900">
          {isRegister
            ? "Create your account"
            : "Welcome back"}
        </h2>

        <p className="mt-3 leading-7 text-slate-500">
          {isRegister
            ? "Start your journey towards smarter address resolution."
            : "Sign in to access your ThikanaHub workspace."}
        </p>

      </div>

      <form
        method="post"
        onSubmit={handleSubmit}
        onChange={() => setError("")}
      >

        <fieldset
          disabled={loading || status === "loading"}
          className="th-auth-fields space-y-5 disabled:opacity-70"
        >

          {/* Full Name */}
          {isRegister && (
            <div className="space-y-2">

              <label
                htmlFor="name"
                className="text-sm font-semibold text-slate-700"
              >
                Full Name
              </label>

              <div className="relative">

                <UserRound
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  minLength={2}
                  maxLength={100}
                  required
                  className={inputClass}
                />

              </div>

            </div>
          )}

          {/* Email */}
          <div className="space-y-2">

            <label
              htmlFor="email"
              className="text-sm font-semibold text-slate-700"
            >
              Email Address
            </label>

            <div className="relative">

              <Mail
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@email.com"
                autoComplete="email"
                maxLength={254}
                required
                className={inputClass}
              />

            </div>

          </div>

          {/* Password */}
          <PasswordInput
            id="password"
            label="Password"
            value={password}
            onChange={setPassword}
            minLength={isRegister ? 15 : undefined}
            autoComplete={
              isRegister ? "new-password" : "current-password"
            }
          />

          {/* Password Strength */}
          {isRegister && password.length > 0 && (
            <div className="th-auth-guidelines rounded-xl border border-slate-200 bg-slate-50 p-4">

              <p className="mb-3 text-xs font-bold text-slate-600">
                Password guidelines
              </p>

              <div className="flex gap-1.5">

                {[1, 2, 3, 4].map((level) => (
                  <div
                    key={level}
                    className={`h-1.5 flex-1 rounded-full transition-colors ${
                      strength >= level
                        ? strengthColors[strength]
                        : "bg-slate-200"
                    }`}
                  />
                ))}

              </div>

              <div className="mt-4 space-y-2">

                {passwordChecks.map((check) => (
                  <div
                    key={check.label}
                    className={`flex items-center gap-2 text-xs ${
                      check.passed
                        ? "text-emerald-700"
                        : "text-slate-500"
                    }`}
                  >

                    {check.passed
                      ? <CheckCircle2 size={15} />
                      : <Circle size={15} />}

                    {check.label}

                  </div>
                ))}

              </div>

              <p className="mt-3 text-xs leading-5 text-slate-500">
                Use a long, unique password or passphrase.
              </p>

            </div>
          )}

          {/* Confirm Password */}
          {isRegister && (
            <>

              <PasswordInput
                id="confirmPassword"
                label="Confirm Password"
                value={confirmPassword}
                onChange={setConfirmPassword}
                placeholder="Re-enter your password"
                autoComplete="new-password"
              />

              {confirmPassword && (
                <p className={`text-xs font-semibold ${
                  password === confirmPassword
                    ? "text-emerald-700"
                    : "text-red-600"
                }`}>
                  {password === confirmPassword
                    ? "Passwords match"
                    : "Passwords do not match"}
                </p>
              )}

              <div className="flex gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">

                <ShieldCheck
                  size={20}
                  className="shrink-0 text-emerald-700"
                />

                <div>

                  <p className="text-sm font-bold text-emerald-800">
                    Merchant Account
                  </p>

                  <p className="mt-1 text-xs leading-5 text-emerald-700">
                    Privileged roles require authorized approval.
                  </p>

                </div>

              </div>

            </>
          )}

          {/* API Error */}
          {error && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <AlertCircle size={19} className="shrink-0" />
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || status === "loading"}
            className="th-auth-submit flex h-14 w-full items-center justify-center gap-3 rounded-xl bg-emerald-700 font-bold text-white shadow-lg shadow-emerald-700/20 transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-70"
          >

            {loading || status === "loading" ? (
              <>
                <LoaderCircle
                  size={21}
                  className="animate-spin"
                />

                {status === "loading"
                  ? "Checking session..."
                  : "Please wait..."}
              </>
            ) : (
              <>
                {isRegister
                  ? "Create Account"
                  : "Sign In"}

                <ArrowRight size={20} />
              </>
            )}

          </button>

        </fieldset>

      </form>

      {/* Login / Registration Switch */}
      <p className="mt-7 text-center text-sm text-slate-500">

        {isRegister
          ? "Already have an account?"
          : "Don't have an account?"}{" "}

        <Link
          href={isRegister ? "/login/" : "/register/"}
          className="font-bold text-emerald-700 hover:underline"
        >
          {isRegister ? "Sign In" : "Create Account"}
        </Link>

      </p>

    </div>
  );
}
