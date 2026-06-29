import { useState } from "react";

export default function App() {
  const [team1, setTeam1] = useState("");
  const [team2, setTeam2] = useState("");
  const [stage, setStage] = useState("Round of 32");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const analyze = async () => {
    if (!team1.trim() || !team2.trim()) return setError("Enter both team names.");
    setLoading(true);
    setError(null);
    setData(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ team1, team2, stage }),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result?.error?.message || "API error");

      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const stages = ["Group Stage", "Round of 32", "Round of 16", "Quarter-final", "Semi-final", "Final"];

  const G = {
    gold: "#FFD700", darkGold: "#B8860B", bg: "#060a0f",
    card: "rgba(6,15,6,0.9)", border: "rgba(255,215,0,0.12)",
    green: "#4ade80", red: "#f87171", gray: "#6b7b6b"
  };

  const FormBadge = ({ result }) => {
    const letter = result.trim()[0];
    const colors = { W: { bg: "rgba(74,222,128,0.15)", border: "#4ade80", text: "#4ade80" }, L: { bg: "rgba(248,113,113,0.15)", border: "#f87171", text: "#f87171" }, D: { bg: "rgba(255,215,0,0.1)", border: "#FFD700", text: "#FFD700" } };
    const c = colors[letter] || colors.D;
    return (
      <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
        <div style={{ width: 28, height: 28, borderRadius: "50%", background: c.bg, border: `1px solid ${c.border}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.7rem", fontWeight: 700, color: c.text, fontFamily: "monospace" }}>{letter}</div>
      </div>
    );
  };

  const ProbBar = ({ label, value, color }) => (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
        <span style={{ fontSize: "0.78rem", color: "#a0a0a0" }}>{label}</span>
        <span style={{ fontSize: "0.82rem", fontWeight: 700, color: color || G.gold, fontFamily: "monospace" }}>{value}%</span>
      </div>
      <div style={{ height: 5, background: "rgba(255,255,255,0.06)", borderRadius: 3 }}>
        <div style={{ width: `${value}%`, height: "100%", background: color || G.gold, borderRadius: 3, transition: "width 1s ease" }} />
      </div>
    </div>
  );

  const EdgeCard = ({ edge }) => {
    const isStrong = edge.verdict === "STRONG EDGE";
    const isSmall = edge.verdict === "SMALL EDGE";
    const color = isStrong ? G.green : isSmall ? G.gold : G.gray;
    return (
      <div style={{ background: isStrong ? "rgba(74,222,128,0.06)" : "rgba(255,255,255,0.02)", border: `1px solid ${isStrong ? "rgba(74,222,128,0.2)" : "rgba(255,255,255,0.06)"}`, borderRadius: 8, padding: "12px 14px", marginBottom: 8 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
          <span style={{ fontSize: "0.82rem", color: "#d4d4d4", fontWeight: 600 }}>{edge.market}</span>
          <span style={{ fontSize: "0.68rem", fontWeight: 700, color, background: `${color}15`, border: `1px solid ${color}40`, borderRadius: 3, padding: "2px 8px", fontFamily: "monospace", letterSpacing: "0.05em" }}>{edge.verdict}</span>
        </div>
        <div style={{ display: "flex", gap: 16, fontSize: "0.75rem", color: G.gray }}>
          <span>Our estimate: <strong style={{ color: "#d4d4d4" }}>{edge.our_prob}%</strong></span>
          <span>Market: <strong style={{ color: "#d4d4d4" }}>{edge.market_prob}%</strong></span>
          <span>Edge: <strong style={{ color }}>{edge.edge > 0 ? "+" : ""}{edge.edge}%</strong></span>
          <span style={{ marginLeft: "auto" }}>{edge.platform}</span>
        </div>
      </div>
    );
  };

  const confidenceColor = { HIGH: G.green, MEDIUM: G.gold, LOW: G.red };

  return (
    <div style={{ minHeight: "100vh", background: G.bg, fontFamily: "'Georgia', serif", color: "#d4d4d4" }}>
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", background: "radial-gradient(ellipse at 50% 0%, rgba(0,80,0,0.35) 0%, transparent 60%)" }} />
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", opacity: 0.03, backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 40px, rgba(0,150,0,0.5) 40px, rgba(0,150,0,0.5) 41px)" }} />

      <div style={{ maxWidth: 820, margin: "0 auto", padding: "36px 20px", position: "relative" }}>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(255,215,0,0.06)", border: "1px solid rgba(255,215,0,0.2)", borderRadius: 3, padding: "5px 14px", marginBottom: 16 }}>
            <div style={{ width: 7, height: 7, borderRadius: "50%", background: G.green, boxShadow: `0 0 6px ${G.green}` }} />
            <span style={{ fontSize: "0.63rem", letterSpacing: "0.2em", color: G.gold, textTransform: "uppercase", fontFamily: "monospace" }}>Live Data · World Cup 2026</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 14, marginBottom: 8 }}>
            <div style={{ width: 46, height: 46, borderRadius: "50%", background: "linear-gradient(135deg, #005000, #003000)", border: `2px solid ${G.gold}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, boxShadow: `0 0 20px rgba(255,215,0,0.12)` }}>⚽</div>
            <div style={{ textAlign: "left" }}>
              <h1 style={{ margin: 0, fontSize: "2rem", fontWeight: 700, color: "#f5f0d8", lineHeight: 1 }}>Match<span style={{ color: G.gold }}>Oracle</span></h1>
              <p style={{ margin: 0, fontSize: "0.65rem", letterSpacing: "0.18em", color: "#445544", textTransform: "uppercase", fontFamily: "monospace" }}>by Traders Factory</p>
            </div>
          </div>
          <p style={{ color: "#445544", fontSize: "0.8rem", margin: 0, fontStyle: "italic" }}>Prediction market analysis · Polymarket · Kalshi · BetMGM</p>
        </div>

        {/* Input */}
        <div style={{ background: G.card, border: `1px solid ${G.border}`, borderRadius: 10, padding: 24, marginBottom: 20 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: 12, alignItems: "end", marginBottom: 16 }}>
            <div>
              <label style={{ display: "block", fontSize: "0.6rem", letterSpacing: "0.18em", color: G.gold, marginBottom: 5, fontFamily: "monospace" }}>TEAM 1</label>
              <input value={team1} onChange={e => setTeam1(e.target.value)} placeholder="e.g. Brazil" onKeyDown={e => e.key === "Enter" && analyze()}
                style={{ width: "100%", background: "rgba(255,215,0,0.03)", border: "1px solid rgba(255,215,0,0.15)", borderRadius: 6, padding: "10px 13px", color: "#f5f0d8", fontSize: "0.92rem", outline: "none", fontFamily: "monospace", boxSizing: "border-box" }} />
            </div>
            <div style={{ textAlign: "center", color: G.gold, fontWeight: 700, paddingBottom: 10 }}>vs</div>
            <div>
              <label style={{ display: "block", fontSize: "0.6rem", letterSpacing: "0.18em", color: G.gold, marginBottom: 5, fontFamily: "monospace" }}>TEAM 2</label>
              <input value={team2} onChange={e => setTeam2(e.target.value)} placeholder="e.g. Japan" onKeyDown={e => e.key === "Enter" && analyze()}
                style={{ width: "100%", background: "rgba(255,215,0,0.03)", border: "1px solid rgba(255,215,0,0.15)", borderRadius: 6, padding: "10px 13px", color: "#f5f0d8", fontSize: "0.92rem", outline: "none", fontFamily: "monospace", boxSizing: "border-box" }} />
            </div>
          </div>

          <div style={{ marginBottom: 18 }}>
            <label style={{ display: "block", fontSize: "0.6rem", letterSpacing: "0.18em", color: G.gold, marginBottom: 8, fontFamily: "monospace" }}>STAGE</label>
            <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
              {stages.map(s => (
                <button key={s} onClick={() => setStage(s)} style={{ padding: "5px 12px", borderRadius: 4, fontSize: "0.7rem", fontFamily: "monospace", cursor: "pointer", border: "1px solid", background: stage === s ? "rgba(255,215,0,0.1)" : "transparent", borderColor: stage === s ? "rgba(255,215,0,0.4)" : "rgba(255,215,0,0.1)", color: stage === s ? G.gold : "#445544" }}>{s}</button>
              ))}
            </div>
          </div>

          {error && <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 6, padding: "10px 13px", marginBottom: 12, color: "#f87171", fontSize: "0.76rem", fontFamily: "monospace" }}>{error}</div>}

          <button onClick={analyze} disabled={loading} style={{ width: "100%", padding: "13px", background: loading ? "rgba(255,215,0,0.05)" : `linear-gradient(135deg, ${G.darkGold}, #6b4f0a)`, border: `1px solid ${loading ? "rgba(255,215,0,0.08)" : G.darkGold}`, borderRadius: 7, color: loading ? "#445544" : "#060a0f", fontSize: "0.8rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", cursor: loading ? "not-allowed" : "pointer", fontFamily: "monospace", display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
            {loading ? (<><span style={{ width: 12, height: 12, border: "2px solid rgba(255,215,0,0.15)", borderTopColor: G.gold, borderRadius: "50%", display: "inline-block", animation: "spin 0.8s linear infinite" }} />Searching live data...</>) : "⚽ Analyze for Polymarket"}
          </button>
        </div>

        {/* Results */}
        {data && (
          <div style={{ animation: "fadeIn 0.4s ease" }}>

            {/* Match header */}
            <div style={{ background: G.card, border: `1px solid ${G.border}`, borderRadius: 10, padding: 24, marginBottom: 12, textAlign: "center" }}>
              <div style={{ fontSize: "0.62rem", letterSpacing: "0.2em", color: G.gray, textTransform: "uppercase", fontFamily: "monospace", marginBottom: 8 }}>{data.stage} · {data.date}</div>
              <div style={{ fontSize: "1.5rem", fontWeight: 700, color: "#f5f0d8", marginBottom: 4 }}>
                <span style={{ color: G.gold }}>{data.team1?.name}</span> <span style={{ color: G.gray, fontSize: "1rem" }}>vs</span> <span style={{ color: G.gold }}>{data.team2?.name}</span>
              </div>
              <div style={{ fontSize: "0.75rem", color: G.gray }}>{data.venue}</div>
            </div>

            {/* Form */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
              {[data.team1, data.team2].map((team, ti) => (
                <div key={ti} style={{ background: G.card, border: `1px solid ${G.border}`, borderRadius: 10, padding: 18 }}>
                  <div style={{ fontSize: "0.62rem", letterSpacing: "0.15em", color: G.gold, fontFamily: "monospace", textTransform: "uppercase", marginBottom: 10 }}>{team?.name} — Last 5</div>
                  <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
                    {(team?.form || []).map((r, i) => <FormBadge key={i} result={r} />)}
                  </div>
                  <div style={{ display: "flex", gap: 12, fontSize: "0.73rem" }}>
                    <span style={{ color: G.green }}>GF: <strong>{team?.goals_scored}</strong></span>
                    <span style={{ color: G.red }}>GA: <strong>{team?.goals_conceded}</strong></span>
                  </div>
                  {team?.key_players_out?.length > 0 && (
                    <div style={{ marginTop: 8, fontSize: "0.7rem", color: G.red }}>
                      ⚠️ Out: {team.key_players_out.join(", ")}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Key factors */}
            <div style={{ background: G.card, border: `1px solid ${G.border}`, borderRadius: 10, padding: 20, marginBottom: 12 }}>
              <div style={{ fontSize: "0.62rem", letterSpacing: "0.15em", color: G.gold, fontFamily: "monospace", textTransform: "uppercase", marginBottom: 12 }}>Key Factors</div>
              {(data.key_factors || []).map((f, i) => (
                <div key={i} style={{ display: "flex", gap: 10, marginBottom: 8, alignItems: "flex-start" }}>
                  <span style={{ color: G.gold, fontSize: "0.7rem", marginTop: 2 }}>→</span>
                  <span style={{ fontSize: "0.8rem", color: "#c0c0c0", lineHeight: 1.5 }}>{f}</span>
                </div>
              ))}
              {data.head_to_head && (
                <div style={{ marginTop: 12, padding: "10px 12px", background: "rgba(255,215,0,0.04)", borderRadius: 6, fontSize: "0.78rem", color: G.gray, fontStyle: "italic" }}>
                  H2H: {data.head_to_head}
                </div>
              )}
            </div>

            {/* Probabilities */}
            <div style={{ background: G.card, border: `1px solid ${G.border}`, borderRadius: 10, padding: 20, marginBottom: 12 }}>
              <div style={{ fontSize: "0.62rem", letterSpacing: "0.15em", color: G.gold, fontFamily: "monospace", textTransform: "uppercase", marginBottom: 14 }}>Our Probability Estimates</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 24px" }}>
                <ProbBar label={`${data.team1?.name} wins`} value={data.probabilities?.team1_win} color={G.green} />
                <ProbBar label="Over 2.5 goals" value={data.probabilities?.over_2_5} color="#60a5fa" />
                <ProbBar label="Draw" value={data.probabilities?.draw} color={G.gold} />
                <ProbBar label="Under 2.5 goals" value={data.probabilities?.under_2_5} color="#a78bfa" />
                <ProbBar label={`${data.team2?.name} wins`} value={data.probabilities?.team2_win} color={G.red} />
                <ProbBar label="Both teams score" value={data.probabilities?.btts} color="#f97316" />
              </div>
            </div>

            {/* Market prices */}
            {data.market_prices && (
              <div style={{ background: G.card, border: `1px solid ${G.border}`, borderRadius: 10, padding: 20, marginBottom: 12 }}>
                <div style={{ fontSize: "0.62rem", letterSpacing: "0.15em", color: G.gold, fontFamily: "monospace", textTransform: "uppercase", marginBottom: 14 }}>Market Prices</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
                  {[
                    { label: "Polymarket", team1: data.market_prices.polymarket_team1, draw: data.market_prices.polymarket_draw, team2: data.market_prices.polymarket_team2, unit: "%" },
                    { label: "Kalshi", team1: data.market_prices.kalshi_team1, draw: data.market_prices.kalshi_draw, team2: data.market_prices.kalshi_team2, unit: "%" },
                    { label: "BetMGM", team1: data.market_prices.betmgm_team1_ml, draw: data.market_prices.betmgm_draw_ml, team2: data.market_prices.betmgm_team2_ml, unit: "" },
                  ].map((m, i) => (
                    <div key={i} style={{ background: "rgba(255,255,255,0.02)", borderRadius: 7, padding: "12px 14px", border: "1px solid rgba(255,255,255,0.04)" }}>
                      <div style={{ fontSize: "0.62rem", color: G.gold, fontFamily: "monospace", letterSpacing: "0.1em", marginBottom: 8, textTransform: "uppercase" }}>{m.label}</div>
                      {[{ l: data.team1?.name, v: m.team1 }, { l: "Draw", v: m.draw }, { l: data.team2?.name, v: m.team2 }].map((r, j) => (
                        <div key={j} style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, fontSize: "0.74rem" }}>
                          <span style={{ color: G.gray }}>{r.l}</span>
                          <span style={{ color: "#d4d4d4", fontFamily: "monospace" }}>{r.v != null ? `${r.v}${m.unit}` : "—"}</span>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Edges */}
            <div style={{ background: G.card, border: `1px solid ${G.border}`, borderRadius: 10, padding: 20, marginBottom: 12 }}>
              <div style={{ fontSize: "0.62rem", letterSpacing: "0.15em", color: G.gold, fontFamily: "monospace", textTransform: "uppercase", marginBottom: 12 }}>Edge Analysis</div>
              {(data.edges || []).map((e, i) => <EdgeCard key={i} edge={e} />)}
            </div>

            {/* Best bet */}
            <div style={{ background: "rgba(74,222,128,0.05)", border: "1px solid rgba(74,222,128,0.2)", borderRadius: 10, padding: 20, marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <div style={{ fontSize: "0.62rem", letterSpacing: "0.15em", color: G.green, fontFamily: "monospace", textTransform: "uppercase" }}>Best Bet</div>
                <span style={{ fontSize: "0.68rem", fontWeight: 700, color: confidenceColor[data.confidence] || G.gold, background: `${confidenceColor[data.confidence] || G.gold}15`, border: `1px solid ${confidenceColor[data.confidence] || G.gold}40`, borderRadius: 3, padding: "2px 8px", fontFamily: "monospace" }}>
                  {data.confidence} CONFIDENCE
                </span>
              </div>
              <p style={{ fontSize: "0.83rem", color: "#c0c0c0", lineHeight: 1.6, margin: 0 }}>{data.best_bet}</p>
            </div>

            {/* Risk factors */}
            <div style={{ background: G.card, border: `1px solid ${G.border}`, borderRadius: 10, padding: 20, marginBottom: 20 }}>
              <div style={{ fontSize: "0.62rem", letterSpacing: "0.15em", color: G.red, fontFamily: "monospace", textTransform: "uppercase", marginBottom: 10 }}>Risk Factors</div>
              {(data.risk_factors || []).map((r, i) => (
                <div key={i} style={{ display: "flex", gap: 8, marginBottom: 6, fontSize: "0.78rem", color: G.gray }}>
                  <span style={{ color: G.red }}>⚠</span> {r}
                </div>
              ))}
            </div>

            <div style={{ textAlign: "center", fontSize: "0.62rem", color: "#1a2a1a", letterSpacing: "0.1em", fontFamily: "monospace" }}>
              TRADERS FACTORY · MIYAGI TRADER · NOT FINANCIAL ADVICE
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        input::placeholder { color: #223322; }
        * { box-sizing: border-box; }
      `}</style>
    </div>
  );
}
