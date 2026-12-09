// Pure deterministic SVG music notation & touch-friendly interactive piano
// Diatonic step system: C0=0, D0=1 ... C4=28, D4=29, E4=30 ...
// Treble bottom line = E4 (step 30), top line = F5 (step 38)
// Bass bottom line = G2 (step 18), top line = A3 (step 26)

const LINE_GAP = 12;
const STEP_Y = LINE_GAP / 2; // 6px per diatonic step
const STAFF_TOP_Y = 38;
const STAFF_BOTTOM_Y = STAFF_TOP_Y + LINE_GAP * 4; // 86

const LETTER_TO_OFFSET = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 };

export function noteToDiatonicStep(letter, octave) {
  return octave * 7 + LETTER_TO_OFFSET[letter.toUpperCase()];
}

function getBottomLineStep(clef) {
  return clef === "bass" ? noteToDiatonicStep("G", 2) : noteToDiatonicStep("E", 4);
}

function stepToY(step, clef) {
  const bottomStep = getBottomLineStep(clef);
  const diff = step - bottomStep; // 0 = bottom line, 8 = top line
  return STAFF_BOTTOM_Y - diff * STEP_Y;
}

function drawStaffLines(width) {
  let lines = "";
  for (let i = 0; i < 5; i++) {
    const y = STAFF_TOP_Y + i * LINE_GAP;
    lines += `<line x1="12" y1="${y}" x2="${width - 12}" y2="${y}" stroke="#334155" stroke-width="1.6"/>`;
  }
  return lines;
}

function drawClef(clef, x = 22) {
  if (clef === "bass") {
    // Stylized SVG Bass Clef centered around F3 line (line 2 from top = STAFF_TOP_Y + 12)
    const fy = STAFF_TOP_Y + LINE_GAP;
    return `
      <g transform="translate(${x}, ${STAFF_TOP_Y})" fill="#1e293b" stroke="#1e293b">
        <circle cx="8" cy="${LINE_GAP}" r="4.5"/>
        <path d="M8 ${LINE_GAP} C 22 -4, 34 10, 26 26 C 21 36, 10 42, 3 45" fill="none" stroke-width="3.6" stroke-linecap="round"/>
        <circle cx="35" cy="${LINE_GAP - 5}" r="2.3" stroke="none"/>
        <circle cx="35" cy="${LINE_GAP + 5}" r="2.3" stroke="none"/>
      </g>
    `;
  }

  // Stylized crisp SVG Treble Clef centered on G4 line (STAFF_BOTTOM_Y - 12)
  return `
    <g transform="translate(${x}, ${STAFF_TOP_Y - 14})" fill="none" stroke="#1e293b" stroke-linecap="round" stroke-linejoin="round">
      <path d="M18 68 C 8 68, 6 57, 14 51 C 22 46, 30 53, 27 61 C 24 68, 12 67, 10 56 C 8 42, 26 30, 25 14 C 25 4, 17 0, 15 9 C 13 20, 18 46, 18 70 C 18 78, 12 81, 8 76" stroke-width="3.1"/>
      <circle cx="9" cy="76" r="2.6" fill="#1e293b" stroke="none"/>
    </g>
  `;
}

function drawAccidental(accidental, x, y) {
  if (!accidental) return "";
  if (accidental === "#") {
    return `
      <g stroke="#1e293b" stroke-width="1.8" stroke-linecap="round">
        <line x1="${x - 3}" y1="${y - 10}" x2="${x - 3}" y2="${y + 10}"/>
        <line x1="${x + 3}" y1="${y - 11}" x2="${x + 3}" y2="${y + 9}"/>
        <line x1="${x - 7}" y1="${y - 3}" x2="${x + 7}" y2="${y - 6}"/>
        <line x1="${x - 7}" y1="${y + 5}" x2="${x + 7}" y2="${y + 2}"/>
      </g>
    `;
  }
  if (accidental === "b") {
    return `
      <g stroke="#1e293b" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <line x1="${x - 4}" y1="${y - 14}" x2="${x - 4}" y2="${y + 5}"/>
        <path d="M${x - 4} ${y - 1} C ${x + 5} ${y - 5}, ${x + 6} ${y + 3}, ${x - 4} ${y + 5}"/>
      </g>
    `;
  }
  if (accidental === "n") {
    return `
      <g stroke="#1e293b" stroke-width="1.8" stroke-linecap="round">
        <line x1="${x - 3.5}" y1="${y - 11}" x2="${x - 3.5}" y2="${y + 5}"/>
        <line x1="${x + 3.5}" y1="${y - 5}" x2="${x + 3.5}" y2="${y + 11}"/>
        <line x1="${x - 3.5}" y1="${y - 4}" x2="${x + 3.5}" y2="${y - 6}"/>
        <line x1="${x - 3.5}" y1="${y + 4}" x2="${x + 3.5}" y2="${y + 2}"/>
      </g>
    `;
  }
  if (accidental === "x") {
    return `
      <g stroke="#1e293b" stroke-width="2" stroke-linecap="round">
        <line x1="${x - 4.5}" y1="${y - 4.5}" x2="${x + 4.5}" y2="${y + 4.5}"/>
        <line x1="${x + 4.5}" y1="${y - 4.5}" x2="${x - 4.5}" y2="${y + 4.5}"/>
        <circle cx="${x - 4.5}" cy="${y - 4.5}" r="1.4" fill="#1e293b"/>
        <circle cx="${x + 4.5}" cy="${y - 4.5}" r="1.4" fill="#1e293b"/>
        <circle cx="${x - 4.5}" cy="${y + 4.5}" r="1.4" fill="#1e293b"/>
        <circle cx="${x + 4.5}" cy="${y + 4.5}" r="1.4" fill="#1e293b"/>
      </g>
    `;
  }
  if (accidental === "bb") {
    return drawAccidental("b", x - 5, y) + drawAccidental("b", x + 3, y);
  }
  return "";
}

