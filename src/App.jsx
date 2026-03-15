import { useState, useEffect, useCallback, useRef } from "react";

const FONT_URL =
  "https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Figtree:wght@400;500;600;700;800&display=swap";

const MUSCLE_COLORS = {
  Chest: "#FF4D6D",
  Quads: "#00F5D4",
  Lats: "#845EF7",
  "Front delts": "#FF922B",
  "Side delts": "#FFD43B",
  "Rear delts": "#51CF66",
  Biceps: "#4DABF7",
  Hamstrings: "#F783AC",
  Calves: "#A9E34B",
};

const DEFAULT_MUSCLES = [
  "Chest", "Quads", "Lats", "Front delts", "Side delts", "Rear delts", "Biceps", "Hamstrings", "Calves",
];
const MIN_GOAL = 15;
const MAX_GOAL = 20;

const COLOR_POOL = [
  "#FF6B9D", "#C77DFF", "#48CAE4", "#06D6A0", "#FFB703", "#FB8500", "#EF233C", "#80ED99",
  "#FF9F1C", "#2EC4B6", "#E71D36", "#FF9F43",
];

function getColorForMuscle(name) {
  if (MUSCLE_COLORS[name]) return MUSCLE_COLORS[name];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return COLOR_POOL[Math.abs(hash) % COLOR_POOL.length];
}

function getMondayOfWeek(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function getWeekKey(date = new Date()) {
  return getMondayOfWeek(date).toISOString().split("T")[0];
}

function getWeekRange(date = new Date()) {
  const monday = getMondayOfWeek(date);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  const fmt = (d) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  return { monday: fmt(monday), sunday: fmt(sunday) };
}

function CircularProgress({ value, color, size = 76, sw = 7 }) {
  const r = (size - sw * 2) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(value, MAX_GOAL) / MAX_GOAL;
  const offset = circ * (1 - pct);
  const ringColor =
    value >= MIN_GOAL ? "#00FF9D" : value >= 10 ? "#FFB703" : color;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      style={{ transform: "rotate(-90deg)", display: "block" }}
    >
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={sw} />
      <circle
        cx={size / 2} cy={size / 2} r={r} fill="none"
        stroke={ringColor} strokeWidth={sw}
        strokeDasharray={circ} strokeDashoffset={offset}
        strokeLinecap="round"
        style={{
          transition: "stroke-dashoffset 0.45s cubic-bezier(0.4,0,0.2,1), stroke 0.3s ease",
          filter: value >= MIN_GOAL ? `drop-shadow(0 0 5px ${ringColor}bb)` : "none",
        }}
      />
      {value > MAX_GOAL && (
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke="#FFD700" strokeWidth={sw}
          strokeDasharray={`${Math.min(((value - MAX_GOAL) / MAX_GOAL) * circ, circ)} ${circ}`}
          strokeDashoffset={0}
          strokeLinecap="round"
          style={{ opacity: 0.7 }}
        />
      )}
    </svg>
  );
}

