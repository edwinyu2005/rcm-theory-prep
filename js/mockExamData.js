import { renderKeySignatureSVG, renderNotesSVG, renderKeySigAndNotesSVG } from "./notation.js";
import { getRcmStanding } from "./planner.js";

export const EXAM_SECTIONS = [
  { id: "pitch", name: "Pitch, Notation & Transposition" },
  { id: "scales", name: "Scales & Key Signatures" },
  { id: "rhythm", name: "Rhythm & Meter" },
  { id: "intervals", name: "Intervals" },
  { id: "chords", name: "Chords & Harmony" },
  { id: "analysis", name: "Melody & Score Analysis" },
  { id: "terms", name: "Terms, Signs & History" },
];

function nKey(note) {
  return `${String(note.letter || "").toUpperCase()}${note.accidental || ""}${note.octave}`;
}

export function gradeQuestion(q, userAnswer) {
  if (!q) return { earned: 0, maxMarks: 0, correct: false, statusText: "" };

  if (q.type === "mcq") {
    const ok = userAnswer === q.answerIndex;
    return {
      earned: ok ? q.marks : 0,
      maxMarks: q.marks,
      correct: ok,
      statusText: ok
        ? `✓ ${q.options[q.answerIndex]}`
        : `Your pick: ${
            typeof userAnswer === "number" ? q.options[userAnswer] : "Unanswered"
          } · Correct: ${q.options[q.answerIndex]}`,
    };
  }

  if (q.type === "dropdown") {
    const ansObj = userAnswer && typeof userAnswer === "object" ? userAnswer : {};
    const totalParts = q.parts.length;
    let rightCount = 0;
    const summaryParts = [];
    q.parts.forEach((part, idx) => {
      const picked = ansObj[idx] || "";
      if (picked === part.answer) rightCount++;
      summaryParts.push(`${part.label}: ${part.answer}`);
    });
    const earned = Math.round((rightCount / totalParts) * q.marks);
    const ok = rightCount === totalParts;
    return {
      earned,
      maxMarks: q.marks,
      correct: ok,
      statusText: `${rightCount}/${totalParts} parts · ${summaryParts.join(" | ")}`,
    };
  }

  if (q.type === "matching") {
    const ansObj = userAnswer && typeof userAnswer === "object" ? userAnswer : {};
    const totalPairs = q.pairs.length;
    let rightCount = 0;
    q.pairs.forEach((pair, idx) => {
      if (ansObj[idx] === pair.right) rightCount++;
    });
    const earned = Math.round((rightCount / totalPairs) * q.marks);
    const ok = rightCount === totalPairs;
    return {
      earned,
      maxMarks: q.marks,
      correct: ok,
      statusText: `${rightCount}/${totalPairs} matched`,
    };
  }

  if (q.type === "staff_place") {
    const placed = Array.isArray(userAnswer) ? userAnswer : [];
    const expectedKeys = q.expectedNotes.map(nKey).sort();
    const placedKeys = placed.map(nKey).sort();
    const ok =
      placedKeys.length === expectedKeys.length &&
      expectedKeys.every((k, i) => k === placedKeys[i]);
    return {
      earned: ok ? q.marks : 0,
      maxMarks: q.marks,
      correct: ok,
      statusText: ok
        ? `✓ Placed: ${expectedKeys.join(", ")}`
        : `Your notes: ${placedKeys.length ? placedKeys.join(", ") : "None"} · Expected: ${expectedKeys.join(", ")}`,
    };
  }

  return { earned: 0, maxMarks: q.marks || 0, correct: false, statusText: "" };
}

export function gradeMockExam(exam, answers = {}) {
  const secTotals = {};
  EXAM_SECTIONS.forEach((sec) => {
    secTotals[sec.id] = { id: sec.id, name: sec.name, earned: 0, total: 0 };
  });

  let earned = 0;
  let total = 0;
  const questionResults = [];
  const missedForVault = [];

  for (const q of exam.questions) {
    const res = gradeQuestion(q, answers[q.id]);
    earned += res.earned;
    total += res.maxMarks;
    if (secTotals[q.section]) {
      secTotals[q.section].earned += res.earned;
      secTotals[q.section].total += res.maxMarks;
    }
    questionResults.push({
      id: q.id,
      section: q.section,
      type: q.type,
      prompt: q.prompt,
      explain: q.explain,
      ...res,
    });
    if (!res.correct && q.type === "mcq") {
      missedForVault.push({
        id: `vault_${exam.id}_${q.id}`,
        signature: `mock:${exam.id}:${q.id}`,
        gameId: "mock_exam",
        level: "L6",
        prompt: q.prompt,
        visualHtml: q.visualHtml || "",
        options: q.options,
        answerIndex: q.answerIndex,
        explanation: q.explain,
      });
    }
  }

  const pct = total > 0 ? Math.round((earned / total) * 100) : 0;
  const sectionBreakdown = EXAM_SECTIONS.map((s) => secTotals[s.id]).filter(
    (s) => s.total > 0
  );

  return {
    earned,
    total,
    pct,
    standing: getRcmStanding(pct),
    sectionBreakdown,
    questionResults,
    missedForVault,
  };
}