function drawLedgerLinesForStep(step, clef, centerX) {
  const bottomStep = getBottomLineStep(clef);
  const diff = step - bottomStep;
  let svg = "";
  if (diff < 0) {
    for (let s = -2; s >= diff; s -= 2) {
      const y = STAFF_BOTTOM_Y - s * STEP_Y;
      svg += `<line x1="${centerX - 13}" y1="${y}" x2="${centerX + 13}" y2="${y}" stroke="#334155" stroke-width="1.6"/>`;
    }
  } else if (diff > 8) {
    for (let s = 10; s <= diff; s += 2) {
      const y = STAFF_BOTTOM_Y - s * STEP_Y;
      svg += `<line x1="${centerX - 13}" y1="${y}" x2="${centerX + 13}" y2="${y}" stroke="#334155" stroke-width="1.6"/>`;
    }
  }
  return svg;
}

const TREBLE_SHARP_STEPS = [
  noteToDiatonicStep("F", 5),
  noteToDiatonicStep("C", 5),
  noteToDiatonicStep("G", 5),
  noteToDiatonicStep("D", 5),
  noteToDiatonicStep("A", 4),
  noteToDiatonicStep("E", 5),
];

const TREBLE_FLAT_STEPS = [
  noteToDiatonicStep("B", 4),
  noteToDiatonicStep("E", 5),
  noteToDiatonicStep("A", 4),
  noteToDiatonicStep("D", 5),
  noteToDiatonicStep("G", 4),
  noteToDiatonicStep("C", 5),
];

const BASS_SHARP_STEPS = [
  noteToDiatonicStep("F", 3),
  noteToDiatonicStep("C", 3),
  noteToDiatonicStep("G", 3),
  noteToDiatonicStep("D", 3),
  noteToDiatonicStep("A", 2),
  noteToDiatonicStep("E", 3),
];

const BASS_FLAT_STEPS = [
  noteToDiatonicStep("B", 2),
  noteToDiatonicStep("E", 3),
  noteToDiatonicStep("A", 2),
  noteToDiatonicStep("D", 3),
  noteToDiatonicStep("G", 2),
  noteToDiatonicStep("C", 3),
];

export function renderKeySignatureSVG({ clef = "treble", sharps = 0, flats = 0 } = {}) {
  const width = sharps >= 6 || flats >= 6 ? 256 : 240;
  const height = 128;
  let accSvg = "";
  const startX = 76;
  const spacing = 18;

  if (sharps > 0) {
    const steps = clef === "bass" ? BASS_SHARP_STEPS : TREBLE_SHARP_STEPS;
    for (let i = 0; i < Math.min(sharps, steps.length); i++) {
      const y = stepToY(steps[i], clef);
      accSvg += drawAccidental("#", startX + i * spacing, y);
    }
  } else if (flats > 0) {
    const steps = clef === "bass" ? BASS_FLAT_STEPS : TREBLE_FLAT_STEPS;
    for (let i = 0; i < Math.min(flats, steps.length); i++) {
      const y = stepToY(steps[i], clef);
      accSvg += drawAccidental("b", startX + i * spacing, y);
    }
  }

  return `
    <svg class="staff-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Musical staff key signature">
      <rect x="0" y="0" width="${width}" height="${height}" rx="12" fill="#ffffff"/>
      ${drawStaffLines(width)}
      ${drawClef(clef, 20)}
      ${accSvg}
    </svg>
  `.trim();
}

