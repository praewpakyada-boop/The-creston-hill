import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "@/context/AuthContext";
import { LogoMark } from "@/components/Logo";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function AuthCallback() {
  const hasProcessed = useRef(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { setUser } = useAuth();

  useEffect(() => {
    if (hasProcessed.current) return;
    hasProcessed.current = true;
    const sessionId = location.hash.split("session_id=")[1]?.split("&")[0];
    axios
      .post(`${API}/auth/google/session`, {}, { headers: { "X-Session-ID": sessionId }, withCredentials: true })
      .then((r) => {
        setUser(r.data);
        navigate("/private", { replace: true, state: { user: r.data } });
      })
      .catch(() => navigate("/login", { replace: true }));
  }, [location, navigate, setUser]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream" data-testid="auth-callback">
      <LogoMark className="h-12 w-auto animate-pulse text-ink" />
      <p className="overline mt-6">The Creston Hill</p>
    </div>
  );
}
