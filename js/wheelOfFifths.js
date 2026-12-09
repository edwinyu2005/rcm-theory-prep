const n = (letter, octave, label = letter) => ({ letter, octave, label });

export const WHEEL_SLICES = [
  {
    idx: 0,
    clockLabel: "12:00",
    major: "C Major",
    minor: "A minor",
    shortMajor: "C",
    shortMinor: "Am",
    sharps: 0,
    flats: 0,
    rimLabel: "0",
    accidentalLetters: [],
    accidentalsText: "Zero sharps, zero flats (all white keys!)",
    side: "top",
    majorMidis: [60, 64, 67, 72],
    minorMidis: [57, 60, 64, 69],
    majorTonic: {
      treble: [n("C", 4), n("E", 4), n("G", 4), n("C", 5)],
      bass: [n("C", 3), n("E", 3), n("G", 3), n("C", 4)],
    },
    minorTonic: {
      treble: [n("A", 4), n("C", 5), n("E", 5), n("A", 5)],
      bass: [n("A", 2), n("C", 3), n("E", 3), n("A", 3)],
    },
    storyTip: "12 o'clock is Home Base! C Major & A minor need zero sharps and zero flats.",
    minorStoryTip: "A minor is C Major's Relative Minor twin! Broken tonic arpeggio: A – C – E – A (all white keys!).",
  },
  {
    idx: 1,
    clockLabel: "1:00",
    major: "G Major",
    minor: "E minor",
    shortMajor: "G",
    shortMinor: "Em",
    sharps: 1,
    flats: 0,
    rimLabel: "1♯",
    accidentalLetters: ["F"],
    accidentalsText: "1 sharp: F♯",
    side: "sharp",
    majorMidis: [67, 71, 74, 79],
    minorMidis: [64, 67, 71, 76],
    majorTonic: {
      treble: [n("G", 4), n("B", 4), n("D", 5), n("G", 5)],
      bass: [n("G", 2), n("B", 2), n("D", 3), n("G", 3)],
    },
    minorTonic: {
      treble: [n("E", 4), n("G", 4), n("B", 4), n("E", 5)],
      bass: [n("E", 2), n("G", 2), n("B", 2), n("E", 3)],
    },
    storyTip: "Jump 1 step clockwise (a Perfect 5th up from C → G) and add your first sharp: Father (F♯)!",
    minorStoryTip: "E minor shares G Major's 1 sharp (F♯). Its broken tonic arpeggio is E – G – B – E!",
  },
  {
    idx: 2,
    clockLabel: "2:00",
    major: "D Major",
    minor: "B minor",
    shortMajor: "D",
    shortMinor: "Bm",
    sharps: 2,
    flats: 0,
    rimLabel: "2♯",
    accidentalLetters: ["F", "C"],
    accidentalsText: "2 sharps: F♯, C♯",
    side: "sharp",
    majorMidis: [62, 66, 69, 74],
    minorMidis: [59, 62, 66, 71],
    majorTonic: {
      treble: [n("D", 4), n("F", 4, "F♯"), n("A", 4), n("D", 5)],
      bass: [n("D", 3), n("F", 3, "F♯"), n("A", 3), n("D", 4)],
    },
    minorTonic: {
      treble: [n("B", 3), n("D", 4), n("F", 4, "F♯"), n("B", 4)],
      bass: [n("B", 2), n("D", 3), n("F", 3, "F♯"), n("B", 3)],
    },
    storyTip: "Up a 5th from G → D! Keep F♯ and add Charles (C♯). Look how F♯ sits right inside D–F♯–A–D!",
    minorStoryTip: "B minor uses 2 sharps (F♯, C♯). Notice how the F♯ in the key signature lifts the 5th of B–D–F♯–B!",
  },
  {
    idx: 3,
    clockLabel: "3:00",
    major: "A Major",
    minor: "F♯ minor",
    shortMajor: "A",
    shortMinor: "F♯m",
    sharps: 3,
    flats: 0,
    rimLabel: "3♯",
    accidentalLetters: ["F", "C", "G"],
    accidentalsText: "3 sharps: F♯, C♯, G♯",
    side: "sharp",
    majorMidis: [69, 73, 76, 81],
    minorMidis: [66, 69, 73, 78],
    majorTonic: {
      treble: [n("A", 4), n("C", 5, "C♯"), n("E", 5), n("A", 5)],
      bass: [n("A", 2), n("C", 3, "C♯"), n("E", 3), n("A", 3)],
    },
    minorTonic: {
      treble: [n("F", 4, "F♯"), n("A", 4), n("C", 5, "C♯"), n("F", 5, "F♯")],
      bass: [n("F", 2, "F♯"), n("A", 2), n("C", 3, "C♯"), n("F", 3, "F♯")],
    },
    storyTip: "3 o'clock = 3 sharps! Father (F♯), Charles (C♯), Goes (G♯) turn C into C♯ inside A–C♯–E–A!",
    minorStoryTip: "F♯ minor shares A Major's 3 sharps! Both F♯ and C♯ appear in F♯–A–C♯–F♯!",
  },
  {
    idx: 4,
    clockLabel: "4:00",
    major: "E Major",
    minor: "C♯ minor",
    shortMajor: "E",
    shortMinor: "C♯m",
    sharps: 4,
    flats: 0,
    rimLabel: "4♯",
    accidentalLetters: ["F", "C", "G", "D"],
    accidentalsText: "4 sharps: F♯, C♯, G♯, D♯",
    side: "sharp",
    majorMidis: [64, 68, 71, 76],
    minorMidis: [61, 64, 68, 73],
    majorTonic: {
      treble: [n("E", 4), n("G", 4, "G♯"), n("B", 4), n("E", 5)],
      bass: [n("E", 2), n("G", 2, "G♯"), n("B", 2), n("E", 3)],
    },
    minorTonic: {
      treble: [n("C", 4, "C♯"), n("E", 4), n("G", 4, "G♯"), n("C", 5, "C♯")],
      bass: [n("C", 3, "C♯"), n("E", 3), n("G", 3, "G♯"), n("C", 4, "C♯")],
    },
    storyTip: "4 o'clock = 4 sharps! Father Charles Goes Down (F♯, C♯, G♯, D♯). E Major tonic: E–G♯–B–E!",
    minorStoryTip: "C♯ minor uses the same 4 sharps! Both C♯ and G♯ come right from F♯–C♯–G♯–D♯: C♯–E–G♯–C♯!",
  },
  {
    idx: 5,
    clockLabel: "5:00",
    major: "B Major",
    minor: "G♯ minor",
    shortMajor: "B",
    shortMinor: "G♯m",
    sharps: 5,
    flats: 0,
    rimLabel: "5♯",
    accidentalLetters: ["F", "C", "G", "D", "A"],
    accidentalsText: "5 sharps: F♯, C♯, G♯, D♯, A♯",
    side: "sharp",
    majorMidis: [59, 63, 66, 71],
    minorMidis: [68, 71, 75, 80],
    majorTonic: {
      treble: [n("B", 3), n("D", 4, "D♯"), n("F", 4, "F♯"), n("B", 4)],
      bass: [n("B", 2), n("D", 3, "D♯"), n("F", 3, "F♯"), n("B", 3)],
    },
    minorTonic: {
      treble: [n("G", 4, "G♯"), n("B", 4), n("D", 5, "D♯"), n("G", 5, "G♯")],
      bass: [n("G", 2, "G♯"), n("B", 2), n("D", 3, "D♯"), n("G", 3, "G♯")],
    },
    storyTip: "5 o'clock = 5 sharps! Father Charles Goes Down And (A♯). B Major tonic: B–D♯–F♯–B!",
    minorStoryTip: "G♯ minor shares B Major's 5 sharps! Hear the moody broken arpeggio: G♯–B–D♯–G♯!",
  },
  {
    idx: 6,
    clockLabel: "6:00",
    major: "F♯ / G♭ Major",
    minor: "D♯m / E♭m",
    shortMajor: "F♯/G♭",
    shortMinor: "D♯m/E♭m",
    sharps: 6,
    flats: 6,
    rimLabel: "6♯/♭",
    accidentalLetters: ["F", "C", "G", "D", "A", "E"],
    accidentalsText: "6 sharps (F♯–E♯) OR 6 flats (B♭–C♭) — Enharmonic Twins!",
    side: "bottom",
    majorMidis: [66, 70, 73, 78],
    minorMidis: [63, 66, 70, 75],
    majorTonic: {
      treble: [n("F", 4, "F♯"), n("A", 4, "A♯"), n("C", 5, "C♯"), n("F", 5, "F♯")],
      bass: [n("F", 2, "F♯"), n("A", 2, "A♯"), n("C", 3, "C♯"), n("F", 3, "F♯")],
    },
    minorTonic: {
      treble: [n("D", 4, "D♯"), n("F", 4, "F♯"), n("A", 4, "A♯"), n("D", 5, "D♯")],
      bass: [n("D", 3, "D♯"), n("F", 3, "F♯"), n("A", 3, "A♯"), n("D", 4, "D♯")],
    },
    storyTip: "6 o'clock is where Sharp Side and Flat Side meet! F♯–A♯–C♯–F♯ and G♭–B♭–D♭–G♭ use the same piano keys.",
    minorStoryTip: "D♯ minor (6♯) & E♭ minor (6♭) are Enharmonic Twins too! Same moody black-key arpeggio!",
  },
  {
    idx: 7,
    clockLabel: "7:00",
    major: "D♭ Major",
    minor: "B♭ minor",
    shortMajor: "D♭",
    shortMinor: "B♭m",
    sharps: 0,
    flats: 5,
    rimLabel: "5♭",
    accidentalLetters: ["B", "E", "A", "D", "G"],
    accidentalsText: "5 flats: B♭, E♭, A♭, D♭, G♭",
    side: "flat",
    majorMidis: [61, 65, 68, 73],
    minorMidis: [58, 61, 65, 70],
    majorTonic: {
      treble: [n("D", 4, "D♭"), n("F", 4), n("A", 4, "A♭"), n("D", 5, "D♭")],
      bass: [n("D", 3, "D♭"), n("F", 3), n("A", 3, "A♭"), n("D", 4, "D♭")],
    },
    minorTonic: {
      treble: [n("B", 3, "B♭"), n("D", 4, "D♭"), n("F", 4), n("B", 4, "B♭")],
      bass: [n("B", 2, "B♭"), n("D", 3, "D♭"), n("F", 3), n("B", 3, "B♭")],
    },
    storyTip: "Turning counter-clockwise from 12 adds flats! 5 flats = B-E-A-D-G. Tonic: D♭–F–A♭–D♭!",
    minorStoryTip: "B♭ minor shares D♭ Major's 5 flats! Hear the warm dark B♭–D♭–F–B♭ broken arpeggio!",
  },
  {
    idx: 8,
    clockLabel: "8:00",
    major: "A♭ Major",
    minor: "F minor",
    shortMajor: "A♭",
    shortMinor: "Fm",
    sharps: 0,
    flats: 4,
    rimLabel: "4♭",
    accidentalLetters: ["B", "E", "A", "D"],
    accidentalsText: "4 flats: B♭, E♭, A♭, D♭",
    side: "flat",
    majorMidis: [68, 72, 75, 80],
    minorMidis: [65, 68, 72, 77],
    majorTonic: {
      treble: [n("A", 4, "A♭"), n("C", 5), n("E", 5, "E♭"), n("A", 5, "A♭")],
      bass: [n("A", 2, "A♭"), n("C", 3), n("E", 3, "E♭"), n("A", 3, "A♭")],
    },
    minorTonic: {
      treble: [n("F", 4), n("A", 4, "A♭"), n("C", 5), n("F", 5)],
      bass: [n("F", 2), n("A", 2, "A♭"), n("C", 3), n("F", 3)],
    },
    storyTip: "4 flats = B-E-A-D! Notice how 2nd-to-last flat is A♭ → A♭–C–E♭–A♭!",
    minorStoryTip: "F minor borrows the exact same 4 flats! Only the 3rd note A♭ is flatted inside F–A♭–C–F.",
  },
  {
    idx: 9,
    clockLabel: "9:00",
    major: "E♭ Major",
    minor: "C minor",
    shortMajor: "E♭",
    shortMinor: "Cm",
    sharps: 0,
    flats: 3,
    rimLabel: "3♭",
    accidentalLetters: ["B", "E", "A"],
    accidentalsText: "3 flats: B♭, E♭, A♭",
    side: "flat",
    majorMidis: [63, 67, 70, 75],
    minorMidis: [60, 63, 67, 72],
    majorTonic: {
      treble: [n("E", 4, "E♭"), n("G", 4), n("B", 4, "B♭"), n("E", 5, "E♭")],
      bass: [n("E", 2, "E♭"), n("G", 2), n("B", 2, "B♭"), n("E", 3, "E♭")],
    },
    minorTonic: {
      treble: [n("C", 4), n("E", 4, "E♭"), n("G", 4), n("C", 5)],
      bass: [n("C", 3), n("E", 3, "E♭"), n("G", 3), n("C", 4)],
    },
    storyTip: "9 o'clock = 3 steps left from 12:00 → 3 flats! E♭ Major tonic: E♭–G–B♭–E♭.",
    minorStoryTip: "C minor is Beethoven's dramatic key! Same 3 flats, giving C–E♭–G–C its stormy middle E♭!",
  },
  {
    idx: 10,
    clockLabel: "10:00",
    major: "B♭ Major",
    minor: "G minor",
    shortMajor: "B♭",
    shortMinor: "Gm",
    sharps: 0,
    flats: 2,
    rimLabel: "2♭",
    accidentalLetters: ["B", "E"],
    accidentalsText: "2 flats: B♭, E♭",
    side: "flat",
    majorMidis: [58, 62, 65, 70],
    minorMidis: [67, 70, 74, 79],
    majorTonic: {
      treble: [n("B", 3, "B♭"), n("D", 4), n("F", 4), n("B", 4, "B♭")],
      bass: [n("B", 2, "B♭"), n("D", 3), n("F", 3), n("B", 3, "B♭")],
    },
    minorTonic: {
      treble: [n("G", 4), n("B", 4, "B♭"), n("D", 5), n("G", 5)],
      bass: [n("G", 2), n("B", 2, "B♭"), n("D", 3), n("G", 3)],
    },
    storyTip: "2 steps left from 12:00 → 2 flats (B♭, E♭)! Look: B♭ sits right below the staff on Treble!",
    minorStoryTip: "G minor uses the same 2 flats! G–B♭–D–G lowers the B to B♭ for that minor colour!",
  },
  {
    idx: 11,
    clockLabel: "11:00",
    major: "F Major",
    minor: "D minor",
    shortMajor: "F",
    shortMinor: "Dm",
    sharps: 0,
    flats: 1,
    rimLabel: "1♭",
    accidentalLetters: ["B"],
    accidentalsText: "1 flat: B♭",
    side: "flat",
    majorMidis: [65, 69, 72, 77],
    minorMidis: [62, 65, 69, 74],
    majorTonic: {
      treble: [n("F", 4), n("A", 4), n("C", 5), n("F", 5)],
      bass: [n("F", 2), n("A", 2), n("C", 3), n("F", 3)],
    },
    minorTonic: {
      treble: [n("D", 4), n("F", 4), n("A", 4), n("D", 5)],
      bass: [n("D", 3), n("F", 3), n("A", 3), n("D", 4)],
    },
    storyTip: "Turn 1 step LEFT (down a 5th from C → F) and add your very first flat: Battle (B♭)!",
    minorStoryTip: "D minor shares F Major's 1 flat (B♭). Notice how its broken arpeggio D–F–A–D uses all natural notes!",
  },
];