function MuscleCard({ name, sets, onAdd, onRemove, celebrating, isCustom, onDelete }) {
  const color = getColorForMuscle(name);
  const onTarget = sets >= MIN_GOAL;
  const over = sets > MAX_GOAL;
  const [tap, setTap] = useState(null);

  const statusText = over
    ? `+${sets - MAX_GOAL} over`
    : onTarget
      ? sets === MAX_GOAL ? "Perfect!" : `${MAX_GOAL - sets} more optional`
      : `${MIN_GOAL - sets} to go`;

  const statusColor = over ? "#FFD700" : onTarget ? "#00FF9D" : "rgba(255,255,255,0.28)";

  return (
    <div
      style={{
        background: celebrating
          ? "rgba(0,255,157,0.06)"
          : "rgba(255,255,255,0.034)",
        border: `1px solid ${onTarget ? `${color}35` : "rgba(255,255,255,0.07)"}`,
        borderRadius: "20px",
        padding: "16px 14px 12px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "5px",
        position: "relative",
        overflow: "hidden",
        transform: celebrating ? "scale(1.04)" : "scale(1)",
        transition:
          "transform 0.35s cubic-bezier(0.34,1.56,0.64,1), border-color 0.4s, background 0.4s",
      }}
    >
      {onTarget && (
        <div style={{
          position: "absolute", top: 0, left: "20%", right: "20%", height: "1px",
          background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
        }} />
      )}
      {isCustom && (
        <button
          onClick={onDelete}
          style={{
            position: "absolute", top: 7, right: 7,
            width: 22, height: 22, borderRadius: "50%",
            background: "rgba(255,255,255,0.08)", border: "none",
            color: "rgba(255,255,255,0.4)", fontSize: 13,
            cursor: "pointer", display: "flex", alignItems: "center",
            justifyContent: "center", lineHeight: 1, zIndex: 10,
          }}
        >×</button>
      )}

      {/* Ring */}
      <div style={{ position: "relative" }}>
        <CircularProgress value={sets} color={color} size={76} sw={7} />
        <div style={{
          position: "absolute", inset: 0, display: "flex",
          flexDirection: "column", alignItems: "center", justifyContent: "center",
        }}>
          <span style={{
            fontFamily: "'Bebas Neue', cursive",
            fontSize: "28px", lineHeight: 1,
            color: onTarget ? "#00FF9D" : "#fff",
            transition: "color 0.3s",
          }}>{sets}</span>
          {onTarget && <span style={{ fontSize: "10px", color: "#00FF9D", lineHeight: 1 }}>✓</span>}
        </div>
      </div>

      {/* Name */}
      <div style={{
        fontWeight: 700, fontSize: "11.5px",
        letterSpacing: "0.6px", textTransform: "uppercase",
        color: onTarget ? "#fff" : "rgba(255,255,255,0.55)",
        textAlign: "center", lineHeight: 1.2, transition: "color 0.3s",
      }}>{name}</div>

      {/* Status */}
      <div style={{ fontSize: "10px", color: statusColor, fontWeight: 600, transition: "color 0.3s" }}>
        {statusText}
      </div>

      {/* Mini bar */}
      <div style={{
        width: "100%", height: "3px",
        background: "rgba(255,255,255,0.07)", borderRadius: "2px",
        overflow: "hidden", margin: "2px 0",
      }}>
        <div style={{
          height: "100%",
          width: `${Math.min((sets / MAX_GOAL) * 100, 100)}%`,
          background: onTarget
            ? "linear-gradient(90deg,#00FF9D,#00B4D8)"
            : sets >= 10
              ? `linear-gradient(90deg,#FFB703,${color})`
              : color,
          borderRadius: "2px",
          transition: "width 0.45s cubic-bezier(0.4,0,0.2,1)",
        }} />
      </div>

      {/* Buttons */}
      <div style={{ display: "flex", width: "100%", gap: "6px", marginTop: "4px" }}>
        <button
          onPointerDown={() => setTap("m")} onPointerUp={() => setTap(null)} onPointerLeave={() => setTap(null)}
          onClick={onRemove}
          style={{
            width: 36, height: 36,
            background: tap === "m" ? "rgba(255,255,255,0.14)" : "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.09)",
            borderRadius: 10, color: "rgba(255,255,255,0.5)",
            fontSize: 22, fontWeight: 300, cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            flexShrink: 0, transition: "background 0.1s", lineHeight: 1,
          }}
        >−</button>

        <button
          onPointerDown={() => setTap("1")} onPointerUp={() => setTap(null)} onPointerLeave={() => setTap(null)}
          onClick={() => onAdd(1)}
          style={{
            flex: 1, height: 36,
            background: tap === "1"
              ? onTarget ? "rgba(0,255,157,0.35)" : `${color}50`
              : onTarget ? "rgba(0,255,157,0.13)" : `${color}1E`,
            border: `1px solid ${onTarget ? "rgba(0,255,157,0.28)" : `${color}42`}`,
            borderRadius: 10,
            color: onTarget ? "#00FF9D" : color,
            fontSize: 13, fontWeight: 700, cursor: "pointer",
            letterSpacing: "0.5px", transition: "background 0.1s",
          }}
        >+1 SET</button>

        <button
          onPointerDown={() => setTap("3")} onPointerUp={() => setTap(null)} onPointerLeave={() => setTap(null)}
          onClick={() => onAdd(3)}
          style={{
            width: 42, height: 36,
            background: tap === "3" ? "rgba(255,255,255,0.13)" : "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 10, color: "rgba(255,255,255,0.42)",
            fontSize: 11, fontWeight: 700, cursor: "pointer", transition: "background 0.1s",
          }}
        >+3</button>
      </div>
    </div>
  );
}

// ─── Storage helpers ──────────────────────────────────────────────
function loadStorage() {
  try {
    const r = localStorage.getItem("strengthTracker_v2");
    return r ? JSON.parse(r) : null;
  } catch { return null; }
}
function saveStorage(data) {
  try { localStorage.setItem("strengthTracker_v2", JSON.stringify(data)); } catch { }
}