export function renderKeySigAndNotesSVG({
  clef = "treble",
  sharps = 0,
  flats = 0,
  notes = [],
  accentColor = "#81b64c",
} = {}) {
  const accCount = Math.min(6, Math.max(sharps, flats));
  const startX = 72;
  const accSpacing = 14;
  const noteStartX = Math.max(106, 76 + accCount * accSpacing + 26);
  const noteSpacing = 48;
  const width = Math.max(320, noteStartX + notes.length * noteSpacing + 18);
  const height = 152;

  let accSvg = "";
  if (sharps > 0) {
    const steps = clef === "bass" ? BASS_SHARP_STEPS : TREBLE_SHARP_STEPS;
    for (let i = 0; i < Math.min(sharps, steps.length); i++) {
      const y = stepToY(steps[i], clef);
      accSvg += drawAccidental("#", startX + i * accSpacing, y);
    }
  } else if (flats > 0) {
    const steps = clef === "bass" ? BASS_FLAT_STEPS : TREBLE_FLAT_STEPS;
    for (let i = 0; i < Math.min(flats, steps.length); i++) {
      const y = stepToY(steps[i], clef);
      accSvg += drawAccidental("b", startX + i * accSpacing, y);
    }
  }

  const dividerX = noteStartX - 24;
  const dividerSvg = `<line x1="${dividerX}" y1="${STAFF_TOP_Y}" x2="${dividerX}" y2="${STAFF_BOTTOM_Y}" stroke="#cbd5e1" stroke-width="1.4" stroke-dasharray="4 4"/>`;

  let notesSvg = "";
  notes.forEach((n, idx) => {
    const step = noteToDiatonicStep(n.letter, n.octave);
    const y = stepToY(step, clef);
    const nx = noteStartX + idx * noteSpacing;
    const diff = step - getBottomLineStep(clef);
    const stemSvg =
      diff >= 4
        ? `<line x1="${nx - 6.7}" y1="${y + 1}" x2="${nx - 6.7}" y2="${y + 32}" stroke="#0f172a" stroke-width="2.1"/>`
        : `<line x1="${nx + 6.7}" y1="${y - 1}" x2="${nx + 6.7}" y2="${y - 32}" stroke="#0f172a" stroke-width="2.1"/>`;
    const label = n.label || n.letter;

    notesSvg += `
      <g class="staff-note-group" data-staff-note="${idx}">
        ${drawLedgerLinesForStep(step, clef, nx)}
        <ellipse cx="${nx}" cy="${y}" rx="7.8" ry="5.6" fill="#0f172a" transform="rotate(-14 ${nx} ${y})"/>
        ${stemSvg}
        <text x="${nx}" y="138" text-anchor="middle" font-size="13" font-weight="900" fill="#334155">${label}</text>
      </g>
    `;
  });

  return `
    <svg class="staff-svg staff-svg--wide" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" style="--note-accent:${accentColor}" role="img" aria-label="Key signature and 4 tonic notes">
      <rect x="0" y="0" width="${width}" height="${height}" rx="12" fill="#ffffff"/>
      ${drawStaffLines(width)}
      ${drawClef(clef, 20)}
      ${accSvg}
      ${dividerSvg}
      ${notesSvg}
    </svg>
  `.trim();
}