function polarToXY(cx, cy, r, angleDeg) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: Number((cx + r * Math.cos(rad)).toFixed(2)),
    y: Number((cy + r * Math.sin(rad)).toFixed(2)),
  };
}

function ringSectorPath(cx, cy, rInner, rOuter, startDeg, endDeg) {
  const p1 = polarToXY(cx, cy, rOuter, startDeg);
  const p2 = polarToXY(cx, cy, rOuter, endDeg);
  const p3 = polarToXY(cx, cy, rInner, endDeg);
  const p4 = polarToXY(cx, cy, rInner, startDeg);
  return `M ${p1.x} ${p1.y} A ${rOuter} ${rOuter} 0 0 1 ${p2.x} ${p2.y} L ${p3.x} ${p3.y} A ${rInner} ${rInner} 0 0 0 ${p4.x} ${p4.y} Z`;
}

export function renderWheelSVG({
  selectedIdx = 0,
  selectedRing = "major",
  mode = "clock",
  foundKeys = [],
  foundIdxs = [],
} = {}) {
  const cx = 260;
  const cy = 260;
  const rRim = 224;
  const rMid = 156;
  const rInner = 92;
  const foundKeySet = new Set([
    ...foundKeys,
    ...foundIdxs.map((idx) => `${idx}:major`),
  ]);
  const isChallenge = mode === "challenge";

  let wedgesSvg = "";

  WHEEL_SLICES.forEach((slice, i) => {
    const centerDeg = -90 + i * 30;
    const startDeg = centerDeg - 15;
    const endDeg = centerDeg + 15;

    const isSliceSel = !isChallenge && i === selectedIdx;
    const isMajorActive =
      (isSliceSel && selectedRing === "major") ||
      (isChallenge && foundKeySet.has(`${i}:major`));
    const isMinorActive =
      (isSliceSel && selectedRing === "minor") ||
      (isChallenge && foundKeySet.has(`${i}:minor`));

    let outerFill = "#f8f7f4";
    if (slice.side === "top") outerFill = "#fef3c7";
    else if (slice.side === "sharp") outerFill = "#ecfdf5";
    else if (slice.side === "flat") outerFill = "#eff6ff";
    else if (slice.side === "bottom") outerFill = "#f3e8ff";

    let innerFill = mode === "twins" ? "#fef3c7" : "#ffffff";

    if (isMajorActive) {
      outerFill = "#81b64c";
      if (!isMinorActive) innerFill = "#d9f99d";
    }
    if (isMinorActive) {
      innerFill = "#7c3aed";
      if (!isMajorActive) outerFill = "#ede9fe";
    }

    const outerPath = ringSectorPath(cx, cy, rMid, rRim, startDeg, endDeg);
    const innerPath = ringSectorPath(cx, cy, rInner, rMid, startDeg, endDeg);
    const outerPos = polarToXY(cx, cy, (rMid + rRim) / 2, centerDeg);
    const innerPos = polarToXY(cx, cy, (rInner + rMid) / 2, centerDeg);
    const rimPos = polarToXY(cx, cy, rRim + 18, centerDeg);

    const outerTextColor = isMajorActive ? "#ffffff" : "#262421";
    const innerTextColor = isMinorActive
      ? "#ffffff"
      : isMajorActive
      ? "#14532d"
      : "#475569";

    wedgesSvg += `
      <g class="wheel-wedge wheel-wedge-major ${isMajorActive ? "is-selected" : ""}" data-wheel-slice="${i}" data-wheel-ring="major" role="button" tabindex="0" aria-label="${slice.major}">
        <path d="${outerPath}" fill="${outerFill}" stroke="${isMajorActive ? "#262421" : "#cbd5e1"}" stroke-width="${isMajorActive ? "3.4" : "1.8"}"/>
        <text x="${outerPos.x}" y="${outerPos.y + 7}" text-anchor="middle" font-size="${slice.shortMajor.length > 3 ? "15.5" : "21"}" font-weight="900" fill="${outerTextColor}">${slice.shortMajor}</text>
      </g>
      <g class="wheel-wedge wheel-wedge-minor ${isMinorActive ? "is-selected" : ""}" data-wheel-slice="${i}" data-wheel-ring="minor" role="button" tabindex="0" aria-label="${slice.minor}">
        <path d="${innerPath}" fill="${innerFill}" stroke="${isMinorActive ? "#262421" : "#cbd5e1"}" stroke-width="${isMinorActive ? "3.2" : "1.6"}"/>
        <text x="${innerPos.x}" y="${innerPos.y + 5}" text-anchor="middle" font-size="${slice.shortMinor.length > 4 ? "11.5" : "15"}" font-weight="800" fill="${innerTextColor}">${slice.shortMinor}</text>
      </g>
      ${
        !isChallenge
          ? `<text x="${rimPos.x}" y="${rimPos.y + 5}" text-anchor="middle" font-size="14" font-weight="900" fill="#475569" pointer-events="none">${slice.rimLabel}</text>`
          : ""
      }
    `;
  });

  const activeSlice = WHEEL_SLICES[selectedIdx] || WHEEL_SLICES[0];
  const isMinor = !isChallenge && selectedRing === "minor";
  const hubStroke = isMinor ? "#8b5cf6" : "#5d8a32";
  const hubTopColor = isMinor ? "#c4b5fd" : "#a3e635";
  const hubTop = isChallenge ? "TAP A" : `${activeSlice.rimLabel} · ${isMinor ? "MINOR" : "MAJOR"}`;
  const hubMain = isChallenge ? "SLICE!" : isMinor ? activeSlice.shortMinor : activeSlice.shortMajor;
  const hubSub = isChallenge
    ? `${foundKeySet.size}/6 Found`
    : isMinor
    ? `Twin: ${activeSlice.shortMajor}`
    : `Twin: ${activeSlice.shortMinor}`;

  return `
    <svg class="wheel-svg" width="520" height="520" viewBox="0 0 520 520" role="img" aria-label="Interactive Wheel of Fifths">
      <circle cx="${cx}" cy="${cy}" r="254" fill="#ffffff" stroke="#dddad3" stroke-width="2.5"/>
      ${wedgesSvg}
      <circle cx="${cx}" cy="${cy}" r="${rInner - 3}" fill="#262421" stroke="${hubStroke}" stroke-width="4.5"/>
      <text x="${cx}" y="${cy - 24}" text-anchor="middle" font-size="14.5" font-weight="800" fill="${hubTopColor}">${hubTop}</text>
      <text x="${cx}" y="${cy + 9}" text-anchor="middle" font-size="${hubMain.length > 3 ? "21" : "28"}" font-weight="900" fill="#ffffff">${hubMain}</text>
      <text x="${cx}" y="${cy + 36}" text-anchor="middle" font-size="${hubSub.length > 9 ? "13" : "15"}" font-weight="800" fill="#c3c2bf">${hubSub}</text>
    </svg>
  `.trim();
}

