import React, { useState, useEffect } from "react";
import { initializeApp } from "firebase/app";
import {
  getAuth,
  connectAuthEmulator,
  browserLocalPersistence,
  setPersistence,
  getRedirectResult,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from "firebase/auth";
import { Eye, EyeOff } from "lucide-react";
import { Brand } from "./Home";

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
    "auth/popup-closed-by-user": "Google sign-in was closed.",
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
  async function submit(event, google = false) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (google) {
        const provider = new GoogleAuthProvider();
        try {
          await signInWithPopup(auth, provider);
        } catch (e) {
          if (e.code !== "auth/popup-blocked") throw e;
          await signInWithRedirect(auth, provider);
        }
      } else {
        const data = new FormData(event.currentTarget);
        const action = signup
          ? createUserWithEmailAndPassword
          : signInWithEmailAndPassword;
        await action(auth, data.get("email").trim(), data.get("password"));
      }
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
    <div className="auth">
      <div className="auth-photo">
        <Brand />
        <h2>Carry the lesson forward.</h2>
        <a
          className="credit"
          href="https://commons.wikimedia.org/wiki/File:Jaipur_03-2016_39_Jal_Mahal_-_Water_Palace.jpg"
        >
          Jal Mahal · A.Savin · FAL
        </a>
      </div>
      <form onSubmit={submit}>
        <a href="/">← Back to Dejavu AI</a>
        <h1>{signup ? "Create your account" : "Welcome back"}</h1>
        {emulator && <p>Local Firebase emulator · Demo accounts only</p>}
        {!auth ? (
          <p role="alert">
            Sign-in needs Firebase configuration. Contact the workspace owner.
          </p>
        ) : (
          <>
            <button
              type="button"
              className="google"
              disabled={busy}
              onClick={(e) => submit(e, true)}
            >
              {signup ? "Sign up" : "Continue"} with Google
            </button>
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
          </>
        )}
        <p>
          <a href={signup ? "/login" : "/signup"}>
            {signup
              ? "Already registered? Sign in"
              : "New to Dejavu AI? Sign up"}
          </a>
        </p>
      </form>
    </div>
  );
}
