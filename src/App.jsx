import { useEffect, useState } from "react";
import { supabase } from "./lib/superbase";
import Auth from "./components/Auth";
import Dashboard from "./Dashboard";
import StudentDashboard from "./StudentDashboard";
import "./App.css";

export default function App() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState("");

  // Listen for authentication changes
  useEffect(() => {
    let mounted = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) {
        setSession(session);
      }
    });

    supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted) return;

      if (error) {
        setProfileError(error.message);
      }

      setSession(data?.session ?? null);
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Load profile only when the logged-in user changes
  const userId = session?.user?.id;

  useEffect(() => {
    let mounted = true;

    async function loadProfile() {
      setProfileError("");

      if (!userId) {
        setProfile(null);
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, role, account_status, created_at")
        .eq("id", userId)
        .single();
      if (!mounted) return;

      if (error) {
        setProfileError(
          "Unable to load your profile. Please refresh or contact the administrator.",
        );
      } else {
        setProfile(data);
      }
    }

    loadProfile();

    return () => {
      mounted = false;
    };
  }, [userId]);

  async function handleSignOut() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setProfileError(error.message);
    }
  }

  if (loading) {
    return <div className="app-loading">Loading StudyRoom...</div>;
  }

  if (!session) {
    return <Auth />;
  }

  if (profileError) {
    return (
      <div className="app-loading">
        <p>{profileError}</p>
        <button onClick={handleSignOut}>Sign out</button>
      </div>
    );
  }

  if (!profile || profile.id !== userId) {
    return <div className="app-loading">Loading your profile...</div>;
  }

  if (profile.role === "admin") {
    return <Dashboard profile={profile} onSignOut={handleSignOut} />;
  }

  if (profile.account_status === "pending") {
    return (
      <div className="app-loading">
        <h2>Approval Pending</h2>
        <p>
          Your account is awaiting administrator approval. You will be able to
          book seats once approved.
        </p>
        <button onClick={handleSignOut}>Sign out</button>
      </div>
    );
  }

  if (profile.account_status === "blocked") {
    return (
      <div className="app-loading">
        <h2>Account Restricted</h2>
        <p>
          Your account has been restricted. Please contact the administrator.
        </p>
        <button onClick={handleSignOut}>Sign out</button>
      </div>
    );
  }

  return <StudentDashboard profile={profile} onSignOut={handleSignOut} />;
}