export function renderNotesSVG({ clef = "treble", notes = [], harmonic = true } = {}) {
  const width = harmonic ? 240 : Math.max(240, 100 + notes.length * 52);
  const height = 132;
  const sorted = [...notes].sort(
    (a, b) => noteToDiatonicStep(a.letter, a.octave) - noteToDiatonicStep(b.letter, b.octave)
  );

  let content = "";
  if (harmonic) {
    const baseX = 136;
    let prevStep = null;
    let offsetRight = false;
    // Track accidental lane offsets so stacked accidentals don't collide
    let accSlot = 0;

    sorted.forEach((n) => {
      const step = noteToDiatonicStep(n.letter, n.octave);
      const y = stepToY(step, clef);

      if (prevStep !== null && step - prevStep === 1) {
        offsetRight = !offsetRight;
      } else {
        offsetRight = false;
      }
      const nx = offsetRight ? baseX + 13 : baseX;
      content += drawLedgerLinesForStep(step, clef, nx);

      if (n.accidental) {
        const ax = baseX - 22 - (accSlot % 2) * 14;
        content += drawAccidental(n.accidental, ax, y);
        accSlot++;
      }

      content += `<ellipse cx="${nx}" cy="${y}" rx="8.2" ry="5.8" fill="none" stroke="#0f172a" stroke-width="2.4" transform="rotate(-14 ${nx} ${y})"/>`;
      prevStep = step;
    });
  } else {
    notes.forEach((n, idx) => {
      const step = noteToDiatonicStep(n.letter, n.octave);
      const y = stepToY(step, clef);
      const nx = 96 + idx * 54;
      content += drawLedgerLinesForStep(step, clef, nx);
      if (n.accidental) {
        content += drawAccidental(n.accidental, nx - 18, y);
      }
      content += `<ellipse cx="${nx}" cy="${y}" rx="7.6" ry="5.4" fill="#0f172a" transform="rotate(-14 ${nx} ${y})"/>`;
      // Stem up or down depending on middle line (step diff = 4)
      const diff = step - getBottomLineStep(clef);
      if (diff >= 4) {
        content += `<line x1="${nx - 6.5}" y1="${y + 1}" x2="${nx - 6.5}" y2="${y + 32}" stroke="#0f172a" stroke-width="2"/>`;
      } else {
        content += `<line x1="${nx + 6.5}" y1="${y - 1}" x2="${nx + 6.5}" y2="${y - 32}" stroke="#0f172a" stroke-width="2"/>`;
      }
    });
  }

  return `
    <svg class="staff-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Musical staff notes">
      <rect x="0" y="0" width="${width}" height="${height}" rx="12" fill="#ffffff"/>
      ${drawStaffLines(width)}
      ${drawClef(clef, 20)}
      ${content}
    </svg>
  `.trim();
}

const WHITE_NOTE_NAMES = ["C", "D", "E", "F", "G", "A", "B"];
const NOTE_LABELS = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
const IS_BLACK = [false, true, false, true, false, false, true, false, true, false, true, false];

export function renderInteractivePiano(
  containerEl,
  { startMidi = 60, endMidi = 76, highlightMidis = [], showLabels = true, onKeyPress } = {}
) {
  if (!containerEl) return;
  const whiteKeys = [];
  const blackKeys = [];

  for (let m = startMidi; m <= endMidi; m++) {
    const pc = ((m % 12) + 12) % 12;
    if (!IS_BLACK[pc]) {
      whiteKeys.push({ midi: m, label: NOTE_LABELS[pc], index: whiteKeys.length });
    } else {
      blackKeys.push({ midi: m, label: NOTE_LABELS[pc], afterWhiteIndex: whiteKeys.length - 1 });
    }
  }

  const totalWhite = whiteKeys.length;
  const highlightSet = new Set(highlightMidis);

  const wrapper = document.createElement("div");
  wrapper.className = "piano-wrap";

  const keysRow = document.createElement("div");
  keysRow.className = "piano-keys";

  whiteKeys.forEach((wk) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "piano-key white" + (highlightSet.has(wk.midi) ? " highlighted" : "");
    btn.dataset.midi = String(wk.midi);
    btn.setAttribute("aria-label", wk.label);
    if (showLabels) {
      const span = document.createElement("span");
      span.className = "piano-label";
      span.textContent = wk.midi === 60 ? "C4" : wk.label;
      btn.appendChild(span);
    }
    keysRow.appendChild(btn);
  });

  blackKeys.forEach((bk) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "piano-key black" + (highlightSet.has(bk.midi) ? " highlighted" : "");
    btn.dataset.midi = String(bk.midi);
    btn.setAttribute("aria-label", bk.label);
    const leftPct = ((bk.afterWhiteIndex + 0.68) / totalWhite) * 100;
    const widthPct = (0.62 / totalWhite) * 100;
    btn.style.left = `${leftPct}%`;
    btn.style.width = `${widthPct}%`;
    if (showLabels) {
      const span = document.createElement("span");
      span.className = "piano-label black-label";
      span.textContent = bk.label;
      btn.appendChild(span);
    }
    keysRow.appendChild(btn);
  });

  keysRow.addEventListener("pointerdown", (e) => {
    const keyBtn = e.target.closest(".piano-key");
    if (!keyBtn) return;
    e.preventDefault();
    const midi = Number(keyBtn.dataset.midi);
    keyBtn.classList.add("pressed");
    setTimeout(() => keyBtn.classList.remove("pressed"), 180);
    if (typeof onKeyPress === "function") {
      onKeyPress(midi, keyBtn);
    }
  });

  wrapper.appendChild(keysRow);
  containerEl.innerHTML = "";
  containerEl.appendChild(wrapper);
}
