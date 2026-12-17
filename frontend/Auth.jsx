import React, { useState, useEffect } from "react";
import { initializeApp } from "firebase/app";
import {
  getAuth,
  connectAuthEmulator,
  browserLocalPersistence,
  setPersistence,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
} from "firebase/auth";
import { Eye, EyeOff } from "lucide-react";
import { DemoAccess } from "./Demo";

// Tripzy's Firebase Auth flow, scoped to Dejavu and without its Firestore profile.
const env = import.meta.env;
const emulator = env.DEV && !env.VITE_FIREBASE_API_KEY;
const config = emulator
  ? {
      apiKey: "demo-key",
      projectId: "demo-dejavu",
      authDomain: location.host,
      appId: "demo-app",
    }
  : {
      apiKey: env.VITE_FIREBASE_API_KEY,
      authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: env.VITE_FIREBASE_PROJECT_ID,
      appId: env.VITE_FIREBASE_APP_ID,
    };
const auth = Object.values(config).every(Boolean)
  ? getAuth(initializeApp(config))
  : null;
if (emulator)
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
function explain(error) {
  const errors = {
    "auth/invalid-credential": "Check your email and password.",
    "auth/email-already-in-use":
      "This email already has an account. Try signing in.",
    "auth/network-request-failed": emulator
      ? "Start the Firebase Auth emulator and retry."
      : "Check your connection and retry.",
    "auth/unauthorized-domain":
      "Add this domain to Firebase authorized domains.",
  };
  return (
    errors[error.code] ||
    "Authentication failed. Check your credentials and try again."
  );
}
export default function Access({ children }) {
  const [user, setUser] = useState(undefined),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [show, setShow] = useState(false);
  const workspace = location.pathname === "/app",
    signup = location.pathname === "/signup";
  useEffect(() => {
    if (!auth) {
      setUser(null);
      return;
    }
    let unsubscribe;
    let active = true;
    async function restore() {
      try {
        await setPersistence(auth, browserLocalPersistence);
        await getRedirectResult(auth);
      } catch (e) {
        setError(explain(e));
      }
      if (active) unsubscribe = onAuthStateChanged(auth, setUser);
    }
    restore();
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);
  useEffect(() => {
    if (user === undefined) return;
    if (workspace && !user) location.replace("/login");
    if (!workspace && user) location.replace("/app");
  }, [user]);
  async function google() {
    setBusy(true);
    setError("");
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (e) {
      if (e.code === "auth/popup-blocked") {
        try {
          await signInWithRedirect(auth, provider);
        } catch (err) {
          setError(explain(err));
        }
      } else setError(explain(e));
    } finally {
      setBusy(false);
    }
  }
  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const data = new FormData(event.currentTarget);
      const action = signup
        ? createUserWithEmailAndPassword
        : signInWithEmailAndPassword;
      await action(auth, data.get("email").trim(), data.get("password"));
    } catch (e) {
      setError(explain(e));
    } finally {
      setBusy(false);
    }
  }
  if (workspace && user) return children(user, () => signOut(auth));
  if (workspace || user !== null)
    return <p role="status">Checking your session…</p>;
  return (
    <DemoAccess>
      {!auth && (
        <p>
          Account sign-in is unavailable on this deployment. Choose a demo
          account above to continue.
        </p>
      )}
      {auth && (
        <details className="account-form">
          <summary>
            {signup ? "Create an email account" : "Sign in with email"}
          </summary>
          <form onSubmit={submit}>
            {emulator && <p>Local Firebase emulator · Demo accounts only</p>}
            {(emulator || env.VITE_GOOGLE_SIGN_IN === "true") && (
              <button
                className="primary"
                type="button"
                disabled={busy}
                onClick={google}
              >
                Continue with Google
              </button>
            )}
            <label className="field">
              Email
              <input
                name="email"
                type="email"
                autoComplete="email"
                className="tz-input"
                required
              />
            </label>
            <label className="field">
              Password
              <input
                name="password"
                type={show ? "text" : "password"}
                required
                minLength={6}
                className="tz-input"
                autoComplete={signup ? "new-password" : "current-password"}
              />
              <button
                type="button"
                className="eye"
                aria-label={show ? "Hide password" : "Show password"}
                onClick={() => setShow(!show)}
              >
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </label>
            {error && <p role="alert">{error}</p>}
            <button className="primary" disabled={busy}>
              {busy ? "Please wait…" : signup ? "Create account" : "Sign in"}
            </button>
            <p>
              <a href={signup ? "/login" : "/signup"}>
                {signup
                  ? "Already registered? Sign in"
                  : "New to Dejavu AI? Sign up"}
              </a>
            </p>
          </form>
        </details>
      )}
    </DemoAccess>
  );
}
