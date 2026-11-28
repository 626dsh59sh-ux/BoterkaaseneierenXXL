"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type Speler = "X" | "O";
type Vak = Speler | null;
type Modus = "vriend" | "computer";
type Grootte = 3 | 5 | 7;

const INSTELLINGEN: Record<Grootte, { winLengte: number; label: string }> = {
  3: { winLengte: 3, label: "3×3 (3 op een rij)" },
  5: { winLengte: 4, label: "5×5 XXL (4 op een rij)" },
  7: { winLengte: 5, label: "7×7 XXL (5 op een rij)" },
};

const RICHTINGEN: Array<[number, number]> = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, -1],
];

function vindWinlijn(
  bord: Vak[],
  grootte: number,
  winLengte: number
): number[] | null {
  for (let rij = 0; rij < grootte; rij++) {
    for (let kol = 0; kol < grootte; kol++) {
      const start = bord[rij * grootte + kol];
      if (!start) continue;
      for (const [dr, dk] of RICHTINGEN) {
        const lijn: number[] = [];
        for (let stap = 0; stap < winLengte; stap++) {
          const r = rij + dr * stap;
          const k = kol + dk * stap;
          if (r < 0 || r >= grootte || k < 0 || k >= grootte) break;
          const idx = r * grootte + k;
          if (bord[idx] !== start) break;
          lijn.push(idx);
        }
        if (lijn.length === winLengte) return lijn;
      }
    }
  }
  return null;
}

function legeVakken(bord: Vak[]): number[] {
  const leeg: number[] = [];
  for (let i = 0; i < bord.length; i++) {
    if (!bord[i]) leeg.push(i);
  }
  return leeg;
}

function winnendeZet(bord: Vak[], speler: Speler, winLengte: number): number | null {
  for (const i of legeVakken(bord)) {
    const test = [...bord];
    test[i] = speler;
    if (vindWinlijn(test, Math.sqrt(bord.length), winLengte)) return i;
  }
  return null;
}

function computerZet(
  bord: Vak[],
  computer: Speler,
  grootte: Grootte,
  winLengte: number
): number {
  const win = winnendeZet(bord, computer, winLengte);
  if (win !== null) return win;
  const blokkeer = winnendeZet(bord, computer === "X" ? "O" : "X", winLengte);
  if (blokkeer !== null) return blokkeer;

  const leeg = legeVakken(bord);
  const midden = (grootte * grootte - 1) / 2;
  if (bord[midden] === null) return midden;

  let beste = leeg[0];
  let besteScore = -Infinity;
  for (const i of leeg) {
    const r = Math.floor(i / grootte);
    const k = i % grootte;
    const afstand = Math.abs(r - (grootte - 1) / 2) + Math.abs(k - (grootte - 1) / 2);
    const score = -afstand + Math.random() * 0.5;
    if (score > besteScore) {
      besteScore = score;
      beste = i;
    }
  }
  return beste;
}

