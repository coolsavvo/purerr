import { useState } from "react";
import { useApp, genId } from "../store";
import { Btn, Card, Badge } from "../components/ui";
import { timeAgo, getRank } from "../utils";

export function AlphaFeed() {
  const { state, dispatch } = useApp();
  const [composing, setComposing] = useState(false);
  const [newPost, setNewPost] = useState("");

  const post = () => {
    if (!newPost.trim()) return;
    const rank = getRank(state.user ? 78 : 50);
    dispatch({
      type: "ADD_FEED_POST",
      post: {
        id: genId(), author: `@${state.user?.name || "Trader"}`, rank: rank.label,
        disciplineScore: 78, text: newPost.trim(), tags: [], timestamp: Date.now(),
        reactions: { sharp: 0, disciplined: 0, elite: 0 }, isFounder: false,
      },
    });
    setNewPost("");
    setComposing(false);
  };

  return (
    <div className="pb-8 relative max-w-3xl mx-auto">
      <div className="px-6 pt-6 pb-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[9px] font-mono uppercase tracking-[0.2em] text-muted">// ALPHA FEED</div>
            <div className="font-mono font-bold text-white text-lg">Community</div>
            <div className="text-muted text-[10px] font-mono">We share discipline. Not profits.</div>
          </div>
          <Btn variant="primary" size="sm" onClick={() => setComposing(true)}>+ POST</Btn>
        </div>
      </div>

      <div className="px-6 space-y-4">
        {composing && (
          <Card glow="#4D6CFA" className="fade-up">
            <textarea
              value={newPost}
              onChange={(e) => setNewPost(e.target.value)}
              placeholder="Share your discipline moment. What did you do right?"
              className="w-full bg-transparent text-white text-sm font-mono resize-none h-20 placeholder:text-muted/50 outline-none"
              autoFocus
            />
            <div className="flex gap-2 mt-2">
              <Btn variant="ghost" size="sm" onClick={() => setComposing(false)}>Cancel</Btn>
              <Btn variant="primary" size="sm" onClick={post} disabled={!newPost.trim()}>Post</Btn>
            </div>
          </Card>
        )}

        {/* Posts */}
        <div className="space-y-3">
          {state.feedPosts.map((p) => (
            <Card key={p.id} glow={p.isFounder ? "#7B2FFF" : undefined} className={p.isFounder ? "border-electric/40" : ""}>
              {p.isFounder && (
                <div className="mb-3">
                  <Badge color="#7B2FFF">⚡ SIMON MAGOCK — PURRR FOUNDER, VERIFIED PROFITABLE TRADER</Badge>
                </div>
              )}
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-full flex items-center justify-center font-mono font-bold text-sm"
                     style={{ background: `linear-gradient(135deg, ${p.isFounder ? "#7B2FFF" : "#4D6CFA"}, ${p.isFounder ? "#4D6CFA" : "#7B2FFF"})` }}>
                  {p.author[1].toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-white text-xs">{p.author}</span>
                    <Badge color={p.isFounder ? "#7B2FFF" : "#4D6CFA"}>{p.rank}</Badge>
                  </div>
                  <div className="text-muted text-[9px] font-mono">Discipline: {p.disciplineScore} · {timeAgo(p.timestamp)}</div>
                </div>
              </div>
              <p className="text-white text-sm font-mono leading-relaxed">{p.text}</p>
              {p.tags.length > 0 && (
                <div className="flex gap-2 mt-2">
                  {p.tags.map((t) => (
                    <span key={t} className="px-2 py-0.5 rounded-[3px] bg-voltage/8 border border-voltage/30 text-[9px] font-mono text-voltage">{t}</span>
                  ))}
                </div>
              )}
              <div className="flex gap-2 mt-3 pt-3 border-t border-white/5">
                {([["sharp", "🎯 Sharp"], ["disciplined", "🔒 Disciplined"], ["elite", "⚡ Elite"]] as const).map(([k, l]) => (
                  <button
                    key={k}
                    onClick={() => dispatch({ type: "REACT_POST", id: p.id, reaction: k })}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-[3px] bg-card border border-white/8 hover:border-voltage/40 transition cursor-pointer text-[10px] font-mono text-muted"
                  >
                    {l} <span className="font-num font-bold text-white">{p.reactions[k]}</span>
                  </button>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// ACHIEVEMENTS
// ═══════════════════════════════════════════════════════════
export function Achievements() {
  const { state } = useApp();
  const stats = { disciplineScore: 72 }; // simplified

  const categories = [
    { id: "discipline", label: "Discipline", color: "#4D6CFA" },
    { id: "rr", label: "Risk/Reward", color: "#00FF85" },
    { id: "control", label: "Control", color: "#7B2FFF" },
  ];
  const [activeCat, setActiveCat] = useState("discipline");

  const filtered = state.achievements.filter((a) => a.category === activeCat);
  const rank = getRank(stats.disciplineScore);

  return (
    <div className="pb-8 relative max-w-4xl mx-auto">
      <div className="px-6 pt-6 pb-3">
        <div className="text-[9px] font-mono uppercase tracking-[0.2em] text-muted">// ACHIEVEMENTS</div>
        <div className="font-mono font-bold text-white text-lg">Badges & Rank</div>
      </div>

      <div className="px-6 space-y-4">
        {/* Rank Card */}
        <Card glow={rank.color}>
          <div className="text-center">
            <div className="text-5xl mb-2">{rank.emoji}</div>
            <div className="font-mono font-black text-2xl" style={{ color: rank.color }}>{rank.label}</div>
            <div className="text-muted text-xs font-mono mt-1">Discipline Score: {stats.disciplineScore}/100</div>
            <div className="mt-4 flex justify-center gap-6">
              <div className="text-center">
                <div className="font-num font-bold text-win text-xl">{state.achievements.filter(a => a.unlocked).length}</div>
                <div className="text-[8px] font-mono uppercase tracking-wider text-muted">Unlocked</div>
              </div>
              <div className="text-center">
                <div className="font-num font-bold text-white text-xl">{state.achievements.length}</div>
                <div className="text-[8px] font-mono uppercase tracking-wider text-muted">Total</div>
              </div>
            </div>
          </div>
        </Card>

        {/* Category Tabs */}
        <div className="flex gap-2">
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setActiveCat(c.id)}
              className={`flex-1 py-2 rounded-[4px] text-[10px] font-mono font-bold tracking-wider border transition cursor-pointer ${
                activeCat === c.id ? "border-voltage/50 text-white" : "border-white/8 bg-card text-muted"
              }`}
              style={activeCat === c.id ? { background: `${c.color}18`, borderColor: `${c.color}50` } : undefined}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Badge Grid */}
        <div className="grid grid-cols-2 gap-3">
          {filtered.map((a) => (
            <Card key={a.id} className={a.unlocked ? "border-win/30" : "opacity-60"}>
              <div className="text-center">
                <div className="text-3xl mb-2">{a.icon}</div>
                <div className="font-mono font-bold text-white text-xs">{a.name}</div>
                <div className="text-muted text-[9px] font-mono mt-1 leading-relaxed">{a.description}</div>
                <div className="mt-3">
                  <div className="w-full h-1.5 rounded-full bg-white/5 overflow-hidden">
                    <div className="h-full rounded-full transition-all" style={{
                      width: `${Math.min(100, (a.progress / a.target) * 100)}%`,
                      background: a.unlocked ? "#00FF85" : "#4D6CFA",
                    }} />
                  </div>
                  <div className="text-[8px] font-mono text-muted mt-1">{a.progress}/{a.target}</div>
                </div>
                {a.unlocked && <Badge color="#00FF85" className="mt-2">UNLOCKED ✅</Badge>}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
