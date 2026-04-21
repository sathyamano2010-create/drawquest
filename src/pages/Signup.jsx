import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../supabase/config";

const avatars = ["🎨", "🦁", "🐯", "🦊", "🐼", "🐸", "🦋", "🚀", "⭐", "🌈"];

export default function Signup() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Parent details
  const [parentName, setParentName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Kid details
  const [kidName, setKidName] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState("🎨");
  const [kidPin, setKidPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");

  const handleParentSignup = async () => {
    if (!parentName || !email || !password) {
      setError("Please fill all fields!");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters!");
      return;
    }
    setLoading(true);
    setError("");

    const { data, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    const { error: dbError } = await supabase.from("parents").insert({
      id: data.user.id,
      name: parentName,
      email: email,
    });

    if (dbError) {
      setError(dbError.message);
      setLoading(false);
      return;
    }

    setLoading(false);
    setStep(2);
  };

  const handleKidSignup = async () => {
    if (!kidName) {
      setError("Please enter kid's name!");
      return;
    }
    if (kidPin.length !== 4) {
      setError("PIN must be 4 digits!");
      return;
    }
    if (kidPin !== confirmPin) {
      setError("PINs do not match!");
      return;
    }
    setLoading(true);
    setError("");

    const { data: { user } } = await supabase.auth.getUser();

    const { error: kidError } = await supabase.from("kids").insert({
      parent_id: user.id,
      name: kidName,
      avatar: selectedAvatar,
      pin: kidPin,
    });

    if (kidError) {
      setError(kidError.message);
      setLoading(false);
      return;
    }

    setLoading(false);
    setStep(3);
  };

  return (
    <div style={styles.root}>
      <div style={styles.blob1} />
      <div style={styles.blob2} />

      <div style={styles.container}>
        <div style={styles.header}>
          <span style={styles.logoEmoji}>✏️</span>
          <h1 style={styles.title}>DrawQuest</h1>
        </div>

        {/* Step indicators */}
        <div style={styles.steps}>
          {[1, 2, 3].map((s) => (
            <div key={s} style={styles.stepRow}>
              <div style={{
                ...styles.stepDot,
                background: step >= s ? "#FF6B35" : "rgba(255,255,255,0.3)",
                transform: step === s ? "scale(1.3)" : "scale(1)",
              }}>
                {step > s ? "✓" : s}
              </div>
              {s < 3 && <div style={{
                ...styles.stepLine,
                background: step > s ? "#FF6B35" : "rgba(255,255,255,0.3)",
              }} />}
            </div>
          ))}
        </div>

        <div style={styles.card}>
          {/* Step 1 - Parent Details */}
          {step === 1 && (
            <div style={styles.formSection}>
              <h2 style={styles.cardTitle}>👨‍👩‍👦 Parent Account</h2>
              <p style={styles.cardSubtitle}>Create your parent account first</p>

              <input
                style={styles.input}
                placeholder="Your Name (e.g. Sakthi)"
                value={parentName}
                onChange={(e) => setParentName(e.target.value)}
              />
              <input
                style={styles.input}
                placeholder="Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <input
                style={styles.input}
                placeholder="Password (min 6 characters)"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              {error && <p style={styles.errorText}>⚠️ {error}</p>}

              <button
                style={styles.primaryBtn}
                onClick={handleParentSignup}
                disabled={loading}
              >
                {loading ? "Creating Account..." : "Continue →"}
              </button>

              <button style={styles.linkBtn} onClick={() => navigate("/")}>
                Already have an account? Login
              </button>
            </div>
          )}

          {/* Step 2 - Kid Details */}
          {step === 2 && (
            <div style={styles.formSection}>
              <h2 style={styles.cardTitle}>🎨 Kid's Profile</h2>
              <p style={styles.cardSubtitle}>Set up your child's drawing profile</p>

              <input
                style={styles.input}
                placeholder="Kid's Name (e.g. Yugan)"
                value={kidName}
                onChange={(e) => setKidName(e.target.value)}
              />

              <p style={styles.avatarLabel}>Choose an Avatar</p>
              <div style={styles.avatarGrid}>
                {avatars.map((av) => (
                  <button
                    key={av}
                    style={{
                      ...styles.avatarBtn,
                      border: selectedAvatar === av
                        ? "3px solid #FF6B35"
                        : "3px solid transparent",
                      background: selectedAvatar === av
                        ? "#FFF3EE"
                        : "#f5f5f5",
                    }}
                    onClick={() => setSelectedAvatar(av)}
                  >
                    {av}
                  </button>
                ))}
              </div>

              <input
                style={styles.input}
                placeholder="Create 4-digit PIN for kid"
                type="password"
                maxLength={4}
                value={kidPin}
                onChange={(e) => setKidPin(e.target.value.replace(/\D/g, ""))}
              />
              <input
                style={styles.input}
                placeholder="Confirm 4-digit PIN"
                type="password"
                maxLength={4}
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ""))}
              />

              {error && <p style={styles.errorText}>⚠️ {error}</p>}

              <button
                style={styles.primaryBtn}
                onClick={handleKidSignup}
                disabled={loading}
              >
                {loading ? "Saving..." : "Create Profile →"}
              </button>
            </div>
          )}

          {/* Step 3 - Success */}
          {step === 3 && (
            <div style={{ ...styles.formSection, alignItems: "center", textAlign: "center" }}>
              <span style={{ fontSize: "5rem" }}>🎉</span>
              <h2 style={styles.cardTitle}>All Set!</h2>
              <p style={styles.cardSubtitle}>
                Welcome to DrawQuest! {kidName} is ready to start drawing!
              </p>
              <div style={styles.successBox}>
                <p style={styles.successText}>✅ Parent account created</p>
                <p style={styles.successText}>✅ {kidName}'s profile created</p>
                <p style={styles.successText}>✅ 100 tasks unlocked and waiting!</p>
              </div>
              <button
                style={styles.primaryBtn}
                onClick={() => navigate("/")}
              >
                🚀 Go to Login
              </button>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fredoka+One&family=Nunito:wght@400;600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-30px); }
        }
        @keyframes float2 {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(20px); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        input:focus { outline: none; border-color: #FF6B35 !important; }
        button { transition: transform 0.15s ease; cursor: pointer; }
        button:hover { transform: scale(1.04) !important; }
        button:active { transform: scale(0.97) !important; }
      `}</style>
    </div>
  );
}

const styles = {
  root: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontFamily: "'Nunito', sans-serif",
    position: "relative", overflow: "hidden", padding: "2rem",
  },
  blob1: {
    position: "absolute", width: "400px", height: "400px",
    borderRadius: "50%", background: "rgba(255,255,255,0.08)",
    top: "-100px", left: "-100px", animation: "float 6s ease-in-out infinite",
  },
  blob2: {
    position: "absolute", width: "300px", height: "300px",
    borderRadius: "50%", background: "rgba(255,255,255,0.06)",
    bottom: "-80px", right: "-80px", animation: "float2 8s ease-in-out infinite",
  },
  container: {
    position: "relative", zIndex: 10,
    display: "flex", flexDirection: "column",
    alignItems: "center", gap: "1.5rem",
    width: "100%", maxWidth: "480px",
  },
  header: { textAlign: "center", display: "flex", alignItems: "center", gap: "1rem" },
  logoEmoji: { fontSize: "2.5rem" },
  title: {
    fontFamily: "'Fredoka One', cursive",
    fontSize: "2.5rem", color: "white",
    textShadow: "0 4px 20px rgba(0,0,0,0.3)",
  },
  steps: { display: "flex", alignItems: "center", gap: "0" },
  stepRow: { display: "flex", alignItems: "center" },
  stepDot: {
    width: "36px", height: "36px", borderRadius: "50%",
    display: "flex", alignItems: "center", justifyContent: "center",
    color: "white", fontWeight: "800", fontSize: "1rem",
    transition: "all 0.3s ease",
  },
  stepLine: { width: "60px", height: "3px", transition: "all 0.3s ease" },
  card: {
    background: "white", borderRadius: "28px",
    padding: "2rem", width: "100%",
    boxShadow: "0 16px 48px rgba(0,0,0,0.2)",
    animation: "fadeIn 0.4s ease",
  },
  formSection: { display: "flex", flexDirection: "column", gap: "1rem" },
  cardTitle: {
    fontFamily: "'Fredoka One', cursive",
    fontSize: "1.8rem", color: "#333", margin: 0,
  },
  cardSubtitle: { color: "#888", fontSize: "0.95rem", fontWeight: "600" },
  input: {
    padding: "0.9rem 1.2rem", borderRadius: "14px",
    border: "2px solid #eee", fontSize: "1rem",
    fontFamily: "'Nunito', sans-serif", fontWeight: "600",
    color: "#333", transition: "border-color 0.2s ease",
  },
  avatarLabel: { fontWeight: "700", color: "#555", fontSize: "0.95rem" },
  avatarGrid: {
    display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "0.5rem",
  },
  avatarBtn: {
    fontSize: "1.8rem", padding: "0.4rem",
    borderRadius: "12px", transition: "all 0.2s ease",
  },
  errorText: { color: "#e74c3c", fontWeight: "700", fontSize: "0.95rem" },
  primaryBtn: {
    background: "linear-gradient(135deg, #FF6B35, #f093fb)",
    color: "white", border: "none",
    padding: "1rem", borderRadius: "16px",
    fontSize: "1.1rem", fontFamily: "'Nunito', sans-serif",
    fontWeight: "800", boxShadow: "0 4px 16px rgba(255,107,53,0.4)",
    marginTop: "0.5rem",
  },
  linkBtn: {
    background: "none", border: "none",
    color: "#888", fontSize: "0.95rem",
    fontFamily: "'Nunito', sans-serif", fontWeight: "600",
    textDecoration: "underline", padding: "0",
  },
  successBox: {
    background: "#f0fff4", borderRadius: "16px",
    padding: "1.2rem", width: "100%",
    display: "flex", flexDirection: "column", gap: "0.6rem",
  },
  successText: { color: "#27ae60", fontWeight: "700", fontSize: "1rem" },
};