export default function Game() {
  const [grootte, setGrootte] = useState<Grootte>(5);
  const [modus, setModus] = useState<Modus>("vriend");
  const [bord, setBord] = useState<Vak[]>(() => Array(25).fill(null));
  const [aanZet, setAanZet] = useState<Speler>("X");
  const [score, setScore] = useState({ X: 0, O: 0, gelijk: 0 });

  const winLengte = INSTELLINGEN[grootte].winLengte;
  const winlijn = useMemo(
    () => vindWinlijn(bord, grootte, winLengte),
    [bord, grootte, winLengte]
  );
  const vol = legeVakken(bord).length === 0;
  const klaar = winlijn !== null || vol;

  const resetBord = useCallback((nieuweGrootte: Grootte = grootte) => {
    setBord(Array(nieuweGrootte * nieuweGrootte).fill(null));
    setAanZet("X");
  }, [grootte]);

  const kiesGrootte = (nieuw: Grootte) => {
    setGrootte(nieuw);
    resetBord(nieuw);
  };

  const kiesModus = (nieuw: Modus) => {
    setModus(nieuw);
    resetBord();
  };

  const zet = (i: number) => {
    if (klaar || bord[i]) return;
    if (modus === "computer" && aanZet === "O") return;
    const nieuw = [...bord];
    nieuw[i] = aanZet;
    setBord(nieuw);
    setAanZet(aanZet === "X" ? "O" : "X");
  };

  useEffect(() => {
    if (winlijn) {
      const winnaar = bord[winlijn[0]] as Speler;
      setScore((s) => ({ ...s, [winnaar]: s[winnaar] + 1 }));
    } else if (vol) {
      setScore((s) => ({ ...s, gelijk: s.gelijk + 1 }));
    }
  }, [winlijn, vol, bord]);

  useEffect(() => {
    if (modus !== "computer" || klaar || aanZet !== "O") return;
    const timer = setTimeout(() => {
      const i = computerZet(bord, "O", grootte, winLengte);
      const nieuw = [...bord];
      nieuw[i] = "O";
      setBord(nieuw);
      setAanZet("X");
    }, 450);
    return () => clearTimeout(timer);
  }, [modus, klaar, aanZet, bord, grootte, winLengte]);

  let statusTekst;
  if (winlijn) {
    const winnaar = bord[winlijn[0]] as Speler;
    statusTekst = (
      <>
        🎉 Speler <span className={`speler${winnaar}`}>{winnaar}</span> heeft
        gewonnen!
      </>
    );
  } else if (vol) {
    statusTekst = <>🤝 Gelijkspel! Nog een potje?</>;
  } else {
    statusTekst = (
      <>
        {modus === "computer" && aanZet === "O" ? "🤖 Computer" : "Speler"}{" "}
        <span className={`speler${aanZet}`}>{aanZet}</span> is aan zet —{" "}
        {winLengte} op een rij!
      </>
    );
  }

  return (
    <>
      <h1>
        Boter-Kaas-Eieren <span className="xxl">XXL</span>
      </h1>
      <p className="tagline">Kies je bord, maak de langste rij en win!</p>

      <div className="panel">
        <div className="group">
          <span className="group-label">Bordgrootte</span>
          {([3, 5, 7] as Grootte[]).map((g) => (
            <button
              key={g}
              className={`opt ${grootte === g ? "active" : ""}`}
              onClick={() => kiesGrootte(g)}
            >
              {INSTELLINGEN[g].label}
            </button>
          ))}
        </div>
        <div className="group">
          <span className="group-label">Tegenstander</span>
          <button
            className={`opt ${modus === "vriend" ? "active" : ""}`}
            onClick={() => kiesModus("vriend")}
          >
            👫 Samen
          </button>
          <button
            className={`opt ${modus === "computer" ? "active" : ""}`}
            onClick={() => kiesModus("computer")}
          >
            🤖 Computer
          </button>
        </div>
      </div>

      <p className="status">{statusTekst}</p>

      <div
        className="board"
        style={{ gridTemplateColumns: `repeat(${grootte}, 1fr)` }}
      >
        {bord.map((vak, i) => {
          const cls =
            vak === null ? "leeg" : vak === "X" ? "x" : "o";
          const isWin = winlijn?.includes(i) ?? false;
          return (
            <button
              key={i}
              className={`cell ${cls} ${isWin ? "win" : ""}`}
              onClick={() => zet(i)}
              aria-label={`vak ${i + 1}${
                vak ? `, ${vak === "X" ? "kruisje" : "rondje"}` : ""
              }`}
            >
              {vak === "X" ? "✕" : vak === "O" ? "◯" : ""}
            </button>
          );
        })}
      </div>

      <div className="scorebord">
        <div className="score x">
          <div className="wie">✕ {modus === "computer" ? "Jij" : "Speler 1"}</div>
          <div className="punten">{score.X}</div>
        </div>
        <div className="score gelijk">
          <div className="wie">Gelijk</div>
          <div className="punten">{score.gelijk}</div>
        </div>
        <div className="score o">
          <div className="wie">◯ {modus === "computer" ? "Robot" : "Speler 2"}</div>
          <div className="punten">{score.O}</div>
        </div>
      </div>

      <button className="reset" onClick={() => resetBord()}>
        🔄 Nieuw potje
      </button>
    </>
  );
}