export const WHEEL_OF_FIFTHS_LESSON = {
  weekId: "wheel_of_fifths",
  levelTag: "Masterclass",
  title: "The Wheel of Fifths",
  bookPointer: "Celebrate Theory L6 · Circle of Fifths",
  bookSkipLabel: "Finish Wheel of Fifths Masterclass",
  steps: [
    {
      id: "wof_s1",
      type: "wheel_lab",
      mode: "clock",
      label: "Sharp Side",
      title: "1. Turn Right for Sharps (Outer Major + Inner Minor!)",
      coachText:
        "Think of the Wheel like a clock! Tap the OUTER ring for Major or the INNER ring for Minor — watch how every slice plays its broken tonic notes and lights them up on the staff!",
      trick: "Clockwise = +5 notes up & +1 sharp in Father Charles Goes Down And Ends Battle order!",
      initialIdx: 1,
      initialRing: "major",
    },
    {
      id: "wof_s2",
      type: "wheel_lab",
      mode: "flats",
      label: "Flat Side",
      title: "2. Turn Left for Flats & Meet 6 O'Clock!",
      coachText:
        "Start at 12 o'clock (C) and turn LEFT (counter-clockwise)! Each step left goes DOWN a 5th (C → F → B♭ → E♭ → A♭ → D♭) and adds ONE flat. Tap any outer or inner wedge to hear & see its 4 tonic notes!",
      trick: "Turn Left = +1 flat in B-E-A-D-G-C-F order! Notice how 9 o'clock = 3 steps left = 3 flats!",
      initialIdx: 11,
      initialRing: "major",
    },
    {
      id: "wof_s3",
      type: "wheel_lab",
      mode: "twins",
      label: "Minor Twins",
      title: "3. Tap the Inner Ring for Minor Twins!",
      coachText:
        "Every Major slice (outer ring) has a Relative Minor twin sitting right underneath it on the INNER ring! Tap the inner Minor wedges to hear their broken Minor tonic arpeggios and watch their 4 notes on the lines!",
      trick: "Outer Major → Inner Minor share the EXACT same key signature! Count 3 semitones DOWN to find the Minor tonic.",
      initialIdx: 0,
      initialRing: "minor",
    },
    {
      id: "wof_s4",
      type: "wheel_lab",
      mode: "challenge",
      label: "Wheel Game",
      title: "4. Dual-Ring Wheel Explorer (6 Quests!)",
      coachText:
        "Pay attention to whether a quest asks for the OUTER Major ring or the INNER Minor ring, then tap the exact spot on the wheel!",
      trick: "Outer ring = Major (sunny!). Inner ring = Relative Minor (moody!).",
      challenges: [
        { targetIdx: 0, targetRing: "major", prompt: "Tap 12 o'clock OUTER ring (C Major, 0 sharps/flats)!", hint: "Outer wedge at the very top!" },
        { targetIdx: 2, targetRing: "major", prompt: "Tap the OUTER Major key with 2 SHARPS (2:00)!", hint: "1:00 is G (1♯), so 2:00 outer ring is D Major!" },
        { targetIdx: 0, targetRing: "minor", prompt: "Tap the INNER Relative Minor twin of C Major (A minor)!", hint: "Inner purple-ring wedge right under C at 12:00!" },
        { targetIdx: 11, targetRing: "major", prompt: "Tap the OUTER Major key with 1 FLAT (11:00)!", hint: "1 step left from C at 11 o'clock!" },
        { targetIdx: 9, targetRing: "minor", prompt: "Tap C minor on the INNER ring (9 o'clock, 3 flats)!", hint: "Inside E♭ Major at 9 o'clock!" },
        { targetIdx: 1, targetRing: "minor", prompt: "Tap E minor on the INNER ring (1 o'clock, 1 sharp)!", hint: "Inside G Major at 1 o'clock!" },
      ],
    },
    {
      id: "wof_s5",
      type: "diagnostic",
      label: "Quiz",
      title: "5. Wheel of Fifths Mastery Check (6 Questions)",
      coachText: "Pass 5/6 (80%+) to earn +50 XP and unlock the Wheel Wizard trophy badge!",
      trick: "Picture the clock in your head: 1–5 o'clock = 1♯–5♯; 11–7 o'clock = 1♭–5♭!",
      questions: [
        {
          id: "wof_q1",
          signature: "diag:wof_q1",
          prompt: "If you start at G Major (1:00) and move 2 steps CLOCKWISE, which key do you land on?",
          hint: "1:00 G → 2:00 D → 3:00 ?",
          visualHtml: `<div class="rhythm-card">1:00 (G)  +2 steps clockwise → ?</div>`,
          audioAction: null,
          options: ["D Major (2♯)", "A Major (3♯)", "E Major (4♯)", "F Major (1♭)"],
          answerIndex: 1,
          explanation: "3 o'clock is A Major (3 sharps).",
        },
        {
          id: "wof_q2",
          signature: "diag:wof_q2",
          prompt: "Which Relative Minor twin sits inside the E♭ Major slice (9:00, 3 flats)?",
          hint: "Count 3 semitones down from E♭!",
          visualHtml: `<div class="rhythm-card">9:00 · Outer: E♭ Major  |  Inner: ?</div>`,
          audioAction: null,
          options: ["G minor", "C minor", "F minor", "B♭ minor"],
          answerIndex: 1,
          explanation: "E♭ Major and C minor share the 9 o'clock (3 flats) slice.",
        },
        {
          id: "wof_q3",
          signature: "diag:wof_q3",
          prompt: "Moving 1 step COUNTER-CLOCKWISE (left) on the wheel jumps by what interval?",
          hint: "C down to F (or C up to F is a 4th, C down to F is a 5th)!",
          visualHtml: `<div class="rhythm-card">12:00 (C)  ← 1 step left  11:00 (F)</div>`,
          audioAction: null,
          options: ["Down a Perfect 5th (or up a 4th)", "Up a Major 2nd", "Down a 3rd", "Up a Perfect 5th"],
          answerIndex: 0,
          explanation: "Clockwise = up a Perfect 5th; Counter-clockwise = down a Perfect 5th.",
        },
        {
          id: "wof_q4",
          signature: "diag:wof_q4",
          prompt: "Which two Enharmonic Twin Major keys meet at 6 o'clock at the bottom of the wheel?",
          hint: "6 sharps vs. 6 flats!",
          visualHtml: `<div class="rhythm-card">6:00 Bottom of the Wheel</div>`,
          audioAction: null,
          options: ["B and C♭", "F♯ and G♭", "D♭ and C♯", "E and F♭"],
          answerIndex: 1,
          explanation: "F♯ Major (6♯) and G♭ Major (6♭) meet at 6 o'clock.",
        },
        {
          id: "wof_q5",
          signature: "diag:wof_q5",
          prompt: "How many flats does the 8 o'clock slice (A♭ Major / F minor) have?",
          hint: "Count steps left from 12:00: 11 (1♭), 10 (2♭), 9 (3♭), 8 (?)",
          visualHtml: `<div class="rhythm-card">8:00 · A♭ Major / F minor</div>`,
          audioAction: null,
          options: ["2 flats", "3 flats", "4 flats", "5 flats"],
          answerIndex: 2,
          explanation: "8 o'clock is 4 steps left from 12:00 → 4 flats (B♭, E♭, A♭, D♭).",
        },
        {
          id: "wof_q6",
          signature: "diag:wof_q6",
          prompt: "At 5 o'clock (5 sharps), which Major and Relative Minor twins live together?",
          hint: "F-C-G-D-A → 1 semitone above A♯ = ?",
          visualHtml: `<div class="rhythm-card">5:00 · 5 Sharps</div>`,
          audioAction: null,
          options: ["E Major / C♯ minor", "B Major / G♯ minor", "D♭ Major / B♭ minor", "A Major / F♯ minor"],
          answerIndex: 1,
          explanation: "5 o'clock (5 sharps) = B Major / G♯ minor.",
        },
      ],
    },
    {
      id: "wof_s6",
      type: "summary",
      label: "Trophy",
      title: "Wheel Wizard Unlocked!",
      bookPointer: "Celebrate Theory L6 · Circle of Fifths",
      bookSkipLabel: "Claim +50 XP & Wheel Wizard Badge",
      passPct: 80,
    },
  ],
};
