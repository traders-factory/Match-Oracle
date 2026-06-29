// Vercel serverless function. Holds the Anthropic API key server-side so it is
// never exposed in the browser. Set ANTHROPIC_API_KEY in your Vercel project.

const SYSTEM_PROMPT = `You are a World Cup 2026 prediction market analyst. Analyze soccer matches and return ONLY a JSON object with this exact structure, no markdown, no explanation, just the JSON:

{
  "match": "Team A vs Team B",
  "stage": "Round of 32",
  "date": "June 29, 2026",
  "venue": "Stadium, City",
  "team1": {
    "name": "Team A",
    "form": ["W 2-0 vs X", "L 1-2 vs Y", "W 3-1 vs Z", "D 0-0 vs W", "W 1-0 vs V"],
    "goals_scored": 7,
    "goals_conceded": 3,
    "key_players_out": ["Player 1 (injury)", "Player 2 (suspension)"]
  },
  "team2": {
    "name": "Team B",
    "form": ["W 1-0 vs X", "W 2-1 vs Y", "D 1-1 vs Z", "L 0-2 vs W", "W 2-0 vs V"],
    "goals_scored": 6,
    "goals_conceded": 4,
    "key_players_out": []
  },
  "head_to_head": "Brief h2h summary in 1-2 sentences",
  "key_factors": [
    "Key factor 1",
    "Key factor 2",
    "Key factor 3",
    "Key factor 4"
  ],
  "probabilities": {
    "team1_win": 45,
    "draw": 28,
    "team2_win": 27,
    "over_2_5": 62,
    "under_2_5": 38,
    "btts": 55
  },
  "market_prices": {
    "polymarket_team1": 42,
    "polymarket_team2": 30,
    "polymarket_draw": 28,
    "kalshi_team1": 44,
    "kalshi_team2": 28,
    "betmgm_team1_ml": -150,
    "betmgm_team2_ml": 320,
    "betmgm_draw_ml": 260,
    "betmgm_over": -115,
    "betmgm_under": 105
  },
  "edges": [
    {"market": "Team A to win", "our_prob": 45, "market_prob": 42, "edge": 3, "verdict": "SMALL EDGE", "platform": "Polymarket"},
    {"market": "Over 2.5 goals", "our_prob": 62, "market_prob": 52, "edge": 10, "verdict": "STRONG EDGE", "platform": "BetMGM"},
    {"market": "Team B to win", "our_prob": 27, "market_prob": 30, "edge": -3, "verdict": "NO EDGE", "platform": "Polymarket"}
  ],
  "best_bet": "Over 2.5 goals on BetMGM — our model gives 62% vs market 52%, a 10% edge. Both teams attack and have averaged 2.8 goals in last 5.",
  "confidence": "MEDIUM",
  "risk_factors": [
    "Risk factor 1",
    "Risk factor 2"
  ]
}

Use web search to find real current data for the match. If you cannot find specific market prices, estimate them based on the odds you find or leave as null. Return ONLY valid JSON, nothing else.`;

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: { message: "Method not allowed" } });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res
      .status(500)
      .json({ error: { message: "ANTHROPIC_API_KEY is not set on the server." } });
  }

  try {
    const { team1, team2, stage } = req.body || {};
    if (!team1 || !team2) {
      return res.status(400).json({ error: { message: "Both team names are required." } });
    }

    const today = new Date().toDateString();
    const userMessage = `Analyze: ${team1} vs ${team2} — FIFA World Cup 2026, ${stage || "Round of 32"}. Today is ${today}. Search for current form, injuries, and market odds. Return only JSON.`;

    const anthropicRes = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 2000,
        system: SYSTEM_PROMPT,
        tools: [{ type: "web_search_20250305", name: "web_search", max_uses: 5 }],
        messages: [{ role: "user", content: userMessage }],
      }),
    });

    const result = await anthropicRes.json();
    if (!anthropicRes.ok) {
      return res
        .status(anthropicRes.status)
        .json({ error: { message: result?.error?.message || "Anthropic API error" } });
    }

    const text =
      result.content
        ?.filter((b) => b.type === "text")
        .map((b) => b.text)
        .join("") || "";
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return res.status(502).json({ error: { message: "Could not parse model response." } });
    }

    const parsed = JSON.parse(jsonMatch[0]);
    return res.status(200).json(parsed);
  } catch (err) {
    return res.status(500).json({ error: { message: err.message } });
  }
}