export const MOCK_EXAMS = [
  {
    id: "mini_25",
    title: "Mini L6 Mock (Sprint)",
    badge: "15 min · 25 marks",
    durationSec: 15 * 60,
    totalMarks: 25,
    desc: "Quick 7-question stamina check covering every RCM L6 exam section & digital staff input.",
    questions: [
      {
        id: "m_q1",
        section: "pitch",
        type: "mcq",
        marks: 3,
        prompt: "Which note is enharmonically equivalent to E♯4?",
        visualHtml: renderNotesSVG({
          clef: "treble",
          notes: [{ letter: "E", octave: 4, accidental: "#" }],
          harmonic: true,
        }),
        options: ["E♭4", "F4", "F♯4", "G♭4"],
        answerIndex: 1,
        explain: "There is no black key between E and F, so raising E one semitone lands directly on F4.",
      },
      {
        id: "m_q2",
        section: "scales",
        type: "dropdown",
        marks: 4,
        prompt: "Inspect this 3-flat key signature and choose both the Major & Relative Minor keys:",
        visualHtml: renderKeySignatureSVG({ clef: "treble", flats: 3 }),
        parts: [
          { label: "Major Key", options: ["B♭ Major", "E♭ Major", "A♭ Major", "F Major"], answer: "E♭ Major" },
          { label: "Relative Minor Key", options: ["G minor", "C minor", "F minor", "D minor"], answer: "C minor" },
        ],
        explain: "2nd-to-last flat rule gives E♭ Major; down 3 semitones gives C minor.",
      },
      {
        id: "m_q3",
        section: "rhythm",
        type: "mcq",
        marks: 3,
        prompt: "Which single rest completes this 6/8 measure: [ ♩   ___   ♩. ]?",
        visualHtml: `<div class="rhythm-card">6/8 &nbsp; | &nbsp; ♩ &nbsp; [ ? ] &nbsp; ♩. &nbsp; |</div>`,
        options: ["Quarter Rest (𝄽)", "Eighth Rest (𝄾)", "Half Rest (𝄼)", "Sixteenth Rest"],
        answerIndex: 1,
        explain: "6/8 has 6 eighth-note beats. ♩ (2) + ♩. (3) = 5 eighth notes, so 1 Eighth Rest (𝄾) finishes beat 1!",
      },
      {
        id: "m_q4",
        section: "intervals",
        type: "staff_place",
        marks: 4,
        clef: "treble",
        prompt: "On the interactive staff below, place ONE note to form a Major 6th ABOVE the given C4:",
        givenNotes: [{ letter: "C", octave: 4, accidental: "" }],
        expectedNotes: [{ letter: "A", octave: 4, accidental: "" }],
        maxNotes: 1,
        explain: "Counting C–D–E–F–G–A gives a 6th; C to A is 9 semitones = Major 6th (C Major key signature!).",
      },
      {
        id: "m_q5",
        section: "chords",
        type: "staff_place",
        marks: 4,
        clef: "treble",
        prompt: "Place the 3 notes of a G Major root-position triad on the staff (G4 – B4 – D5):",
        givenNotes: [],
        expectedNotes: [
          { letter: "G", octave: 4, accidental: "" },
          { letter: "B", octave: 4, accidental: "" },
          { letter: "D", octave: 5, accidental: "" },
        ],
        maxNotes: 3,
        explain: "A G Major root triad stacks G4 (line 2), B4 (line 3), and D5 (line 4).",
      },
      {
        id: "m_q6",
        section: "analysis",
        type: "dropdown",
        marks: 4,
        prompt: "Examine this short G Major excerpt and answer both analysis dropdowns:",
        visualHtml: renderKeySigAndNotesSVG({
          clef: "treble",
          sharps: 1,
          notes: [
            { letter: "G", octave: 4, label: "G" },
            { letter: "B", octave: 4, label: "B" },
            { letter: "D", octave: 5, label: "D" },
            { letter: "F", octave: 5, label: "F♯" },
          ],
        }),
        parts: [
          { label: "Scale degree name of F♯", options: ["Subdominant", "Dominant", "Leading Tone", "Mediant"], answer: "Leading Tone" },
          { label: "Harmonic outline of bars 1–3 notes", options: ["I (G Major)", "IV (C Major)", "V (D Major)", "vi (E minor)"], answer: "I (G Major)" },
        ],
        explain: "F♯ is scale degree 7 (Leading Tone) in G Major; G–B–D outlines the Tonic I triad.",
      },
      {
        id: "m_q7",
        section: "terms",
        type: "matching",
        marks: 3,
        prompt: "Match each RCM Level 6 musical term on the left to its exact meaning:",
        pairs: [
          { left: "allargando", right: "Broadening / getting slower and louder" },
          { left: "con moto", right: "With motion / movement" },
          { left: "senza", right: "Without" },
        ],
        optionsPool: [
          "Broadening / getting slower and louder",
          "With motion / movement",
          "Without",
          "Gradually softer",
        ],
        explain: "Allargando = broadening, con moto = with motion, senza = without.",
      },
    ],
  },

  {
    id: "full_a_100",
    title: "Full RCM L6 Mock Exam A",
    badge: "60 min · 100 marks",
    durationSec: 60 * 60,
    totalMarks: 100,
    desc: "Official 60-minute, 100-mark online exam simulation across all 7 RCM Level 6 sections.",
    questions: [
      // PITCH (12 marks)
      {
        id: "fa_1",
        section: "pitch",
        type: "mcq",
        marks: 4,
        prompt: "Identify this ledger-line note written in the Bass Clef:",
        visualHtml: renderNotesSVG({
          clef: "bass",
          notes: [{ letter: "E", octave: 4, accidental: "" }],
          harmonic: true,
        }),
        options: ["C4 (Middle C)", "D4", "E4", "A2"],
        answerIndex: 2,
        explain: "In Bass Clef, 1 ledger line above = C4, space above that = D4, 2nd ledger line above = E4.",
      },
      {
        id: "fa_2",
        section: "pitch",
        type: "mcq",
        marks: 4,
        prompt: "Which single pitch is enharmonically equivalent to F𝄪4 (F double sharp)?",
        visualHtml: renderNotesSVG({
          clef: "treble",
          notes: [{ letter: "F", octave: 4, accidental: "x" }],
          harmonic: true,
        }),
        options: ["F♯4", "G4", "G♯4", "E4"],
        answerIndex: 1,
        explain: "A double sharp raises F up by TWO semitones (F → F♯ → G4).",
      },
      {
        id: "fa_3",
        section: "pitch",
        type: "mcq",
        marks: 4,
        prompt: "Transpose the melody notes [ C4 – E4 – G4 – F4 ] UP by a Major 2nd (into D Major):",
        visualHtml: renderNotesSVG({
          clef: "treble",
          notes: [
            { letter: "C", octave: 4 },
            { letter: "E", octave: 4 },
            { letter: "G", octave: 4 },
            { letter: "F", octave: 4 },
          ],
          harmonic: false,
        }),
        options: ["D4 – F4 – A4 – G4", "D4 – F♯4 – A4 – G4", "D4 – F♯4 – A♯4 – G4", "E4 – G♯4 – B4 – A4"],
        answerIndex: 1,
        explain: "Up a Major 2nd (2 semitones): C→D, E→F♯, G→A, F→G (all match D Major's 2 sharps).",
      },

      // SCALES & KEYS (16 marks)
      {
        id: "fa_4",
        section: "scales",
        type: "dropdown",
        marks: 4,
        prompt: "Identify BOTH keys that share this 4-sharp key signature:",
        visualHtml: renderKeySignatureSVG({ clef: "bass", sharps: 4 }),
        parts: [
          { label: "Major Key", options: ["A Major", "E Major", "B Major", "D Major"], answer: "E Major" },
          { label: "Relative Minor", options: ["F♯ minor", "C♯ minor", "G♯ minor", "B minor"], answer: "C♯ minor" },
        ],
        explain: "4 o'clock (4♯ = F♯, C♯, G♯, D♯) is E Major and C♯ minor.",
      },
      {
        id: "fa_5",
        section: "scales",
        type: "mcq",
        marks: 4,
        prompt: "Which accidentals appear in the ascending D Harmonic Minor scale?",
        visualHtml: `<div class="rhythm-card">D Harmonic Minor (1♭ key sig + ?)</div>`,
        options: ["B♭ only", "B♭ and C♯", "B♮ and C♯", "E♭ and C♯"],
        answerIndex: 1,
        explain: "D minor has 1 flat (B♭) in its key signature, plus raised 7th (C♯) in Harmonic Minor!",
      },
      {
        id: "fa_6",
        section: "scales",
        type: "mcq",
        marks: 4,
        prompt: "How is the DESCENDING Melodic Minor scale written in RCM Level 6?",
        visualHtml: `<div class="rhythm-card">Melodic Minor: ↗ (♯6, ♯7) &nbsp;|&nbsp; ↘ (?)</div>`,
        options: [
          "Same as Natural Minor (both 6th & 7th return to key signature)",
          "Keep both 6th and 7th raised on the way down",
          "Keep only the raised 7th going down",
          "Use Major scale pitches going down",
        ],
        answerIndex: 0,
        explain: "Melodic Minor raises 6 & 7 going UP, then lowers both back down to the key signature (Natural Minor) descending.",
      },
      {
        id: "fa_7",
        section: "scales",
        type: "dropdown",
        marks: 4,
        prompt: "Select the official RCM technical degree names for a Major scale:",
        parts: [
          { label: "Scale Degree 2 (Supertonic/Mediant?)", options: ["Tonic", "Supertonic", "Mediant", "Submediant"], answer: "Supertonic" },
          { label: "Scale Degree 7 (1 semitone below Tonic)", options: ["Dominant", "Subtonic", "Leading Tone", "Subdominant"], answer: "Leading Tone" },
        ],
        explain: "Degree 2 is Supertonic; Degree 7 (one semitone below Tonic) is the Leading Tone.",
      },

      // RHYTHM & METER (14 marks)
      {
        id: "fa_8",
        section: "rhythm",
        type: "mcq",
        marks: 5,
        prompt: "Which time signature matches a measure grouped into THREE dotted-quarter beats?",
        visualHtml: `<div class="rhythm-card">♩. &nbsp;&nbsp; ♩. &nbsp;&nbsp; ♩.</div>`,
        options: ["3/4 (Simple Triple)", "6/8 (Compound Duple)", "9/8 (Compound Triple)", "12/8 (Compound Quadruple)"],
        answerIndex: 2,
        explain: "Divide top by 3: 9 ÷ 3 = 3 big dotted-quarter beats per bar → 9/8 Compound Triple.",
      },
      {
        id: "fa_9",
        section: "rhythm",
        type: "mcq",
        marks: 5,
        prompt: "Which single rest properly completes this 4/4 measure: [ ♩.   ___   𝅗𝅥 ]?",
        visualHtml: `<div class="rhythm-card">4/4 &nbsp; | &nbsp; ♩. &nbsp; [ ? ] &nbsp; 𝅗𝅥 &nbsp; |</div>`,
        options: ["Quarter Rest (𝄽)", "Eighth Rest (𝄾)", "Half Rest (𝄼)", "Dotted Quarter Rest"],
        answerIndex: 1,
        explain: "1½ + ½ (Eighth Rest finishing beat 2) + 2 = 4 beats total.",
      },
      {
        id: "fa_10",
        section: "rhythm",
        type: "mcq",
        marks: 4,
        prompt: "How many 32nd notes (demisemiquavers) equal ONE dotted quarter note (♩.)?",
        visualHtml: `<div class="rhythm-card">♩. = ? × (32nd notes)</div>`,
        options: ["6", "8", "12", "16"],
        answerIndex: 2,
        explain: "1 quarter note = 8 thirty-second notes; 1 dotted quarter (1½ quarters) = 8 + 4 = 12 thirty-second notes.",
      },

      // INTERVALS (16 marks)
      {
        id: "fa_11",
        section: "intervals",
        type: "staff_place",
        marks: 6,
        clef: "treble",
        prompt: "Place ONE note on the staff to build a Major 6th ABOVE the given D4:",
        givenNotes: [{ letter: "D", octave: 4, accidental: "" }],
        expectedNotes: [{ letter: "B", octave: 4, accidental: "" }],
        maxNotes: 1,
        explain: "D Major has F♯ and C♯, so the 6th note B4 is natural (9 semitones above D4) = Major 6th.",
      },
      {
        id: "fa_12",
        section: "intervals",
        type: "staff_place",
        marks: 5,
        clef: "treble",
        prompt: "Place ONE note to build an Augmented 4th ABOVE F4 (watch the tritone!):",
        givenNotes: [{ letter: "F", octave: 4, accidental: "" }],
        expectedNotes: [{ letter: "B", octave: 4, accidental: "" }],
        maxNotes: 1,
        explain: "F Major has B♭ (P4), so raising it to B♮4 creates a 6-semitone Augmented 4th!",
      },
      {
        id: "fa_13",
        section: "intervals",
        type: "mcq",
        marks: 5,
        prompt: "Using the Rule of 9, what interval do you get when you invert a Minor 3rd?",
        visualHtml: `<div class="rule9-card"><span class="rule9-badge">RULE OF 9</span> Minor 3rd inverted → ?</div>`,
        options: ["Major 6th", "Minor 6th", "Perfect 5th", "Augmented 6th"],
        answerIndex: 0,
        explain: "9 − 3 = 6, and Minor flips to Major → Major 6th!",
      },

      // CHORDS & HARMONY (16 marks)
      {
        id: "fa_14",
        section: "chords",
        type: "staff_place",
        marks: 6,
        clef: "treble",
        prompt: "Build the root-position F Major Tonic Triad starting on F4 (F4 – A4 – C5):",
        givenNotes: [],
        expectedNotes: [
          { letter: "F", octave: 4, accidental: "" },
          { letter: "A", octave: 4, accidental: "" },
          { letter: "C", octave: 5, accidental: "" },
        ],
        maxNotes: 3,
        explain: "F Major triad stacks F4 (space 1), A4 (space 2), and C5 (space 3).",
      },
      {
        id: "fa_15",
        section: "chords",
        type: "staff_place",
        marks: 5,
        clef: "treble",
        prompt: "Build an A minor triad in FIRST INVERSION with C4 on the bottom (C4 – E4 – A4):",
        givenNotes: [],
        expectedNotes: [
          { letter: "C", octave: 4, accidental: "" },
          { letter: "E", octave: 4, accidental: "" },
          { letter: "A", octave: 4, accidental: "" },
        ],
        maxNotes: 3,
        explain: "First inversion puts the 3rd (C4) in the bass, followed by E4 and A4 above.",
      },
      {
        id: "fa_16",
        section: "chords",
        type: "mcq",
        marks: 5,
        prompt: "In the key of C Major, which Roman-numeral cadence closes [ G Major (V) → C Major (I) ]?",
        visualHtml: `<div class="rhythm-card">G–B–D (V) &nbsp;→&nbsp; C–E–G (I)</div>`,
        options: ["Half Cadence", "Authentic Cadence", "Plagal Cadence", "Phrygian Cadence"],
        answerIndex: 1,
        explain: "Dominant (V) resolving home to Tonic (I) is an Authentic Cadence!",
      },

      // MELODY & SCORE ANALYSIS (14 marks)
      {
        id: "fa_17",
        section: "analysis",
        type: "dropdown",
        marks: 8,
        prompt: "Score Analysis: Study this B♭ Major excerpt and answer all 4 questions:",
        visualHtml: renderKeySigAndNotesSVG({
          clef: "treble",
          flats: 2,
          notes: [
            { letter: "B", octave: 4, label: "B♭" },
            { letter: "D", octave: 5, label: "D" },
            { letter: "F", octave: 5, label: "F" },
            { letter: "A", octave: 4, label: "A" },
          ],
        }),
        parts: [
          { label: "Major Key", options: ["F Major", "B♭ Major", "E♭ Major", "G minor"], answer: "B♭ Major" },
          { label: "Interval from note 1 (B♭4) to note 2 (D5)", options: ["Minor 3rd", "Major 3rd", "Perfect 4th", "Perfect 5th"], answer: "Major 3rd" },
          { label: "Interval from note 1 (B♭4) to note 3 (F5)", options: ["Perfect 4th", "Perfect 5th", "Major 6th", "Octave"], answer: "Perfect 5th" },
          { label: "Scale degree of note 4 (A4)", options: ["Dominant", "Submediant", "Leading Tone", "Mediant"], answer: "Leading Tone" },
        ],
        explain: "2 flats = B♭ Major; B♭–D = Major 3rd; B♭–F = Perfect 5th; A4 = Leading Tone (7th degree).",
      },
      {
        id: "fa_18",
        section: "analysis",
        type: "mcq",
        marks: 6,
        prompt: "An 8-bar melody has a 4-bar opening (Antecedent) ending on V, and a 4-bar answer (Consequent) ending on I. What is this called?",
        visualHtml: `<div class="rhythm-card">Phrase 1 (→ V) &nbsp;+&nbsp; Phrase 2 (→ I)</div>`,
        options: ["Binary Suite", "Balanced Classical Period", "Fugal Exposition", "Sequence"],
        answerIndex: 1,
        explain: "Question (Antecedent on V) + Answer (Consequent on I) forms a balanced Classical Period.",
      },

      // TERMS, SIGNS & HISTORY (12 marks)
      {
        id: "fa_19",
        section: "terms",
        type: "matching",
        marks: 6,
        prompt: "Match each RCM Level 6 Italian term to its meaning:",
        pairs: [
          { left: "meno mosso", right: "Less motion (slower)" },
          { left: "stringendo", right: "Tightening / hurrying forward" },
          { left: "subito", right: "Suddenly" },
          { left: "morendo", right: "Dying away" },
        ],
        optionsPool: [
          "Less motion (slower)",
          "Tightening / hurrying forward",
          "Suddenly",
          "Dying away",
          "Very fast",
        ],
        explain: "Meno mosso = slower, stringendo = hurrying/tightening, subito = suddenly, morendo = dying away.",
      },
      {
        id: "fa_20",
        section: "terms",
        type: "matching",
        marks: 6,
        prompt: "Match each RCM Level 6 History clue to the correct Baroque or Classical concept:",
        pairs: [
          { left: "Plucked-string keyboard of J. S. Bach's era", right: "Harpsichord" },
          { left: "Broken-chord left-hand pattern (low–high–mid–high)", right: "Alberti Bass" },
          { left: "Two-section repeated Baroque dance structure", right: "Binary Form (AB)" },
        ],
        optionsPool: [
          "Harpsichord",
          "Alberti Bass",
          "Binary Form (AB)",
          "12-Bar Blues",
        ],
        explain: "Bach = Harpsichord & Binary Form (AB); Mozart = Alberti Bass in the Classical era.",
      },
    ],
  },

  {
    id: "full_b_100",
    title: "Full RCM L6 Mock Exam B",
    badge: "60 min · 100 marks",
    durationSec: 60 * 60,
    totalMarks: 100,
    desc: "Fresh 2nd full-length 100-mark paper covering alternate keys, intervals, and score analysis.",
    questions: [
      // PITCH (12 marks)
      {
        id: "fb_1",
        section: "pitch",
        type: "mcq",
        marks: 4,
        prompt: "Name this high ledger-line note in Treble Clef:",
        visualHtml: renderNotesSVG({
          clef: "treble",
          notes: [{ letter: "A", octave: 5, accidental: "" }],
          harmonic: true,
        }),
        options: ["G5", "A5", "B5", "F5"],
        answerIndex: 1,
        explain: "Treble top line is F5, space above is G5, and 1st ledger line above is A5.",
      },
      {
        id: "fb_2",
        section: "pitch",
        type: "mcq",
        marks: 4,
        prompt: "Which single pitch matches B𝄫4 (B double flat) enharmonically?",
        visualHtml: renderNotesSVG({
          clef: "treble",
          notes: [{ letter: "B", octave: 4, accidental: "bb" }],
          harmonic: true,
        }),
        options: ["B♭4", "A4", "A♭4", "C4"],
        answerIndex: 1,
        explain: "A double flat lowers B by two semitones (B → B♭ → A4).",
      },
      {
        id: "fb_3",
        section: "pitch",
        type: "mcq",
        marks: 4,
        prompt: "Transpose the F Major motif [ F4 – A4 – G4 – F4 ] UP a Major 2nd (into G Major):",
        visualHtml: renderNotesSVG({
          clef: "treble",
          notes: [
            { letter: "F", octave: 4 },
            { letter: "A", octave: 4 },
            { letter: "G", octave: 4 },
            { letter: "F", octave: 4 },
          ],
          harmonic: false,
        }),
        options: ["G4 – B4 – A4 – G4", "G4 – B♭4 – A4 – G4", "A4 – C♯5 – B4 – A4", "E4 – G♯4 – F♯4 – E4"],
        answerIndex: 0,
        explain: "Each note moves up 2 semitones: F→G, A→B, G→A, F→G (fits G Major!).",
      },

      // SCALES & KEYS (16 marks)
      {
        id: "fb_4",
        section: "scales",
        type: "dropdown",
        marks: 4,
        prompt: "Identify BOTH Major & Relative Minor keys sharing this 5-flat signature:",
        visualHtml: renderKeySignatureSVG({ clef: "treble", flats: 5 }),
        parts: [
          { label: "Major Key", options: ["A♭ Major", "D♭ Major", "G♭ Major", "E♭ Major"], answer: "D♭ Major" },
          { label: "Relative Minor", options: ["F minor", "B♭ minor", "E♭ minor", "C minor"], answer: "B♭ minor" },
        ],
        explain: "7 o'clock (5♭ = B♭, E♭, A♭, D♭, G♭): 2nd-to-last flat is D♭ Major; 3 semitones down = B♭ minor.",
      },
      {
        id: "fb_5",
        section: "scales",
        type: "mcq",
        marks: 4,
        prompt: "In C Harmonic Minor (3♭: B♭, E♭, A♭), what accidental is needed on the 7th note?",
        visualHtml: `<div class="rhythm-card">C – D – E♭ – F – G – A♭ – [ 7th ] – C</div>`,
        options: ["B♭", "B♮ (Natural!)", "B♯", "C♭"],
        answerIndex: 1,
        explain: "Because the key sig flattens B♭, raising the 7th by a semitone makes B Natural (B♮)!",
      },
      {
        id: "fb_6",
        section: "scales",
        type: "mcq",
        marks: 4,
        prompt: "What is the key signature of G minor (the Parallel Minor of G Major)?",
        visualHtml: `<div class="rhythm-card">G minor (start on G, 3 semitones UP → B♭ Major!)</div>`,
        options: ["1 sharp (F♯)", "1 flat (B♭)", "2 flats (B♭, E♭)", "3 flats (B♭, E♭, A♭)"],
        answerIndex: 2,
        explain: "Go UP 3 semitones from G to find its Relative Major (B♭ Major = 2 flats: B♭, E♭)!",
      },
      {
        id: "fb_7",
        section: "scales",
        type: "dropdown",
        marks: 4,
        prompt: "Match these Major scale degree numbers to their RCM technical names:",
        parts: [
          { label: "Scale Degree 4", options: ["Mediant", "Subdominant", "Dominant", "Submediant"], answer: "Subdominant" },
          { label: "Scale Degree 5", options: ["Subdominant", "Dominant", "Leading Tone", "Supertonic"], answer: "Dominant" },
        ],
        explain: "Degree 4 = Subdominant (IV), Degree 5 = Dominant (V).",
      },

      // RHYTHM & METER (14 marks)
      {
        id: "fb_8",
        section: "rhythm",
        type: "mcq",
        marks: 5,
        prompt: "Why do 3/4 and 6/8 sound different even though both contain six eighth notes per measure?",
        visualHtml: `<div class="rhythm-card">3/4 (♫ ♫ ♫) &nbsp;vs.&nbsp; 6/8 (♪♪♪ ♪♪♪)</div>`,
        options: [
          "3/4 groups in 3 simple beats (2+2+2); 6/8 groups in 2 compound beats (3+3)",
          "3/4 has dotted-quarter beats and 6/8 has half-note beats",
          "6/8 is always played twice as slowly",
          "They sound identical when clapped",
        ],
        answerIndex: 0,
        explain: "3/4 is Simple Triple (3 groups of 2 eighths); 6/8 is Compound Duple (2 groups of 3 eighths)!",
      },
      {
        id: "fb_9",
        section: "rhythm",
        type: "mcq",
        marks: 5,
        prompt: "Which single rest completes this 3/4 measure: [ ♩.   ___   ♩ ]?",
        visualHtml: `<div class="rhythm-card">3/4 &nbsp; | &nbsp; ♩. &nbsp; [ ? ] &nbsp; ♩ &nbsp; |</div>`,
        options: ["Quarter Rest (𝄽)", "Eighth Rest (𝄾)", "Half Rest (𝄼)", "Whole Rest"],
        answerIndex: 1,
        explain: "1½ + ½ (Eighth Rest finishing beat 2) + 1 = 3 quarter beats total!",
      },
      {
        id: "fb_10",
        section: "rhythm",
        type: "mcq",
        marks: 4,
        prompt: "Which rest fills one completely silent bar in ANY time signature (3/4, 4/4, 6/8, or 9/8)?",
        visualHtml: `<div class="rhythm-card">Empty Full Measure Rest = ?</div>`,
        options: ["Half Rest", "Dotted Half Rest", "Whole Rest (hanging under line 4)", "Breve"],
        answerIndex: 2,
        explain: "A Whole Rest hangs under the 4th line and acts as a full-measure rest in every time signature!",
      },

      // INTERVALS (16 marks)
      {
        id: "fb_11",
        section: "intervals",
        type: "staff_place",
        marks: 6,
        clef: "treble",
        prompt: "Place ONE note on the staff to build a Minor 3rd ABOVE G4:",
        givenNotes: [{ letter: "G", octave: 4, accidental: "" }],
        expectedNotes: [{ letter: "B", octave: 4, accidental: "b" }],
        maxNotes: 1,
        explain: "G to B4 is a Major 3rd (4 semitones); lowering B to B♭4 gives 3 semitones = Minor 3rd!",
      },
      {
        id: "fb_12",
        section: "intervals",
        type: "staff_place",
        marks: 5,
        clef: "treble",
        prompt: "Place ONE note to build a Perfect 5th ABOVE B♭3:",
        givenNotes: [{ letter: "B", octave: 3, accidental: "b" }],
        expectedNotes: [{ letter: "F", octave: 4, accidental: "" }],
        maxNotes: 1,
        explain: "B♭ Major has B♭ and E♭, so F4 is natural (7 semitones above B♭3) = Perfect 5th!",
      },
      {
        id: "fb_13",
        section: "intervals",
        type: "mcq",
        marks: 5,
        prompt: "Rule of 9: What is the inversion of a Diminished 7th?",
        visualHtml: `<div class="rule9-card"><span class="rule9-badge">RULE OF 9</span> Diminished 7th inverted → ?</div>`,
        options: ["Minor 2nd", "Major 2nd", "Augmented 2nd", "Diminished 2nd"],
        answerIndex: 2,
        explain: "9 − 7 = 2, and Diminished flips to Augmented → Augmented 2nd!",
      },

      // CHORDS & HARMONY (16 marks)
      {
        id: "fb_14",
        section: "chords",
        type: "staff_place",
        marks: 6,
        clef: "treble",
        prompt: "Build a D Major root-position triad on the staff (D4 – F♯4 – A4):",
        givenNotes: [],
        expectedNotes: [
          { letter: "D", octave: 4, accidental: "" },
          { letter: "F", octave: 4, accidental: "#" },
          { letter: "A", octave: 4, accidental: "" },
        ],
        maxNotes: 3,
        explain: "D Major triad needs D4, F♯4 (sharp!), and A4.",
      },
      {
        id: "fb_15",
        section: "chords",
        type: "staff_place",
        marks: 5,
        clef: "treble",
        prompt: "Build an E minor root-position triad on the staff (E4 – G4 – B4):",
        givenNotes: [],
        expectedNotes: [
          { letter: "E", octave: 4, accidental: "" },
          { letter: "G", octave: 4, accidental: "" },
          { letter: "B", octave: 4, accidental: "" },
        ],
        maxNotes: 3,
        explain: "E minor stacks line 1 (E4), line 2 (G4), and line 3 (B4).",
      },
      {
        id: "fb_16",
        section: "chords",
        type: "mcq",
        marks: 5,
        prompt: "In F Major, what are the 4 notes of the Dominant 7th chord (V7 = C7)?",
        visualHtml: `<div class="rhythm-card">V7 in F Major (Root = C)</div>`,
        options: ["C – E♭ – G – B♭", "C – E – G – B♭", "C – E – G – B♮", "G – B – D – F"],
        answerIndex: 1,
        explain: "C Major triad (C–E–G) + minor 7th (B♭, matching F Major's key signature!) = C–E–G–B♭.",
      },

      // MELODY & SCORE ANALYSIS (14 marks)
      {
        id: "fb_17",
        section: "analysis",
        type: "dropdown",
        marks: 8,
        prompt: "Score Analysis: Examine this 1-flat excerpt and answer all 4 questions:",
        visualHtml: renderKeySigAndNotesSVG({
          clef: "treble",
          flats: 1,
          notes: [
            { letter: "F", octave: 4, label: "F" },
            { letter: "A", octave: 4, label: "A" },
            { letter: "C", octave: 5, label: "C" },
            { letter: "E", octave: 4, label: "E" },
          ],
        }),
        parts: [
          { label: "Major Key", options: ["C Major", "F Major", "B♭ Major", "G Major"], answer: "F Major" },
          { label: "Relative Minor Key", options: ["D minor", "G minor", "A minor", "E minor"], answer: "D minor" },
          { label: "Triad formed by notes 1–3 (F–A–C)", options: ["I (F Major)", "IV (B♭ Major)", "V (C Major)", "vi (D minor)"], answer: "I (F Major)" },
          { label: "Scale degree name of note 4 (E4)", options: ["Tonic", "Dominant", "Leading Tone", "Supertonic"], answer: "Leading Tone" },
        ],
        explain: "1 flat = F Major / D minor; F–A–C is Tonic I; E4 is degree 7 (Leading Tone).",
      },
      {
        id: "fb_18",
        section: "analysis",
        type: "mcq",
        marks: 6,
        prompt: "A choir ends a peaceful piece with [ IV → I ]. Which cadence name is tested on RCM L6?",
        visualHtml: `<div class="rhythm-card">IV → I ('Amen' Ending)</div>`,
        options: ["Authentic Cadence", "Half Cadence", "Plagal Cadence", "Deceptive Cadence"],
        answerIndex: 2,
        explain: "IV → I is the Plagal Cadence (nicknamed the 'Amen' cadence!).",
      },

      // TERMS, SIGNS & HISTORY (12 marks)
      {
        id: "fb_19",
        section: "terms",
        type: "matching",
        marks: 6,
        prompt: "Match each RCM Level 6 dynamic or articulation sign to its meaning:",
        pairs: [
          { left: "sfz (sforzando)", right: "Sudden strong accent on one note/chord" },
          { left: "tenuto (ten.)", right: "Hold note for full value" },
          { left: "marcato", right: "Marked / emphasized" },
          { left: "smorzando", right: "Dying away (softer & slower)" },
        ],
        optionsPool: [
          "Sudden strong accent on one note/chord",
          "Hold note for full value",
          "Marked / emphasized",
          "Dying away (softer & slower)",
          "Very fast and lively",
        ],
        explain: "sfz = sudden strong accent, tenuto = full value, marcato = marked, smorzando = dying away.",
      },
      {
        id: "fb_20",
        section: "terms",
        type: "matching",
        marks: 6,
        prompt: "Match each composer / form fact to its era:",
        pairs: [
          { left: "Two-Part Inventions & Well-Tempered Clavier", right: "J. S. Bach (Baroque)" },
          { left: "Sonata-Allegro (Exposition–Development–Recap)", right: "W. A. Mozart (Classical)" },
          { left: "Terraced Dynamics (sudden forte ↔ piano)", right: "Baroque Era" },
        ],
        optionsPool: [
          "J. S. Bach (Baroque)",
          "W. A. Mozart (Classical)",
          "Baroque Era",
          "Romantic Era",
        ],
        explain: "Bach (Baroque) = Inventions & terraced dynamics; Mozart (Classical) = Sonata-Allegro form.",
      },
    ],
  },
];
