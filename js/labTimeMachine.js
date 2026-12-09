import { unlockAudio, playMelody, playProgression, playChime } from "./audio.js";
import { recordLabResult } from "./planner.js";

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const n = (midi, beats = 0.5) => ({ midi, beats });

export const TIME_MACHINE_ROUNDS = [
  {
    id: "tm_alberti",
    yearBadge: "YEAR 1788 · VIENNA",
    clue: "Listen to the sparkling 'low – high – middle – high' left-hand ripple! Who made this Alberti Bass famous?",
    prompt: "Which era & pattern does this Time Machine clip play?",
    audioType: "melody",
    tempoBpm: 126,
    audioPayload: [
      n(60, 0.5), n(67, 0.5), n(64, 0.5), n(67, 0.5),
      n(60, 0.5), n(67, 0.5), n(64, 0.5), n(67, 0.5),
      n(62, 0.5), n(67, 0.5), n(65, 0.5), n(67, 0.5),
      n(60, 1.5),
    ],
    options: [
      "Classical · Alberti Bass (Mozart)",
      "Baroque · Organ Pedal Fugue (Bach)",
      "Romantic · Raindrop Nocturne (Chopin)",
      "20th Century · Jazz Walking Bass",
    ],
    answerIndex: 0,
    factCard: "Alberti Bass (broken chords played bottom–top–middle–top) is the #1 Classical accompaniment trick used by Mozart!",
  },
  {
    id: "tm_harpsichord",
    yearBadge: "YEAR 1722 · LEIPZIG",
    clue: "This early keyboard PLUCKED strings with tiny quills — you couldn't play loud or soft smoothly on it!",
    prompt: "Which Baroque instrument did J. S. Bach compose his Inventions and French Suites for?",
    audioType: "melody",
    tempoBpm: 136,
    audioPayload: [
      n(62, 0.5), n(64, 0.5), n(65, 0.5), n(67, 0.5),
      n(69, 0.5), n(70, 0.5), n(61, 0.5), n(70, 0.5),
      n(69, 1.2),
    ],
    options: [
      "Harpsichord (sudden terraced dynamics!)",
      "Modern Grand Piano with damper pedal",
      "Accordion",
      "Electric Synthesizer",
    ],
    answerIndex: 0,
    factCard: "Harpsichords pluck strings, so Baroque music uses 'terraced dynamics' (sudden loud vs soft echoes) instead of smooth crescendos!",
  },
  {
    id: "tm_bach_bio",
    yearBadge: "1685 – 1750",
    clue: "Time Machine Bio Clue: Worked as a church choir director, wrote over 1,000 pieces, and raised TWENTY children!",
    prompt: "Who is this Baroque giant tested on RCM Level 6 Theory?",
    audioType: "melody",
    tempoBpm: 120,
    audioPayload: [
      n(60, 0.5), n(64, 0.5), n(67, 0.5), n(72, 0.5),
      n(76, 0.5), n(67, 0.5), n(72, 0.5), n(76, 0.5),
    ],
    options: ["Wolfgang Amadeus Mozart", "Johann Sebastian Bach", "Frédéric Chopin", "Claude Debussy"],
    answerIndex: 1,
    factCard: "J. S. Bach (1685–1750) is the master of the Baroque era. His famous children C. P. E. Bach & J. C. Bach became major composers too!",
  },
  {
    id: "tm_mozart_bio",
    yearBadge: "1756 – 1791",
    clue: "Toured royal courts at age 6, composed melodies in his head like magic, and wrote 'Sonata Facile' K. 545 & K. 310!",
    prompt: "Which Classical prodigy are we visiting?",
    audioType: "melody",
    tempoBpm: 118,
    audioPayload: [
      n(72, 1.5), n(76, 0.75), n(79, 0.75),
      n(71, 1.0), n(72, 0.5), n(74, 0.5), n(72, 1.5),
    ],
    options: ["J. S. Bach", "W. A. Mozart", "Sergei Rachmaninoff", "Scott Joplin"],
    answerIndex: 1,
    factCard: "Wolfgang Amadeus Mozart (1756–1791) represents the Classical Era on RCM Level 6 Theory alongside crisp balanced 4+4 bar phrases!",
  },
  {
    id: "tm_binary",
    yearBadge: "BAROQUE DANCE SUITE",
    clue: "Many Bach Minuets and Gavottes split cleanly into two repeated halves: ||: A :|| ||: B :||.",
    prompt: "What is this two-section form called in RCM Level 6 Theory?",
    audioType: "melody",
    tempoBpm: 118,
    audioPayload: [
      n(74, 1), n(67, 0.5), n(69, 0.5), n(71, 0.5), n(72, 0.5), n(74, 1), n(67, 1),
    ],
    options: [
      "Binary Form (AB)",
      "Sonata-Allegro Form",
      "Theme and Variations",
      "12-Bar Blues",
    ],
    answerIndex: 0,
    factCard: "Binary Form (AB) means TWO contrasting repeated sections — A usually moves to V, and B brings you back home to I!",
  },
  {
    id: "tm_counterpoint",
    yearBadge: "POLYPHONY CLUE",
    clue: "Instead of melody + chords, BOTH hands play equally important melodies chasing each other like two runners!",
    prompt: "Which texture is the trademark of Bach's Inventions & Fugues?",
    audioType: "melody",
    tempoBpm: 128,
    audioPayload: [
      n(60, 0.5), n(62, 0.5), n(64, 0.5), n(65, 0.5),
      n(62, 0.5), n(64, 0.5), n(60, 1.0),
    ],
    options: [
      "Polyphonic / Counterpoint (many independent voices)",
      "Alberti Bass Homophony",
      "Solo Drum Rhythm",
      "Block Chord Chorale only",
    ],
    answerIndex: 0,
    factCard: "Polyphonic ('many sounds') counterpoint weaves 2 or 3 equal melody lines together — Baroque composers loved it!",
  },
  {
    id: "tm_sonata_allegro",
    yearBadge: "CLASSICAL BLUEPRINT",
    clue: "Like a 3-act movie: Act 1 introduces two themes, Act 2 mixes & twists them, Act 3 brings both home!",
    prompt: "Which large Classical 1st-movement form does this describe?",
    audioType: "chords",
    tempoBpm: 100,
    audioPayload: [
      [60, 64, 67],
      [67, 71, 74],
      [60, 64, 67],
    ],
    options: [
      "Exposition → Development → Recapitulation (Sonata Form)",
      "Binary Form (AB)",
      "Minuet and Trio",
      "Free Jazz",
    ],
    answerIndex: 0,
    factCard: "Classical Sonata-Allegro Form has 3 acts: Exposition (meet themes) → Development (adventure!) → Recapitulation (return home)!",
  },
  {
    id: "tm_balanced_period",
    yearBadge: "CLASSICAL SYMMETRY",
    clue: "Classical melodies love symmetry: 4 bars asking a musical question (ending on Half Cadence V) + 4 bars answering on I!",
    prompt: "What do RCM Level 6 students call those twin 4-bar Question & Answer phrases?",
    audioType: "melody",
    tempoBpm: 112,
    audioPayload: [
      n(60, 0.5), n(64, 0.5), n(67, 1), n(62, 1.5),
      n(64, 0.5), n(62, 0.5), n(60, 1.5),
    ],
    options: [
      "Antecedent + Consequent Period",
      "Fugal Episode",
      "Diminished Sequence",
      "Terraced Echo",
    ],
    answerIndex: 0,
    factCard: "Antecedent ('before' = question ending on V) + Consequent ('result' = answer ending on I) makes a balanced 8-bar Classical Period!",
  },
  {
    id: "tm_piano_era",
    yearBadge: "INSTRUMENT REVOLUTION",
    clue: "Its Italian name 'Pianoforte' literally means 'Soft-Loud' — because hitting keys gently or firmly changed volume smoothly!",
    prompt: "Which era replaced the Harpsichord with the Piano (Pianoforte)?",
    audioType: "chords",
    tempoBpm: 95,
    audioPayload: [
      [60, 64, 67],
      [65, 69, 72],
      [67, 71, 74, 77],
      [60, 64, 67],
    ],
    options: [
      "Baroque Era",
      "Classical Era",
      "Renaissance Era",
      "Stone Age",
    ],
    answerIndex: 1,
    factCard: "In the Classical Era, the Pianoforte let Mozart write expressive crescendos (cresc.) and diminuendos (dim.)!",
  },
  {
    id: "tm_romantic_chopin",
    yearBadge: "ROMANTIC BONUS · 1830s",
    clue: "Moving past Mozart into the 1800s: expressive pedal harmonies, singing Nocturnes, and dramatic minor keys!",
    prompt: "Which Romantic composer is famous as 'The Poet of the Piano'?",
    audioType: "melody",
    tempoBpm: 80,
    audioPayload: [
      n(70, 0.5), n(79, 1.25), n(77, 0.5), n(79, 0.5), n(75, 1.0), n(72, 0.5), n(74, 1.2),
    ],
    options: ["Frédéric Chopin", "J. S. Bach", "Antonio Vivaldi", "George Frideric Handel"],
    answerIndex: 0,
    factCard: "Frédéric Chopin wrote almost exclusively for solo piano — Nocturnes, Waltzes, Preludes, Études, and Polonaises!",
  },
];

