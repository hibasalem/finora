import "./App.css";
import { useEffect, useRef, useState } from "react";
import { Show, SignIn, UserButton, useAuth, useUser } from "@clerk/react";
import StockList from "./components/StockList.jsx";

// How long to keep the loader up while switching between signed-in and signed-out views.
const TRANSITION_MS = 700;

function Loader({ message }) {
  return (
    <div className="loader" role="status" aria-live="polite">
      <div className="spinner" />
      <p>{message}</p>
    </div>
  );
}

function App() {
  const { isLoaded, isSignedIn } = useAuth();
  const { user } = useUser();
  const [transition, setTransition] = useState(null);
  const prevSignedIn = useRef(isSignedIn);

  // Show a loader briefly whenever the auth state flips (login or logout).
  useEffect(() => {
    if (!isLoaded) return;
    const prev = prevSignedIn.current;
    prevSignedIn.current = isSignedIn;
    if (prev === undefined || prev === isSignedIn) return;

    setTransition(isSignedIn ? "Signing you in…" : "Signing you out…");
    const timer = setTimeout(() => setTransition(null), TRANSITION_MS);
    return () => clearTimeout(timer);
  }, [isLoaded, isSignedIn]);

  let content;
  if (!isLoaded) {
    content = <Loader message="Loading…" />;
  } else if (transition) {
    content = <Loader message={transition} />;
  } else if (isSignedIn && !user) {
    content = <Loader message="Loading your account…" />;
  } else {
    content = (
      <>
        <Show when="signed-out">
          <div className="auth-wrapper">
            <SignIn />
          </div>
        </Show>
        <Show when="signed-in">
          <div className="user-header">
            <UserButton />
            <p>Welcome, {user?.fullName || user?.firstName || user?.username}</p>
          </div>
          <StockList userId={user?.id} />
        </Show>
      </>
    );
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Finora - Stock Tracker</h1>
        <p>Track your stock performance in real-time</p>
      </header>

      {content}
    </div>
  );
}

export default App;
