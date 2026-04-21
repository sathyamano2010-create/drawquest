import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../supabase/config";

export default function Login() {
  const [profiles, setProfiles] = useState([]);
  const [selected, setSelected] = useState(null);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [shake, setShake] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchProfiles();
  }, []);

  const fetchProfiles = async () => {
    setLoading(true);
    const { data: kids, error } = await supabase
      .from("kids")
      .select("*, parents(name, email)");
    if (!error && kids) {
      const parentProfiles = [];
      const kidProfiles = kids.map((kid) => ({
        id: kid.id,
        name: kid.name,
        emoji: kid.avatar,
        label: "Kid",
        color: "#FF6B35",
        bg: "#FFF3EE",
        pin: kid.pin,
        type: "kid",
        parentEmail: kid.parents?.email,
      }));
      setProfiles([...kidProfiles]);
    }
    setLoading(false);
  };

  const handleProfileSelect = (profile) => {
    setSelected(profile);
    setPin("");
    setError("");
  };

  const handlePinPress = (digit) => {
    if (pin.length >= 4) return;
    const newPin = pin + digit;
    setPin(newPin);
    if (newPin.length === 4) {
      setTimeout(() => checkPin(newPin), 200);
    }
  };

  const handleDelete = () => {
    setPin((p) => p.slice(0, -1));
    setError("");
  };

  const checkPin = (enteredPin) => {
    if (enteredPin === selected.pin) {
      localStorage.setItem("activeKid", JSON.stringify(selected));
      navigate("/home");
    } else {
      setError("Wrong PIN! Try again 🙈");
      setShake(true);
      setTimeout(() => {
        setShake(false);
        setPin("");
        setError("");
      }, 1000);
    }
  };

  return (
    <div style={styles.root}>
      <div style={styles.blob1} />
      <div style={styles.blob2} />
      <div style={styles.blob3} />

      <div style={styles.container}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.logoWrapper}>
            <span style={styles.logoEmoji}>✏️</span>
          </div>
          <h1 style={styles.title}>DrawQuest</h1>
          <p style={styles.subtitle}>Your Creative Journey Starts Here!</p>
        </div>

        {!selected ? (
          <div style={styles.profileSection}>
            <p style={styles.chooseText}>Who's drawing today?</p>

            {loading ? (
              <p style={styles.loadingText}>Loading profiles... ⏳</p>
            ) : profiles.length === 0 ? (
              <div style={styles.emptyBox}>
                <p style={styles.emptyText}>No profiles yet!</p>
                <p style={styles.emptySubText}>Parent needs to sign up first</p>
              </div>
            ) : (
              <div style={styles.profileCards}>
                {profiles.map((profile) => (
                  <button
                    key={profile.id}
                    style={{
                      ...styles.profileCard,
                      background: profile.bg,
                      border: `4px solid ${profile.color}`,
                    }}
                    onClick={() => handleProfileSelect(profile)}
                  >
                    <span style={styles.profileEmoji}>{profile.emoji}</span>
                    <span style={{ ...styles.profileName, color: profile.color }}>
                      {profile.name}
                    </span>
                    <span style={styles.profileLabel}>{profile.label}</span>
                  </button>
                ))}
              </div>
            )}

            {/* Parent login button */}
            <button
              style={styles.parentLoginBtn}
              onClick={() => navigate("/parent-login")}
            >
              👨‍👩‍👦 Parent Login
            </button>

            <button style={styles.signupBtn} onClick={() => navigate("/signup")}>
              ✨ New here? Sign Up
            </button>
          </div>
        ) : (
          <div
            style={{
              ...styles.pinSection,
              animation: shake ? "shake 0.4s ease" : "fadeIn 0.3s ease",
            }}
          >
            <button style={styles.backBtn} onClick={() => setSelected(null)}>
              ← Back
            </button>

            <div
              style={{
                ...styles.pinCard,
                borderColor: selected.color,
                background: selected.bg,
              }}
            >
              <span style={styles.pinEmoji}>{selected.emoji}</span>
              <p style={{ ...styles.pinWelcome, color: selected.color }}>
                Hi {selected.name}! 👋
              </p>
              <p style={styles.pinInstruction}>Enter your 4-digit PIN</p>

              <div style={styles.pinDots}>
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    style={{
                      ...styles.dot,
                      background: i < pin.length ? selected.color : "transparent",
                      borderColor: selected.color,
                      transform: i < pin.length ? "scale(1.2)" : "scale(1)",
                    }}
                  />
                ))}
              </div>

              {error && <p style={styles.errorText}>{error}</p>}

              <div style={styles.numPad}>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                  <button
                    key={num}
                    style={{
                      ...styles.numBtn,
                      borderColor: selected.color,
                      color: selected.color,
                    }}
                    onClick={() => handlePinPress(String(num))}
                  >
                    {num}
                  </button>
                ))}
                <div style={styles.numBtnEmpty} />
                <button
                  style={{
                    ...styles.numBtn,
                    borderColor: selected.color,
                    color: selected.color,
                  }}
                  onClick={() => handlePinPress("0")}
                >
                  0
                </button>
                <button
                  style={{
                    ...styles.numBtn,
                    borderColor: "#ccc",
                    color: "#999",
                    fontSize: "1.2rem",
                  }}
                  onClick={handleDelete}
                >
                  ⌫
                </button>
              </div>
            </div>
          </div>
        )}

        <p style={styles.footer}>🌟 100 Drawing Challenges Await You!</p>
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
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-12px); }
          40% { transform: translateX(12px); }
          60% { transform: translateX(-8px); }
          80% { transform: translateX(8px); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.08); }
        }
        button { transition: transform 0.15s ease, box-shadow 0.15s ease; }
        button:hover { transform: scale(1.06) !important; box-shadow: 0 8px 24px rgba(0,0,0,0.15) !important; }
        button:active { transform: scale(0.96) !important; }
      `}</style>
    </div>
  );
}

const styles = {
  root: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "'Nunito', sans-serif",
    position: "relative",
    overflow: "hidden",
  },
  blob1: {
    position: "absolute", width: "400px", height: "400px",
    borderRadius: "50%", background: "rgba(255,255,255,0.08)",
    top: "-100px", left: "-100px",
    animation: "float 6s ease-in-out infinite",
  },
  blob2: {
    position: "absolute", width: "300px", height: "300px",
    borderRadius: "50%", background: "rgba(255,255,255,0.06)",
    bottom: "-80px", right: "-80px",
    animation: "float2 8s ease-in-out infinite",
  },
  blob3: {
    position: "absolute", width: "200px", height: "200px",
    borderRadius: "50%", background: "rgba(255,255,255,0.05)",
    top: "40%", right: "10%",
    animation: "float 10s ease-in-out infinite",
  },
  container: {
    position: "relative", zIndex: 10,
    display: "flex", flexDirection: "column",
    alignItems: "center", gap: "2rem",
    padding: "2rem", width: "100%", maxWidth: "800px",
  },
  header: { textAlign: "center", animation: "fadeIn 0.6s ease" },
  logoWrapper: {
    width: "90px", height: "90px", borderRadius: "50%",
    background: "white", display: "flex",
    alignItems: "center", justifyContent: "center",
    margin: "0 auto 1rem",
    boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
    animation: "pulse 3s ease-in-out infinite",
  },
  logoEmoji: { fontSize: "2.5rem" },
  title: {
    fontFamily: "'Fredoka One', cursive",
    fontSize: "clamp(2.5rem, 6vw, 4rem)",
    color: "white", margin: "0", letterSpacing: "2px",
    textShadow: "0 4px 20px rgba(0,0,0,0.3)",
  },
  subtitle: {
    color: "rgba(255,255,255,0.85)",
    fontSize: "clamp(1rem, 2.5vw, 1.3rem)",
    margin: "0.5rem 0 0", fontWeight: "600",
  },
  profileSection: { textAlign: "center", animation: "fadeIn 0.5s ease", width: "100%" },
  chooseText: {
    color: "white", fontSize: "clamp(1.2rem, 3vw, 1.6rem)",
    fontWeight: "700", marginBottom: "1.5rem",
  },
  loadingText: { color: "white", fontSize: "1.2rem", fontWeight: "600" },
  emptyBox: {
    background: "rgba(255,255,255,0.15)",
    borderRadius: "20px", padding: "2rem",
    marginBottom: "1.5rem",
  },
  emptyText: { color: "white", fontSize: "1.3rem", fontWeight: "700" },
  emptySubText: { color: "rgba(255,255,255,0.8)", fontSize: "1rem", marginTop: "0.5rem" },
  profileCards: { display: "flex", gap: "2rem", justifyContent: "center", flexWrap: "wrap", marginBottom: "1.5rem" },
  profileCard: {
    display: "flex", flexDirection: "column",
    alignItems: "center", gap: "0.6rem",
    padding: "2rem 3rem", borderRadius: "24px",
    cursor: "pointer", boxShadow: "0 8px 32px rgba(0,0,0,0.15)",
    minWidth: "180px",
  },
  profileEmoji: { fontSize: "4rem" },
  profileName: { fontFamily: "'Fredoka One', cursive", fontSize: "1.8rem" },
  profileLabel: { fontSize: "0.9rem", color: "#888", fontWeight: "600" },
  parentLoginBtn: {
    display: "block", margin: "0 auto 1rem",
    background: "rgba(255,255,255,0.2)",
    border: "2px solid rgba(255,255,255,0.5)",
    color: "white", padding: "0.8rem 2rem",
    borderRadius: "20px", cursor: "pointer",
    fontSize: "1rem", fontFamily: "'Nunito', sans-serif", fontWeight: "700",
  },
  signupBtn: {
    display: "block", margin: "0 auto",
    background: "white",
    border: "none",
    color: "#764ba2", padding: "0.8rem 2rem",
    borderRadius: "20px", cursor: "pointer",
    fontSize: "1rem", fontFamily: "'Nunito', sans-serif", fontWeight: "800",
    boxShadow: "0 4px 16px rgba(0,0,0,0.15)",
  },
  pinSection: {
    display: "flex", flexDirection: "column",
    alignItems: "center", gap: "1rem",
    width: "100%", maxWidth: "400px",
  },
  backBtn: {
    alignSelf: "flex-start",
    background: "rgba(255,255,255,0.2)",
    border: "2px solid rgba(255,255,255,0.4)",
    color: "white", padding: "0.5rem 1.2rem",
    borderRadius: "20px", cursor: "pointer",
    fontSize: "1rem", fontFamily: "'Nunito', sans-serif", fontWeight: "700",
  },
  pinCard: {
    borderRadius: "28px", padding: "2rem",
    display: "flex", flexDirection: "column",
    alignItems: "center", gap: "1rem", width: "100%",
    boxShadow: "0 16px 48px rgba(0,0,0,0.2)", border: "4px solid",
  },
  pinEmoji: { fontSize: "3.5rem" },
  pinWelcome: { fontFamily: "'Fredoka One', cursive", fontSize: "1.8rem", margin: 0 },
  pinInstruction: { color: "#888", fontSize: "1rem", fontWeight: "600", margin: 0 },
  pinDots: { display: "flex", gap: "1rem", margin: "0.5rem 0" },
  dot: {
    width: "18px", height: "18px", borderRadius: "50%",
    border: "3px solid", transition: "all 0.2s ease",
  },
  errorText: { color: "#e74c3c", fontWeight: "700", fontSize: "1rem", margin: 0 },
  numPad: {
    display: "grid", gridTemplateColumns: "repeat(3, 1fr)",
    gap: "0.8rem", width: "100%", maxWidth: "280px",
  },
  numBtn: {
    padding: "1rem", fontSize: "1.5rem",
    fontFamily: "'Fredoka One', cursive", fontWeight: "700",
    border: "3px solid", borderRadius: "16px",
    background: "white", cursor: "pointer",
    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
  },
  numBtnEmpty: { padding: "1rem" },
  footer: { color: "rgba(255,255,255,0.8)", fontSize: "1.1rem", fontWeight: "700", textAlign: "center" },
};