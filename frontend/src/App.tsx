import { useEffect, useState } from "react";
type Move = { id: string; name: string; emoji: string };
const initial: Move[] = [
    { id: "rock", name: "Rock", emoji: "🪨" },
    { id: "paper", name: "Paper", emoji: "📄" },
    { id: "scissors", name: "Scissors", emoji: "✂️" },
  ],
  names = [
    "Osiris",
    "Fire",
    "Borg",
    "Comet",
    "Phoenix",
    "Shadow",
    "Frost",
    "Vortex",
    "Golem",
    "Thunder",
    "Nova",
    "Merlin",
    "Cobra",
  ],
  icons = [
    "✨",
    "🔥",
    "🛡️",
    "☄️",
    "🐦‍🔥",
    "🌑",
    "❄️",
    "🌀",
    "🗿",
    "⚡",
    "🌟",
    "🧙",
    "🐍",
  ];
const random = (n: number) => crypto.getRandomValues(new Uint32Array(1))[0] % n,
  enc = new TextEncoder();
async function sign(s: string, m: string) {
  const k = await crypto.subtle.importKey(
      "raw",
      enc.encode(s),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"],
    ),
    b = await crypto.subtle.sign("HMAC", k, enc.encode(m));
  return [...new Uint8Array(b)]
    .map((x) => x.toString(16).padStart(2, "0"))
    .join("");
}
export default function App() {
  const [moves, setMoves] = useState(initial),
    [settings, S] = useState(false),
    [round, R] = useState<{
      cpu: Move;
      s: string;
      n: string;
      c: string;
    } | null>(null),
    [pick, P] = useState<Move | null>(null);
  const fresh = async () => {
    const cpu = moves[random(moves.length)],
      s = crypto.randomUUID(),
      n = crypto.randomUUID();
    R({ cpu, s, n, c: await sign(s, `${cpu.id}:${n}`) });
    P(null);
  };
  useEffect(() => {
    void fresh();
  }, [moves]);
  const beats = (x: Move, y: Move) => {
    const d =
      (moves.indexOf(x) - moves.indexOf(y) + moves.length) % moves.length;
    return d > 0 && d <= (moves.length - 1) / 2;
  };
  const add = () => {
    const available = names
        .filter(
          (x) => !moves.some((m) => m.name.toLowerCase() === x.toLowerCase()),
        )
        .sort(() => Math.random() - 0.5),
      chosen = available.slice(0, 2);
    while (chosen.length < 2)
      chosen.push(`Move ${moves.length + chosen.length + 1}`);
    setMoves((v) => [
      ...v,
      ...chosen.map((name) => ({
        id: crypto.randomUUID(),
        name,
        emoji: icons[names.indexOf(name)] || "✨",
      })),
    ]);
  };
  return (
    <main className="min-h-screen bg-white px-4 py-8 text-[#292b25]">
      <div className="mx-auto max-w-3xl">
        <header className="mb-7 flex items-end justify-between border-b-4 border-[#292b25] pb-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[.24em] text-[#a43b2b]">
              A quick game of
            </p>
            <h1 className="text-4xl font-black">Rock Paper Scissors</h1>
          </div>
          <button
            onClick={() => S(!settings)}
            className="border-2 border-[#292b25] bg-white px-4 py-2 font-bold shadow-[3px_3px_0_#292b25]"
          >
            {settings ? "← Play" : "Settings"}
          </button>
        </header>
        {settings ? (
          <section className="border-2 border-[#292b25] bg-white p-5 shadow-[5px_5px_0_#ddd]">
            <h2 className="mb-2 text-2xl font-black">Moves & rules</h2>
            <p className="mb-5 text-sm text-stone-600">
              Each move beats the previous half of the ordered loop. Add moves
              in pairs to keep the total odd.
            </p>
            {moves.map((m, i) => (
              <div
                key={m.id}
                className="mb-2 flex items-center gap-2 border-b py-2"
              >
                <span>{m.emoji}</span>
                <input
                  aria-label={`Move ${i + 1} name`}
                  className="min-w-0 flex-1 border px-2 py-2"
                  value={m.name}
                  onChange={(e) =>
                    setMoves((v) =>
                      v.map((x) =>
                        x.id === m.id ? { ...x, name: e.target.value } : x,
                      ),
                    )
                  }
                />
                <button
                  disabled={!i}
                  className="border px-3 py-2"
                  onClick={() =>
                    setMoves((v) => {
                      const a = [...v];
                      [a[i - 1], a[i]] = [a[i], a[i - 1]];
                      return a;
                    })
                  }
                >
                  ↑
                </button>
                <button
                  disabled={i === moves.length - 1}
                  className="border px-3 py-2"
                  onClick={() =>
                    setMoves((v) => {
                      const a = [...v];
                      [a[i], a[i + 1]] = [a[i + 1], a[i]];
                      return a;
                    })
                  }
                >
                  ↓
                </button>
                <button
                  disabled={moves.length <= 3}
                  className="border border-[#a43b2b] px-3 py-2 text-[#a43b2b]"
                  onClick={() =>
                    setMoves((v) => v.filter((x) => x.id !== m.id))
                  }
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              onClick={add}
              className="mt-4 bg-[#315947] px-4 py-3 font-bold text-white"
            >
              + Add two moves
            </button>
          </section>
        ) : (
          <section className="border-2 border-[#292b25] bg-white p-5 shadow-[5px_5px_0_#ddd]">
            <div className="flex justify-between border-b pb-3">
              <b className="uppercase tracking-wider">Make your pick</b>
              <span className="text-xs text-stone-500">Round ready</span>
            </div>
            <div className="my-5 grid gap-3 sm:grid-cols-3">
              {moves.map((m) => (
                <button
                  key={m.id}
                  disabled={!!pick}
                  onClick={() => P(m)}
                  className="border-2 border-[#292b25] bg-white px-4 py-6 hover:bg-[#f2f6ee] disabled:opacity-50"
                >
                  <span className="block text-4xl">{m.emoji}</span>
                  <b>{m.name}</b>
                </button>
              ))}
            </div>
            {pick && round && (
              <div className="border-2 border-[#315947] bg-[#f2f6ee] p-5 text-center">
                <b className="block text-3xl">
                  {pick.id === round.cpu.id
                    ? "Draw"
                    : beats(pick, round.cpu)
                      ? "You win!"
                      : "Computer wins!"}
                </b>
                <p>
                  {pick.name} vs {round.cpu.name}
                </p>
                <p className="mt-3 break-all border-t pt-3 text-left text-xs">
                  <b>Commitment:</b> {round.c}
                  <br />
                  <b>Reveal:</b> secret {round.s}; nonce {round.n}; message{" "}
                  {round.cpu.id}:{round.n}
                </p>
                <button
                  className="mt-4 bg-[#292b25] px-5 py-3 font-bold text-white"
                  onClick={() => void fresh()}
                >
                  Next round
                </button>
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