// ─── Main App ─────────────────────────────────────────────────────
export default function App() {
  const [weekKey] = useState(getWeekKey());
  const [sets, setSets] = useState({});
  const [customMuscles, setCustomMuscles] = useState([]);
  const [celebrating, setCelebrating] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [newMuscle, setNewMuscle] = useState("");
  const [inputError, setInputError] = useState("");
  const [loaded, setLoaded] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    const data = loadStorage();
    if (data) {
      if (data.weekKey === getWeekKey()) {
        setSets(data.sets || {});
        setCustomMuscles(data.customMuscles || []);
      } else {
        setCustomMuscles(data.customMuscles || []);
      }
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    saveStorage({ weekKey, sets, customMuscles });
  }, [sets, customMuscles, weekKey, loaded]);

  const allMuscles = [...DEFAULT_MUSCLES, ...customMuscles];

  const handleAdd = useCallback((muscle, amount) => {
    setSets((prev) => {
      const cur = prev[muscle] || 0;
      const nxt = cur + amount;
      if (cur < MIN_GOAL && nxt >= MIN_GOAL) {
        setCelebrating(muscle);
        setTimeout(() => setCelebrating(null), 700);
      }
      return { ...prev, [muscle]: Math.max(0, nxt) };
    });
  }, []);

  const handleRemove = useCallback((muscle) => {
    setSets((prev) => ({ ...prev, [muscle]: Math.max(0, (prev[muscle] || 0) - 1) }));
  }, []);

  const handleAddMuscle = () => {
    const trimmed = newMuscle.trim();
    if (!trimmed) { setInputError("Enter a name"); return; }
    if (allMuscles.map((m) => m.toLowerCase()).includes(trimmed.toLowerCase())) {
      setInputError("Already exists");
      return;
    }
    setCustomMuscles((prev) => [...prev, trimmed]);
    setNewMuscle("");
    setInputError("");
    setShowModal(false);
  };

  const handleDeleteCustom = (muscle) => {
    setCustomMuscles((prev) => prev.filter((m) => m !== muscle));
    setSets((prev) => { const n = { ...prev }; delete n[muscle]; return n; });
  };

  const onTarget = allMuscles.filter((m) => (sets[m] || 0) >= MIN_GOAL).length;
  const totalSets = Object.values(sets).reduce((a, b) => a + b, 0);
  const { monday, sunday } = getWeekRange();
  const pct = allMuscles.length > 0 ? (onTarget / allMuscles.length) * 100 : 0;
  const allDone = onTarget === allMuscles.length && allMuscles.length > 0;

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js')
        .then(registration => {
          registration.addEventListener('updatefound', () => {
            const newWorker = registration.installing;
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                // New content is available, notify user
                if (confirm('New version available! Would you like to update?')) {
                  window.location.reload();
                }
              }
            });
          });
        })
        .catch(error => console.log('Service worker registration failed:', error));
    }
  }, []);

  return (
    <>
      <style>{`
        @import url('${FONT_URL}');
        *{box-sizing:border-box;-webkit-tap-highlight-color:transparent;margin:0;padding:0;}
        body{background:#08090F;overscroll-behavior:none;}
        ::-webkit-scrollbar{display:none;}
        input::placeholder{color:rgba(255,255,255,0.22);}
        input:focus{outline:none;}
        @keyframes slideUp{from{opacity:0;transform:translateY(20px);}to{opacity:1;transform:translateY(0);}}
        @keyframes sheetUp{from{opacity:0;transform:translateY(40px);}to{opacity:1;transform:translateY(0);}}
        @keyframes fadeIn{from{opacity:0;}to{opacity:1;}}
        @keyframes pop{0%{transform:scale(0.85);}60%{transform:scale(1.04);}100%{transform:scale(1);}}
        .card-anim{animation:slideUp 0.35s cubic-bezier(0.4,0,0.2,1) both;}
        .sheet-anim{animation:sheetUp 0.32s cubic-bezier(0.34,1.4,0.64,1) both;}
        .overlay-anim{animation:fadeIn 0.2s ease both;}
        .legend-dot{border-radius:50%;width:8px;height:8px;flex-shrink:0;}
      `}</style>

      <div style={{
        position: "relative",
        minHeight: "100vh",
        background: "#08090F",
        color: "#fff",
        fontFamily: "'Figtree', sans-serif",
      }}>
        {/* Ambient bg blobs */}
        <div style={{
          position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0,
          background: "radial-gradient(ellipse 60% 40% at 25% 15%, rgba(132,94,247,0.05) 0%, transparent 70%), radial-gradient(ellipse 50% 35% at 75% 80%, rgba(0,245,212,0.04) 0%, transparent 70%)",
        }} />

        {/* ── HEADER ── */}
        <div style={{
          position: "sticky", top: 0, zIndex: 50,
          background: "rgba(8,9,15,0.88)",
          backdropFilter: "blur(18px)", WebkitBackdropFilter: "blur(18px)",
          borderBottom: "1px solid rgba(255,255,255,0.055)",
          padding: "16px 16px 14px",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
            <div>
              <div style={{
                fontFamily: "'Bebas Neue', cursive",
                fontSize: "27px", letterSpacing: "1px", lineHeight: 1,
                background: "linear-gradient(130deg, #fff 30%, rgba(255,255,255,0.55) 100%)",
                WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
              }}>
                Weekly Volume
              </div>
              <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.35)", marginTop: "3px", fontWeight: 500 }}>
                {monday} – {sunday}
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: "2px", justifyContent: "flex-end" }}>
                <span style={{
                  fontFamily: "'Bebas Neue', cursive", fontSize: "34px", lineHeight: 1,
                  color: allDone ? "#00FF9D" : "#fff", transition: "color 0.35s",
                }}>{onTarget}</span>
                <span style={{ fontSize: "15px", color: "rgba(255,255,255,0.28)", fontWeight: 600 }}>/{allMuscles.length}</span>
              </div>
              <div style={{ fontSize: "10px", color: "rgba(255,255,255,0.28)", fontWeight: 700, letterSpacing: "0.8px", textTransform: "uppercase" }}>
                On Target
              </div>
            </div>
          </div>
          {/* Progress track */}
          <div style={{ height: "4px", background: "rgba(255,255,255,0.07)", borderRadius: "2px", overflow: "hidden" }}>
            <div style={{
              height: "100%", width: `${pct}%`,
              background: allDone
                ? "linear-gradient(90deg,#00FF9D,#00B4D8)"
                : "linear-gradient(90deg,#845EF7,#4DABF7)",
              borderRadius: "2px",
              transition: "width 0.5s cubic-bezier(0.4,0,0.2,1)",
              boxShadow: pct > 0 ? "0 0 10px rgba(132,94,247,0.55)" : "none",
            }} />
          </div>
        </div>

        {/* ── STATS ROW ── */}
        <div style={{ display: "flex", gap: "10px", padding: "14px 16px 0", position: "relative", zIndex: 1 }}>
          {[
            { label: "Total Sets", value: totalSets, color: "#fff" },
            { label: "On Target", value: onTarget, color: "#00FF9D" },
            { label: "Remaining", value: allMuscles.length - onTarget, color: "rgba(255,255,255,0.38)" },
          ].map(({ label, value, color }) => (
            <div key={label} style={{
              flex: 1,
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.06)",
              borderRadius: "13px", padding: "10px 8px", textAlign: "center",
            }}>
              <div style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "26px", lineHeight: 1, color, transition: "color 0.3s" }}>
                {value}
              </div>
              <div style={{ fontSize: "10px", color: "rgba(255,255,255,0.28)", marginTop: "2px", fontWeight: 700, letterSpacing: "0.6px", textTransform: "uppercase" }}>
                {label}
              </div>
            </div>
          ))}
        </div>

        {/* ── GRID ── */}
        <div style={{
          padding: "14px 16px",
          display: "grid",
          gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          gap: "12px",
          position: "relative", zIndex: 1,
        }}>
          {allMuscles.map((muscle, idx) => (
            <div key={muscle} className="card-anim" style={{ animationDelay: `${idx * 35}ms` }}>
              <MuscleCard
                name={muscle}
                sets={sets[muscle] || 0}
                onAdd={(n) => handleAdd(muscle, n)}
                onRemove={() => handleRemove(muscle)}
                celebrating={celebrating === muscle}
                isCustom={!DEFAULT_MUSCLES.includes(muscle)}
                onDelete={() => handleDeleteCustom(muscle)}
              />
            </div>
          ))}

          {/* Add Muscle tile */}
          <button
            onClick={() => { setShowModal(true); setInputError(""); setNewMuscle(""); }}
            style={{
              background: "rgba(255,255,255,0.02)",
              border: "1px dashed rgba(255,255,255,0.1)",
              borderRadius: "20px",
              color: "rgba(255,255,255,0.22)",
              cursor: "pointer",
              display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center",
              gap: "9px", minHeight: "185px", padding: "20px",
              transition: "background 0.2s, border-color 0.2s",
            }}
          >
            <div style={{
              width: 38, height: 38, borderRadius: "50%",
              border: "1px solid rgba(255,255,255,0.1)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 22, lineHeight: 1, color: "rgba(255,255,255,0.3)",
            }}>+</div>
            <span style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.7px", textTransform: "uppercase" }}>
              Add Muscle
            </span>
          </button>
        </div>

        {/* ── LEGEND ── */}
        <div style={{
          margin: "0 16px 28px",
          padding: "11px 16px",
          background: "rgba(255,255,255,0.02)",
          border: "1px solid rgba(255,255,255,0.05)",
          borderRadius: "12px",
          display: "flex", gap: "18px", justifyContent: "center",
          position: "relative", zIndex: 1,
        }}>
          {[
            { color: "rgba(255,255,255,0.25)", label: "Working" },
            { color: "#FFB703", label: "≥10 sets" },
            { color: "#00FF9D", label: "On target (15–20)" },
          ].map(({ color, label }) => (
            <div key={label} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <div className="legend-dot" style={{ background: color }} />
              <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.32)", fontWeight: 500 }}>{label}</span>
            </div>
          ))}
        </div>

        {/* ── ADD MUSCLE MODAL ── */}
        {showModal && (
          <>
            {/* Overlay – normal-flow faux viewport */}
            <div
              className="overlay-anim"
              onClick={() => setShowModal(false)}
              style={{
                position: "absolute",
                inset: 0,
                background: "rgba(0,0,0,0.72)",
                backdropFilter: "blur(6px)",
                WebkitBackdropFilter: "blur(6px)",
                zIndex: 100,
                minHeight: "100vh",
              }}
            />
            {/* Sheet */}
            <div
              className="sheet-anim"
              style={{
                position: "absolute",
                bottom: 0, left: 0, right: 0,
                zIndex: 101,
                background: "#12131F",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "24px 24px 0 0",
                padding: "20px 20px 32px",
              }}
            >
              <div style={{
                width: 36, height: 4, background: "rgba(255,255,255,0.14)",
                borderRadius: 2, margin: "0 auto 20px",
              }} />
              <div style={{
                fontFamily: "'Bebas Neue', cursive",
                fontSize: "22px", letterSpacing: "0.5px", marginBottom: "16px",
              }}>
                Add Muscle Group
              </div>
              <input
                ref={inputRef}
                type="text"
                value={newMuscle}
                onChange={(e) => { setNewMuscle(e.target.value); setInputError(""); }}
                onKeyDown={(e) => e.key === "Enter" && handleAddMuscle()}
                placeholder="e.g. Traps, Glutes, Calves..."
                autoFocus
                style={{
                  width: "100%",
                  background: "rgba(255,255,255,0.06)",
                  border: `1px solid ${inputError ? "rgba(255,77,109,0.5)" : "rgba(255,255,255,0.1)"}`,
                  borderRadius: "14px",
                  padding: "14px 16px",
                  color: "#fff",
                  fontSize: "16px",
                  fontFamily: "'Figtree', sans-serif",
                  marginBottom: inputError ? "6px" : "14px",
                  transition: "border-color 0.2s",
                }}
              />
              {inputError && (
                <div style={{ fontSize: "12px", color: "#FF4D6D", marginBottom: "10px", fontWeight: 600 }}>
                  {inputError}
                </div>
              )}
              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  onClick={() => setShowModal(false)}
                  style={{
                    flex: 1, height: 50,
                    background: "rgba(255,255,255,0.07)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: 14,
                    color: "rgba(255,255,255,0.6)",
                    fontSize: 15, fontWeight: 700, cursor: "pointer",
                    fontFamily: "'Figtree', sans-serif",
                  }}
                >Cancel</button>
                <button
                  onClick={handleAddMuscle}
                  style={{
                    flex: 1, height: 50,
                    background: "linear-gradient(135deg,#845EF7,#4DABF7)",
                    border: "none", borderRadius: 14,
                    color: "#fff", fontSize: 15, fontWeight: 700,
                    cursor: "pointer", fontFamily: "'Figtree', sans-serif",
                  }}
                >Add Group</button>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}