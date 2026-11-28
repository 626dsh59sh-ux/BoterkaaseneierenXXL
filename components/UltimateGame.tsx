"use client";

import { useCallback, useEffect, useState } from "react";

type Speler = "X" | "O";
type KleineWinnaar = Speler | "gelijk" | null;
type Modus = "vriend" | "computer";

const LIJNEN: number[][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const MIDDENEN = new Set([0, 2, 4, 6, 8]);

function winnaarVan(bordje: Speler[]): KleineWinnaar {
  for (const [a, b, c] of LIJNEN) {
    if (bordje[a] && bordje[a] === bordje[b] && bordje[b] === bordje[c]) {
      return bordje[a];
    }
  }
  if (bordje.every((v) => v !== null)) return "gelijk";
  return null;
}

function winOpGrootBord(kleineWinnaars: KleineWinnaar[], speler: Speler): boolean {
  return LIJNEN.some(([a, b, c]) =>
    kleineWinnaars[a] === speler &&
    kleineWinnaars[b] === speler &&
    kleineWinnaars[c] === speler
  );
}

function isBordjeSpeelbaar(
  idx: number,
  cellen: Speler[],
  kleineWinnaars: KleineWinnaar[],
  actiefBord: number | null
): boolean {
  if (kleineWinnaars[idx] !== null) return false;
  if (actiefBord !== null && actiefBord !== idx) return false;
  return cellen.slice(idx * 9, idx * 9 + 9).some((v) => v === null);
}

function geldigeZetten(
  cellen: Speler[],
  kleineWinnaars: KleineWinnaar[],
  actiefBord: number | null
): Array<{ groot: number; klein: number }> {
  const zetten: Array<{ groot: number; klein: number }> = [];
  for (let g = 0; g < 9; g++) {
    if (!isBordjeSpeelbaar(g, cellen, kleineWinnaars, actiefBord)) continue;
    for (let k = 0; k < 9; k++) {
      if (cellen[g * 9 + k] === null) zetten.push({ groot: g, klein: k });
    }
  }
  return zetten;
}

function scoreZet(
  cellen: Speler[],
  kleineWinnaars: KleineWinnaar[],
  actiefBord: number | null,
  zet: { groot: number; klein: number },
  ik: Speler,
  tegenstander: Speler
): number {
  const nieuw = [...cellen];
  const start = zet.groot * 9;
  nieuw[start + zet.klein] = ik;
  const nieuweKleine = [...kleineWinnaars];
  nieuweKleine[zet.groot] = winnaarVan(nieuw.slice(start, start + 9));
  const ikWintGroot = winOpGrootBord(nieuweKleine, ik);
  let score = 0;
  if (ikWintGroot) return 100000;

  const volgendeBord = nieuweKleine[zet.klein] === null ? zet.klein : null;
  const tegenZetten = geldigeZetten(nieuw, nieuweKleine, volgendeBord);
  for (const tz of tegenZetten) {
    const tst = [...nieuw];
    const tStart = tz.groot * 9;
    tst[tStart + tz.klein] = tegenstander;
    const tstKleine = [...nieuweKleine];
    tstKleine[tz.groot] = winnaarVan(tst.slice(tStart, tStart + 9));
    if (winOpGrootBord(tstKleine, tegenstander)) score -= 10000;
    else if (tstKleine[tz.groot] === tegenstander) score -= 500;
    else if (
      tstKleine[tz.klein] === null &&
      tz.klein !== volgendeBord &&
      MIDDENEN.has(tz.klein)
    ) {
      score -= 40;
    }
  }

  if (nieuweKleine[zet.groot] === ik) {
    score += winOpGrootBord(nieuweKleine, tegenstander) ? 0 : 200;
    if (volgendeBord === null) score -= 120;
    if (MIDDENEN.has(zet.groot)) score += 60;
  }

  const oudeBordje = cellen.slice(start, start + 9);
  if (oudeBordje[zet.klein] === null && oudeBordje.filter((v) => v === tegenstander).length >= 2) {
    const dreiging = [...oudeBordje];
    dreiging[zet.klein] = tegenstander;
    if (winnaarVan(dreiging) === tegenstander) score += 300;
  }

  const kleinePositie = [4, 2, 6, 8, 0, 1, 3, 5, 7][zet.klein] ?? 0;
  score += kleinePositie <= 4 ? 20 : 8;
  if (MIDDENEN.has(zet.klein)) score += 15;

  return score + Math.random() * 5;
}

function computerZet(
  cellen: Speler[],
  kleineWinnaars: KleineWinnaar[],
  actiefBord: number | null
): { groot: number; klein: number } | null {
  const zetten = geldigeZetten(cellen, kleineWinnaars, actiefBord);
  if (zetten.length === 0) return null;
  let beste = zetten[0];
  let besteScore = -Infinity;
  for (const zet of zetten) {
    const s = scoreZet(cellen, kleineWinnaars, actiefBord, zet, "O", "X");
    if (s > besteScore) {
      besteScore = s;
      beste = zet;
    }
  }
  return beste;
}

export default function UltimateGame() {
  const [modus, setModus] = useState<Modus>("vriend");
  const [cellen, setCellen] = useState<Speler[]>(() => Array(81).fill(null));
  const [kleineWinnaars, setKleineWinnaars] = useState<KleineWinnaar[]>(() =>
    Array(9).fill(null)
  );
  const [actiefBord, setActiefBord] = useState<number | null>(null);
  const [aanZet, setAanZet] = useState<Speler>("X");
  const [score, setScore] = useState({ X: 0, O: 0, gelijk: 0 });

  const winnaarGroot: KleineWinnaar =
    (winOpGrootBord(kleineWinnaars, "X") && "X") ||
    (winOpGrootBord(kleineWinnaars, "O") && "O") ||
    (kleineWinnaars.every((w) => w !== null) && "gelijk") ||
    null;

  const reset = useCallback(() => {
    setCellen(Array(81).fill(null));
    setKleineWinnaars(Array(9).fill(null));
    setActiefBord(null);
    setAanZet("X");
  }, []);

  const kiesModus = (nieuw: Modus) => {
    setModus(nieuw);
    reset();
  };

  const doeZet = (groot: number, klein: number) => {
    if (winnaarGroot) return;
    if (!isBordjeSpeelbaar(groot, cellen, kleineWinnaars, actiefBord)) return;
    if (modus === "computer" && aanZet === "O") return;

    const nieuw = [...cellen];
    nieuw[groot * 9 + klein] = aanZet;
    const nieuweKleine = [...kleineWinnaars];
    nieuweKleine[groot] = winnaarVan(nieuw.slice(groot * 9, groot * 9 + 9));
    setCellen(nieuw);
    setKleineWinnaars(nieuweKleine);
    setActiefBord(nieuweKleine[klein] === null ? klein : null);
    setAanZet(aanZet === "X" ? "O" : "X");
  };

  useEffect(() => {
    if (winnaarGroot === "X") setScore((s) => ({ ...s, X: s.X + 1 }));
    else if (winnaarGroot === "O") setScore((s) => ({ ...s, O: s.O + 1 }));
    else if (winnaarGroot === "gelijk") setScore((s) => ({ ...s, gelijk: s.gelijk + 1 }));
  }, [winnaarGroot]);

  useEffect(() => {
    if (modus !== "computer" || winnaarGroot || aanZet !== "O") return;
    const timer = setTimeout(() => {
      const zet = computerZet(cellen, kleineWinnaars, actiefBord);
      if (!zet) return;
      const nieuw = [...cellen];
      nieuw[zet.groot * 9 + zet.klein] = "O";
      const nieuweKleine = [...kleineWinnaars];
      nieuweKleine[zet.groot] = winnaarVan(nieuw.slice(zet.groot * 9, zet.groot * 9 + 9));
      setCellen(nieuw);
      setKleineWinnaars(nieuweKleine);
      setActiefBord(nieuweKleine[zet.klein] === null ? zet.klein : null);
      setAanZet("X");
    }, 500);
    return () => clearTimeout(timer);
  }, [modus, winnaarGroot, aanZet, cellen, kleineWinnaars, actiefBord]);

  let statusTekst;
  if (winnaarGroot === "X" || winnaarGroot === "O") {
    statusTekst = (
      <>
        🎉 Speler <span className={`speler${winnaarGroot}`}>{winnaarGroot}</span>{" "}
        heeft gewonnen!
      </>
    );
  } else if (winnaarGroot === "gelijk") {
    statusTekst = <>🤝 Gelijkspel! Nog een potje?</>;
  } else {
    statusTekst = (
      <>
        {modus === "computer" && aanZet === "O" ? "🤖 Computer" : "Speler"}{" "}
        <span className={`speler${aanZet}`}>{aanZet}</span> is aan zet
        {actiefBord === null ? " — kies vrij een veldje!" : " — speel in het gele veldje!"}
      </>
    );
  }

  return (
    <>
      <h1>
        Ultimele Boter-Kaas-Eieren <span className="xxl">XXL</span>
      </h1>
      <p className="tagline">
        Jouw hokje bepaalt in welk veldje je tegenstander moet spelen!
      </p>

      <div className="panel">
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

      <div className="bigboard">
        {Array.from({ length: 9 }, (_, g) => {
          const kleineWinnaar = kleineWinnaars[g];
          const speelbaar = isBordjeSpeelbaar(g, cellen, kleineWinnaars, actiefBord);
          return (
            <div
              key={g}
              className={`smallboard ${speelbaar ? "actief" : ""} ${
                kleineWinnaar === "X" ? "gewonnen-x" : kleineWinnaar === "O" ? "gewonnen-o" : ""
              }`}
            >
              {kleineWinnaar ? (
                <div className={`bordje-winnaar ${kleineWinnaar === "gelijk" ? "gelijk" : kleineWinnaar === "X" ? "x" : "o"}`}>
                  {kleineWinnaar === "X" ? "✕" : kleineWinnaar === "O" ? "◯" : "="}
                </div>
              ) : (
                Array.from({ length: 9 }, (_, k) => {
                  const waarde = cellen[g * 9 + k];
                  return (
                    <button
                      key={k}
                      className={`cell mini ${waarde ? (waarde === "X" ? "x" : "o") : "leeg"}`}
                      onClick={() => doeZet(g, k)}
                      aria-label={`bordje ${g + 1}, hokje ${k + 1}`}
                    >
                      {waarde === "X" ? "✕" : waarde === "O" ? "◯" : ""}
                    </button>
                  );
                })
              )}
            </div>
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

      <button className="reset" onClick={reset}>
        🔄 Nieuw potje
      </button>

      <details className="regels">
        <summary>❓ Hoe werkt het?</summary>
        <ul>
          <li>Het grote bord bestaat uit 9 kleine boter-kaas-eieren-veldjes.</li>
          <li>Speel je in een hokje (rij, kolom) van een veldje, dan moet je tegenstander in het veldje op diezelfde plek spelen.</li>
          <li>Is dat veldje al af, dan mag de tegenstander vrij kiezen.</li>
          <li>Win je 3 veldjes op een rij (horizontaal, verticaal of diagonaal), dan win je het spel!</li>
        </ul>
      </details>
    </>
  );
}