export function createTimeMachineSession() {
  const rounds = shuffle(TIME_MACHINE_ROUNDS).slice(0, 8);
  return {
    labId: "time_machine",
    title: "Time Machine: Baroque vs Classical",
    icon: "🕵️",
    rounds,
    index: 0,
    score: 0,
    answered: false,
    selectedIndex: null,
    finished: false,
    xpEarned: 0,
    eloDelta: 0,
  };
}

export function playTimeMachineClip(round) {
  if (!round) return;
  unlockAudio();
  if (round.audioType === "chords") {
    playProgression(round.audioPayload, 0.78);
  } else {
    playMelody(round.audioPayload, round.tempoBpm || 115);
  }
}

export function renderTimeMachine(containerEl, session) {
  if (!containerEl || !session) return;

  if (session.finished) {
    const pct = Math.round((session.score / session.rounds.length) * 100);
    containerEl.innerHTML = `
      <div class="card" style="text-align:center; padding:32px 20px;">
        <div style="font-size:3rem;">${pct >= 80 ? "🕵️" : "⏳"}</div>
        <h1 class="h1" style="margin:8px 0;">Time Travel Mission Complete!</h1>
        <div style="font-size:1.4rem; font-weight:900; color:var(--green-edge);">${session.score} / ${session.rounds.length} Eras Solved (${pct}%)</div>
        <div class="muted" style="margin:8px 0 20px;">+${session.xpEarned} XP · +${session.eloDelta} Rating</div>
        <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
          <button type="button" class="btn-chess-green" id="tm-replay-btn">Travel Again</button>
          <button type="button" class="btn-chess-stone" id="lab-exit-btn">← Back to Music Lab</button>
        </div>
      </div>
    `;
    return;
  }

  const r = session.rounds[session.index];
  const ok = session.answered && session.selectedIndex === r.answerIndex;

  containerEl.innerHTML = `
    <div class="card">
      <div class="card-head">
        <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
          <button type="button" class="btn-chess-stone btn-sm" id="lab-exit-btn">← Exit</button>
          <span class="pill pill-dark">Jump ${session.index + 1} / ${session.rounds.length}</span>
        </div>
        <span class="combo-pill">Score: <strong>${session.score}</strong></span>
      </div>

      <div class="quiz-two-pane" style="margin-top:16px;">
        <div class="quiz-board" style="text-align:center;">
          <div class="era-banner">${escapeHtml(r.yearBadge)}</div>
          <div class="h2" style="margin-top:6px;">${escapeHtml(r.prompt)}</div>
          <div class="card-soft" style="width:100%; font-size:0.9rem;">🔍 ${escapeHtml(r.clue)}</div>
          <button type="button" class="btn-chess-green" id="tm-play-btn">🔊 Listen to Era Clip</button>
        </div>

        <div class="quiz-coach">
          <div class="quiz-options">
            ${r.options
              .map((opt, idx) => {
                let cls = "option-btn";
                if (session.answered) {
                  if (idx === r.answerIndex) cls += " correct";
                  else if (idx === session.selectedIndex) cls += " wrong";
                }
                return `<button type="button" class="${cls}" data-tm-opt="${idx}" ${
                  session.answered ? "disabled" : ""
                }>${String.fromCharCode(65 + idx)}. ${escapeHtml(opt)}</button>`;
              })
              .join("")}
          </div>

          ${
            session.answered
              ? `
                <div class="trick-note">
                  <strong>${ok ? "✅ Time Capsule Unlocked!" : "L6 History Fact:"}</strong>
                  ${escapeHtml(r.factCard)}
                </div>
                <button type="button" class="btn-chess-green" id="tm-next-btn">
                  ${session.index + 1 < session.rounds.length ? "Next Time Jump →" : "Return to Present →"}
                </button>
              `
              : `<div class="muted" style="font-size:0.86rem;">Hear the clip and inspect the Time Machine clue to pick the era!</div>`
          }
        </div>
      </div>
    </div>
  `;
}

