import type { Profile } from "./types";
import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { readSession } from "./session";
import AppBar from "./components/AppBar";
import AuthForm from "./components/AuthForm";
import Home from "./components/Home";

export default function App() {
  const [user, setUser] = useState(readSession);
  function logout() {
    localStorage.removeItem("profile");
    setUser(null);
  }
  function login(profile: Profile) {
    localStorage.setItem("profile", JSON.stringify(profile));
    setUser(readSession());
  }
  useEffect(() => {
    const sync = () => setUser(readSession());
    const timer = user && setTimeout(logout, user.expires - Date.now());
    window.addEventListener("storage", sync);
    window.addEventListener("session-expired", logout);
    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener("storage", sync);
      window.removeEventListener("session-expired", logout);
    };
  }, [user]);
  return (
    <BrowserRouter>
      <AppBar user={user} logout={logout} />
      <main>
        <Routes>
          <Route path="/" element={<Home key={user?.id} user={user} />} />
          <Route
            path="/authform"
            element={
              user ? <Navigate to="/" replace /> : <AuthForm login={login} />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer>Instaverse · {new Date().getFullYear()}</footer>
    </BrowserRouter>
  );
}