export function handleTimeMachineClick(target, containerEl, session, state, callbacks = {}) {
  if (!target || !session) return false;

  if (target.id === "tm-replay-btn") {
    callbacks.onReplay?.("time_machine");
    return true;
  }

  if (target.id === "tm-play-btn") {
    playTimeMachineClip(session.rounds[session.index]);
    return true;
  }

  if (target.id === "tm-next-btn") {
    if (session.index + 1 < session.rounds.length) {
      session.index += 1;
      session.answered = false;
      session.selectedIndex = null;
      renderTimeMachine(containerEl, session);
      playTimeMachineClip(session.rounds[session.index]);
    } else {
      session.finished = true;
      const pct = Math.round((session.score / session.rounds.length) * 100);
      const res = recordLabResult(state, "time_machine", {
        score: session.score,
        total: session.rounds.length,
        pct,
        xpEarned: session.score * 7 + (pct >= 80 ? 15 : 5),
      });
      session.xpEarned = res.xpEarned;
      session.eloDelta = res.eloDelta;
      playChime("levelup");
      callbacks.onUpdateState?.(res.state, { render: false });
      renderTimeMachine(containerEl, session);
      res.newlyUnlocked.forEach((b) => callbacks.onToast?.(`🏆 Badge Unlocked: ${b.icon} ${b.name}!`));
    }
    return true;
  }

  const optBtn = target.closest("[data-tm-opt]");
  if (!optBtn || session.answered || session.finished) return false;

  unlockAudio();
  const idx = Number(optBtn.dataset.tmOpt);
  const r = session.rounds[session.index];
  session.answered = true;
  session.selectedIndex = idx;
  if (idx === r.answerIndex) {
    session.score += 1;
    playChime("correct");
  } else {
    playChime("wrong");
  }
  renderTimeMachine(containerEl, session);
  return true;
}
