export const PHASES = [
  { id: "p1", name: "Month 1: Patch L3 & L4", color: "#0ea5e9", shortName: "M1 · L3–L4" },
  { id: "p2", name: "Month 2: Patch L5", color: "#8b5cf6", shortName: "M2 · L5" },
  { id: "p3", name: "Month 3: L6 Keys, Scales & Rhythm", color: "#4f46e5", shortName: "M3 · Keys & Rhythm" },
  { id: "p4", name: "Month 4: L6 Intervals, Chords & Cadences", color: "#ec4899", shortName: "M4 · Chords" },
  { id: "p5", name: "Month 5: L6 Applied & History", color: "#f59e0b", shortName: "M5 · History" },
  { id: "p6", name: "Month 6: Analysis & Mock Exams", color: "#10b981", shortName: "M6 · Mock Exams" },
];

export const BADGE_DEFS = [
  { id: "first_mission", name: "First Mission", icon: "🚀", desc: "Complete your very first theory task." },
  { id: "week_champion", name: "Week Champion", icon: "🏅", desc: "Finish every task in any week." },
  { id: "foundation_clear", name: "Foundation Clear", icon: "🧱", desc: "Finish all Month 1–2 (L3–L5) catch-up tasks." },
  { id: "rule_of_9", name: "Rule of 9 Ninja", icon: "🥷", desc: "Score 80%+ in Interval Ninja quiz." },
  { id: "cadence_detective", name: "Cadence Detective", icon: "🕵️", desc: "Score 80%+ in Chord & Cadence Detective." },
  { id: "mistake_zero", name: "Mistake Zero", icon: "✨", desc: "Clear 3+ items out of your Mistake Vault." },
  { id: "baroque_listener", name: "Baroque & Classical Ear", icon: "🎻", desc: "Complete both Bach & Mozart car listening tasks." },
  { id: "halfway_hero", name: "Halfway Hero", icon: "⛰️", desc: "Reach 50% completion on your 6-month theory plan." },
  { id: "sightreading_starter", name: "Steady Beat", icon: "👀", desc: "Complete 4 Four Star sight-reading/playback checkpoints." },
  { id: "wheel_wizard", name: "Wheel Wizard", icon: "🎡", desc: "Master the interactive Wheel of Fifths session." },
  { id: "rush_legend", name: "Rush Legend", icon: "⚡", desc: "Score 10+ in Theory Rush or 12+ in Note Speed Run." },
  { id: "golden_ears", name: "Golden Ears", icon: "🎧", desc: "Score 80%+ on Ear Battle or Interval Ear Dojo." },
  { id: "rhythm_pro", name: "Rhythm & Echo Pro", icon: "🥁", desc: "Score 80%+ on Rhythm Clapback or Melody Playback Lab." },
  { id: "elo_1000", name: "Club Player", icon: "♟️", desc: "Reach 1000+ Theory Rating (Elo)." },
  { id: "daily_streak_3", name: "Daily Tactician", icon: "🔥", desc: "Complete 3 Daily Tactics streaks or score 3/3 on a Daily!" },
  { id: "rhythm_doctor", name: "Rhythm Surgeon", icon: "🩺", desc: "Score 80%+ in Rhythm Doctor." },
  { id: "scale_climber", name: "Scale Master", icon: "🪜", desc: "Build 4+ scales in Scale Stepper." },
  { id: "time_traveler", name: "Time Traveler", icon: "🕵️", desc: "Score 80%+ in Baroque vs. Classical Time Machine." },
  { id: "mock_honours", name: "First Class Honours", icon: "🎓", desc: "Score 80%+ on an RCM Level 6 Online Mock Exam." },
  { id: "exam_ready", name: "Level 6 Exam Ready", icon: "🏆", desc: "Complete all 3 paper practice exams in Month 6." },
];

export const PLAYER_LEVELS = [
  { minXp: 0, title: "Apprentice Musician", badge: "🎵" },
  { minXp: 150, title: "Note Explorer", badge: "🧭" },
  { minXp: 350, title: "Scale Adventurer", badge: "🪜" },
  { minXp: 650, title: "Interval Ninja", badge: "🥷" },
  { minXp: 1000, title: "Chord Builder", badge: "🎹" },
  { minXp: 1400, title: "Cadence Detective", badge: "🕵️" },
  { minXp: 1850, title: "Theory Master", badge: "👑" },
];

export function addDaysISO(isoDate, days) {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export function getNextMondayISO(fromDate = new Date()) {
  const iso = fromDate.toISOString().slice(0, 10);
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const day = dt.getUTCDay(); // 0=Sun..6=Sat
  const daysUntilMon = day === 1 ? 0 : (8 - day) % 7;
  return addDaysISO(iso, daysUntilMon);
}

const WEEK_BLUEPRINTS = [
  // Month 1: Patch L3 & L4
  {
    phaseId: "p1",
    title: "L3 Diagnostic: Notes & Rhythm",
    focusTip: "Take the built-in Week 1 Guided Lesson & Diagnostic first — score 80%+ to skip easy book pages!",
    tasks: [
      {
        category: "app",
        title: "Play Week 1 Guided Lesson & L3 Diagnostic",
        resourcePointer: "Guided Lesson · Week 1 (Notes & Rhythm)",
        trickHint: "Score 80%+ on the built-in Diagnostic = unlock skipping easy L3 book pages!",
        quizTopicId: "rhythm_blaster:L3-L5",
        skippable: false,
        xp: 25,
      },
      {
        category: "book",
        title: "Patch missed L3 ledger lines & note reading",
        resourcePointer: "Celebrate Theory L3 · Pitch & Notation",
        trickHint: "Treble spaces = FACE; Bass spaces = All Cows Eat Grass.",
        skippable: true,
        xp: 30,
      },
      {
        category: "book",
        title: "Patch missed L3 note/rest values & simple time",
        resourcePointer: "Celebrate Theory L3 · Rhythm",
        trickHint: "Check the top number of the time signature = beats per bar.",
        quizTopicId: "rhythm_blaster:L3-L5",
        skippable: true,
        xp: 30,
      },
    ],
  },
  {
    phaseId: "p1",
    title: "L3 Scales, Key Sigs & Mistake Book = 0",
    focusTip: "Use the piano keyboard to check every scale you write.",
    tasks: [
      {
        category: "book",
        title: "Patch L3 Major scales & key signatures (up to 2♯/2♭)",
        resourcePointer: "Celebrate Theory L3 · Scales & Keys",
        trickHint: "G=1♯, D=2♯; F=1♭, B♭=2♭. Play on piano to hear W-W-H-W-W-W-H.",
        quizTopicId: "key_sprint:L3-L5",
        skippable: true,
        xp: 30,
      },
      {
        category: "quiz",
        title: "Key Signature Sprint (L3–L5 mode)",
        resourcePointer: "Quiz Arcade · Key Signature Sprint",
        trickHint: "Last sharp + 1 semitone up = Major key!",
        quizTopicId: "key_sprint:L3-L5",
        skippable: false,
        xp: 25,
      },
      {
        category: "app",
        title: "Complete Week 2 Lesson & Clear Mistake Vault",
        resourcePointer: "Guided Lesson · Week 2 & Quiz Arcade · Mistake Vault",
        trickHint: "Treat clearing the Mistake Vault like clearing a boss level.",
        quizTopicId: "mistake_vault",
        skippable: false,
        xp: 35,
      },
    ],
  },
  {
    phaseId: "p1",
    title: "L4 Diagnostic: Minor Scales & Relatives",
    focusTip: "Relative minor is ALWAYS 3 semitones down from Major.",
    tasks: [
      {
        category: "app",
        title: "Play Week 3 Guided Lesson & L4 Minor Diagnostic",
        resourcePointer: "Guided Lesson · Week 3 (Minor Scales)",
        trickHint: "Score 80%+ on the built-in Diagnostic to skip easy L4 book pages.",
        skippable: false,
        xp: 25,
      },
      {
        category: "book",
        title: "Patch L4 relative minors (up to 3♯/3♭)",
        resourcePointer: "Celebrate Theory L4 · Minor Keys",
        trickHint: "Count 3 half-steps DOWN on the piano from the Major tonic.",
        quizTopicId: "key_sprint:L3-L5",
        skippable: true,
        xp: 30,
      },
      {
        category: "book",
        title: "Patch natural, harmonic & melodic minor forms",
        resourcePointer: "Celebrate Theory L4 · Minor Scales",
        trickHint: "Harmonic = raise 7th both ways. Melodic = raise 6th & 7th up, natural down.",
        skippable: true,
        xp: 35,
      },
    ],
  },
  {
    phaseId: "p1",
    title: "L4 Intervals, Triads & Mistake Book = 0",
    focusTip: "Prove It in 6: get the first 6 right cleanly to skip repetitive lines.",
    tasks: [
      {
        category: "book",
        title: "Patch L4 Intervals & Root Triads",
        resourcePointer: "Celebrate Theory L4 · Intervals & Chords",
        trickHint: "Count letter names first for the number, then use Major scale for quality.",
        quizTopicId: "interval_ninja:L3-L5",
        skippable: true,
        xp: 30,
      },
      {
        category: "quiz",
        title: "Terms & Interval Blitz (L3–L5)",
        resourcePointer: "Quiz Arcade · Terms Flash-Blitz",
        trickHint: "Connect dynamic/tempo words to pieces you already play on piano.",
        quizTopicId: "terms_history:L3-L5",
        skippable: false,
        xp: 25,
      },
      {
        category: "app",
        title: "Complete Week 4 Lesson & Clear L4 Mistake Vault",
        resourcePointer: "Guided Lesson · Week 4 & Quiz Arcade · Mistake Vault",
        trickHint: "Month 1 Boss Fight — clear every single error!",
        quizTopicId: "mistake_vault",
        skippable: false,
        xp: 40,
      },
    ],
  },

  // Month 2: Patch L5
  {
    phaseId: "p2",
    title: "L5 Keys up to 4♯/4♭ & Order of ♯/♭",
    focusTip: "Memorize Father Charles Goes Down And Ends Battle!",
    tasks: [
      {
        category: "app",
        title: "Play Week 5 Guided Lesson & L5 Keys Diagnostic",
        resourcePointer: "Guided Lesson · Week 5 (Keys up to 4♯/4♭)",
        trickHint: "See what you already know from L6 piano before opening the L5 book.",
        skippable: false,
        xp: 25,
      },
      {
        category: "book",
        title: "Patch L5 keys up to 4♯/4♭ & Order of Sharps/Flats",
        resourcePointer: "Celebrate Theory L5 · Keys & Scales",
        trickHint: "Sharps: F-C-G-D-A-E-B. Flats: B-E-A-D-G-C-F (reverse!). Second-to-last flat = Major key.",
        quizTopicId: "key_sprint:L3-L5",
        skippable: true,
        xp: 30,
      },
      {
        category: "quiz",
        title: "Key Signature Sprint (4♯/4♭ challenge)",
        resourcePointer: "Quiz Arcade · Key Signature Sprint",
        trickHint: "Try to beat your fastest streak without looking at a chart!",
        quizTopicId: "key_sprint:L3-L5",
        skippable: false,
        xp: 25,
      },
    ],
  },
  {
    phaseId: "p2",
    title: "L5 Compound Time (6/8) & Rest Grouping",
    focusTip: "In 6/8, think of 2 big beats per bar (each beat = dotted quarter).",
    tasks: [
      {
        category: "book",
        title: "Patch L5 compound time (6/8, 9/8) & rest grouping",
        resourcePointer: "Celebrate Theory L5 · Rhythm & Meter",
        trickHint: "Group rests in 3s of eighths — never cross the middle of a bar with a single rest!",
        quizTopicId: "rhythm_blaster:L3-L5",
        skippable: true,
        xp: 30,
      },
      {
        category: "quiz",
        title: "Rhythm & Time Signature Blaster (L3–L5)",
        resourcePointer: "Quiz Arcade · Rhythm Blaster",
        trickHint: "6/8 has 2 dotted-quarter beats = compound duple.",
        quizTopicId: "rhythm_blaster:L3-L5",
        skippable: false,
        xp: 25,
      },
    ],
  },
  {
    phaseId: "p2",
    title: "L5 Triad Inversions & Dominant 7ths",
    focusTip: "Play Root, 1st inv, 2nd inv on the piano so your fingers spot the shape.",
    tasks: [
      {
        category: "book",
        title: "Patch L5 Major/minor triad inversions & Dom 7ths",
        resourcePointer: "Celebrate Theory L5 · Chords",
        trickHint: "Root = snowman (line-line-line). 1st inv = gap at top. 2nd inv = gap at bottom.",
        quizTopicId: "chord_cadence:L3-L5",
        skippable: true,
        xp: 35,
      },
      {
        category: "quiz",
        title: "Chord Detective (Triad Inversions)",
        resourcePointer: "Quiz Arcade · Chord & Cadence Detective",
        trickHint: "Find the 4th — the TOP note of the 4th is the root!",
        quizTopicId: "chord_cadence:L3-L5",
        skippable: false,
        xp: 25,
      },
    ],
  },
  {
    phaseId: "p2",
    title: "L5 Boss Check: Mistake Book = 0 & Mock Test",
    focusTip: "Finish Month 2 strong — ≥80% unlocks Celebrate Theory Level 6!",
    tasks: [
      {
        category: "app",
        title: "Complete Week 8 Cheat Sheet Review",
        resourcePointer: "Guided Lesson · Week 8 (Mastery Review)",
        trickHint: "Review the 4-trick cheat sheet before your 10-question Mastery Check!",
        skippable: false,
        xp: 35,
      },
      {
        category: "mock",
        title: "Pass 10-Question Level 5 Mastery Test (goal ≥80%)",
        resourcePointer: "Guided Lesson · Week 8 Mastery Mock",
        trickHint: "Skip hard questions first in your head, use piano landmarks!",
        skippable: false,
        xp: 50,
      },
      {
        category: "quiz",
        title: "Clear Quiz Arcade Mistake Vault",
        resourcePointer: "Quiz Arcade · Mistake Vault",
        trickHint: "Zero mistakes before jumping into Level 6!",
        quizTopicId: "mistake_vault",
        skippable: false,
        xp: 30,
      },
    ],
  },

  // Month 3: L6 Keys, Scales & Rhythm
  {
    phaseId: "p3",
    title: "L6 Circle of Fifths, Double ♯/♭ & Enharmonics",
    focusTip: "Double sharp (𝄪) = up 2 semitones; Double flat (𝄫) = down 2 semitones.",
    tasks: [
      {
        category: "book",
        title: "Circle of Fifths & all Major/minor keys",
        resourcePointer: "Celebrate Theory L6 · Unit 1–2 (Keys & Circle)",
        trickHint: "Clockwise adds 1 sharp (+7 semitones / P5 up); counter-clockwise adds 1 flat.",
        quizTopicId: "key_sprint:L6",
        skippable: false,
        xp: 30,
      },
      {
        category: "book",
        title: "Double sharps, double flats & enharmonic notes",
        resourcePointer: "Celebrate Theory L6 · Accidentals & Enharmonics",
        trickHint: "Play on piano: F𝄪 sounds like G, B𝄫 sounds like A!",
        skippable: false,
        xp: 30,
      },
      {
        category: "quiz",
        title: "Key Signature Sprint (L6 full 5♯/5♭)",
        resourcePointer: "Quiz Arcade · Key Signature Sprint (L6)",
        trickHint: "Watch out for minor keys needing raised 7th in harmonic minor!",
        quizTopicId: "key_sprint:L6",
        skippable: false,
        xp: 25,
      },
    ],
  },
  {
    phaseId: "p3",
    title: "L6 Parallel vs. Relative Minors & Scale Degrees",
    focusTip: "Relative = same key signature. Parallel = same starting letter!",
    tasks: [
      {
        category: "book",
        title: "Relative vs. Parallel Major/Minor scales",
        resourcePointer: "Celebrate Theory L6 · Scales & Key Relationships",
        trickHint: "Parallel = same first note (C Major & C minor). Relative = same sharps/flats (C Major & A minor).",
        skippable: false,
        xp: 30,
      },
      {
        category: "book",
        title: "Technical scale-degree names (Tonic → Leading Tone)",
        resourcePointer: "Celebrate Theory L6 · Scale Degrees",
        trickHint: "I=Tonic, II=Supertonic, III=Mediant, IV=Subdominant, V=Dominant, VI=Submediant, VII=Leading Tone.",
        quizTopicId: "terms_history:L6",
        skippable: false,
        xp: 30,
      },
      {
        category: "quiz",
        title: "Scale Degree & Key Blitz",
        resourcePointer: "Quiz Arcade · Terms & Scale Degrees (L6)",
        trickHint: "Mediant = middle of Tonic & Dominant (1–3–5)!",
        quizTopicId: "terms_history:L6",
        skippable: false,
        xp: 25,
      },
    ],
  },
  {
    phaseId: "p3",
    title: "L6 Identifying Key of a Melody",
    focusTip: "Check the accidentals + first/last note + any raised 7th!",
    tasks: [
      {
        category: "book",
        title: "Identify key of melodies WITH key signatures",
        resourcePointer: "Celebrate Theory L6 · Identifying Keys",
        trickHint: "Check if the melody ends on Tonic or has a raised 7th (harmonic minor clue!).",
        skippable: false,
        xp: 30,
      },
      {
        category: "book",
        title: "Identify key of melodies WITHOUT key signatures",
        resourcePointer: "Celebrate Theory L6 · Identifying Keys (No Key Sig)",
        trickHint: "Collect all ♯ or ♭ accidentals used, ignore the raised 7th, then name the key!",
        skippable: false,
        xp: 35,
      },
    ],
  },
  {
    phaseId: "p3",
    title: "L6 32nd Notes & Simple vs. Compound Grouping",
    focusTip: "32nd note has 3 flags/beams (1/8 of a quarter beat).",
    tasks: [
      {
        category: "book",
        title: "32nd notes, 32nd rests & completing bars",
        resourcePointer: "Celebrate Theory L6 · Rhythm (32nd Notes)",
        trickHint: "Two 32nds = one 16th; four 32nds = one 8th; eight 32nds = one quarter.",
        quizTopicId: "rhythm_blaster:L6",
        skippable: false,
        xp: 30,
      },
      {
        category: "book",
        title: "Simple vs. Compound time grouping (6/8, 9/8, 12/8)",
        resourcePointer: "Celebrate Theory L6 · Compound Meter",
        trickHint: "Top number 6, 9, 12 = Compound (divide top by 3 to count big beats).",
        quizTopicId: "rhythm_blaster:L6",
        skippable: false,
        xp: 30,
      },
      {
        category: "quiz",
        title: "Rhythm Blaster (L6 32nds & Compound)",
        resourcePointer: "Quiz Arcade · Rhythm Blaster (L6)",
        trickHint: "Use 'Prove It in 6' on repetitive book beaming lines!",
        quizTopicId: "rhythm_blaster:L6",
        skippable: false,
        xp: 25,
      },
    ],
  },

  // Month 4: L6 Intervals, Chords & Cadences
  {
    phaseId: "p4",
    title: "L6 Augmented & Diminished Intervals",
    focusTip: "1 semitone bigger than Major/Perfect = Augmented; 1 smaller than minor/Perfect = Diminished.",
    tasks: [
      {
        category: "book",
        title: "Augmented & Diminished intervals (chromatic alterations)",
        resourcePointer: "Celebrate Theory L6 · Intervals",
        trickHint: "Always check the Major scale of the bottom note first, then adjust!",
        quizTopicId: "interval_ninja:L6",
        skippable: false,
        xp: 35,
      },
      {
        category: "quiz",
        title: "Interval Ninja (L6 Aug & Dim)",
        resourcePointer: "Quiz Arcade · Interval Ninja (L6)",
        trickHint: "Don't forget: letter-count gives the number even with weird sharps/flats!",
        quizTopicId: "interval_ninja:L6",
        skippable: false,
        xp: 25,
      },
    ],
  },
  {
    phaseId: "p4",
    title: "L6 Interval Inversions (Rule of 9)",
    focusTip: "Rule of 9: numbers add to 9, and Major↔Minor, Aug↔Dim, Perfect stays Perfect!",
    tasks: [
      {
        category: "book",
        title: "Invert intervals & name qualities",
        resourcePointer: "Celebrate Theory L6 · Interval Inversions",
        trickHint: "9 - number = inverted number. Flip M↔m, Aug↔Dim, keep P!",
        quizTopicId: "interval_ninja:L6",
        skippable: false,
        xp: 30,
      },
      {
        category: "quiz",
        title: "Rule of 9 Inversion Blitz",
        resourcePointer: "Quiz Arcade · Interval Ninja (L6)",
        trickHint: "Flip an Augmented 4th → Diminished 5th!",
        quizTopicId: "interval_ninja:L6",
        skippable: false,
        xp: 25,
      },
    ],
  },
  {
    phaseId: "p4",
    title: "L6 Close/Open Triads & Dominant 7th Chords",
    focusTip: "Dominant 7th = Major triad + minor 3rd on top (built on V, resolves to I).",
    tasks: [
      {
        category: "book",
        title: "Close & open position triads + inversions",
        resourcePointer: "Celebrate Theory L6 · Triads (Close/Open)",
        trickHint: "Close = all notes fit inside 1 octave. Open = spread wider than an octave.",
        quizTopicId: "chord_cadence:L6",
        skippable: false,
        xp: 35,
      },
      {
        category: "book",
        title: "Dominant 7th (V7) root position & inversions",
        resourcePointer: "Celebrate Theory L6 · Dominant 7th Chords",
        trickHint: "Play every V7 → I on the piano to hear the tension pull home!",
        quizTopicId: "chord_cadence:L6",
        skippable: false,
        xp: 35,
      },
      {
        category: "quiz",
        title: "Chord Detective (L6 + L7 Ear Prep)",
        resourcePointer: "Quiz Arcade · Chord & Cadence Detective",
        trickHint: "Listen for the crunchy tritone inside a Dominant 7th!",
        quizTopicId: "chord_cadence:L6",
        skippable: false,
        xp: 25,
      },
    ],
  },
  {
    phaseId: "p4",
    title: "L6 Cadences: Authentic (V→I) vs. Half (?→V)",
    focusTip: "Authentic = Period (.) feels finished. Half = Comma (,) feels like 'wait, more coming!'",
    tasks: [
      {
        category: "book",
        title: "Identify & write Authentic (V→I) & Half (?→V) cadences",
        resourcePointer: "Celebrate Theory L6 · Cadences",
        trickHint: "Check the bass note of the final two chords: ending on V = Half, ending V→I = Authentic.",
        quizTopicId: "chord_cadence:L6",
        skippable: false,
        xp: 35,
      },
      {
        category: "quiz",
        title: "Cadence Ear Detective",
        resourcePointer: "Quiz Arcade · Chord & Cadence Detective",
        trickHint: "Play it in your head: does it sound like a period or a comma?",
        quizTopicId: "chord_cadence:L6",
        skippable: false,
        xp: 25,
      },
    ],
  },

  // Month 5: L6 Transposition, Melody Writing & History
  {
    phaseId: "p5",
    title: "L6 Transposition (Major & Minor Melodies)",
    focusTip: "Step 1: Write new key signature. Step 2: Shift every note by the exact interval. Step 3: Check accidentals!",
    tasks: [
      {
        category: "book",
        title: "Transpose Major melodies to a new key / interval",
        resourcePointer: "Celebrate Theory L6 · Transposition (Major)",
        trickHint: "Play both original and transposed melody on piano — they should sound identical, just higher/lower!",
        skippable: false,
        xp: 35,
      },
      {
        category: "book",
        title: "Transpose minor melodies (watch raised 7ths!)",
        resourcePointer: "Celebrate Theory L6 · Transposition (Minor)",
        trickHint: "A raised 7th in the old key MUST stay a raised 7th in the new key (might become ♮ or 𝄪).",
        skippable: false,
        xp: 35,
      },
    ],
  },
  {
    phaseId: "p5",
    title: "L6 Melody Writing (Parallel Period)",
    focusTip: "Question phrase (bars 1–4) ends on V (Half). Answer phrase (bars 5–8) copies the start & ends on I!",
    tasks: [
      {
        category: "book",
        title: "Compose Parallel Period (Question → V, Answer → I)",
        resourcePointer: "Celebrate Theory L6 · Melody Writing",
        trickHint: "Copy bars 1–2 into bars 5–6! Only change bars 7–8 so it lands smoothly on Tonic (I).",
        skippable: false,
        xp: 40,
      },
      {
        category: "app",
        title: "Play your composed melody on the piano",
        resourcePointer: "At Your Piano · Self-Check",
        trickHint: "If it sounds catchy and finishes smoothly on Do (Tonic), you nailed it!",
        skippable: false,
        xp: 25,
      },
    ],
  },
  {
    phaseId: "p5",
    title: "L6 Baroque Era & Binary Form (AB)",
    focusTip: "Listen to Bach in the car — spot the harpsichord & busy polyphonic melodies!",
    tasks: [
      {
        category: "listening",
        title: "Listen: Bach Invention in C & Brandenburg Concerto No. 5",
        resourcePointer: "Car Audio / Music App · Bach BWV 772 & BWV 1050",
        trickHint: "Listen for Baroque clues: harpsichord, terraced dynamics, continuous energetic rhythm.",
        skippable: false,
        xp: 30,
      },
      {
        category: "book",
        title: "Baroque Era facts & Binary Form (A B)",
        resourcePointer: "Celebrate Theory L6 · Baroque History & Form",
        trickHint: "Binary = 2 sections (A and B, like a bicycle has 2 wheels).",
        quizTopicId: "terms_history:L6",
        skippable: false,
        xp: 30,
      },
    ],
  },
  {
    phaseId: "p5",
    title: "L6 Classical Era & Italian Terms",
    focusTip: "Listen to Mozart in the car — spot the light, singing melody with chord accompaniment!",
    tasks: [
      {
        category: "listening",
        title: "Listen: Mozart Eine kleine Nachtmusik (1st mvt)",
        resourcePointer: "Car Audio / Music App · Mozart K. 525",
        trickHint: "Classical clues: balanced 4-bar phrases, Alberti bass / clear melody + accompaniment, crescendos!",
        skippable: false,
        xp: 30,
      },
      {
        category: "book",
        title: "Classical Era facts & full L6 Italian terms list",
        resourcePointer: "Celebrate Theory L6 · Classical History & Terms",
        trickHint: "Group terms by speed, volume, and mood.",
        quizTopicId: "terms_history:L6",
        skippable: false,
        xp: 30,
      },
      {
        category: "quiz",
        title: "Terms & History Flash-Blitz (L6)",
        resourcePointer: "Quiz Arcade · Terms & History (L6)",
        trickHint: "Aim for 100% on Baroque vs. Classical clues!",
        quizTopicId: "terms_history:L6",
        skippable: false,
        xp: 25,
      },
    ],
  },

  // Month 6: Analysis & Mock Exams
  {
    phaseId: "p6",
    title: "L6 Full Score Analysis",
    focusTip: "Analysis puts everything together: key, intervals, chords, cadences, form & terms.",
    tasks: [
      {
        category: "book",
        title: "Complete Score Analysis review pages",
        resourcePointer: "Celebrate Theory L6 · Analysis",
        trickHint: "Circle the key signature & cadences first before answering questions.",
        skippable: false,
        xp: 35,
      },
      {
        category: "quiz",
        title: "Clear Quiz Arcade Mistake Vault",
        resourcePointer: "Quiz Arcade · Mistake Vault",
        trickHint: "Sweep out every lingering trap before Mock Exam #1!",
        quizTopicId: "mistake_vault",
        skippable: false,
        xp: 30,
      },
    ],
  },
  {
    phaseId: "p6",
    title: "Paper Practice Exam #1 (Untimed) + Weak-Spot Review",
    focusTip: "Do it calmly on paper, then circle the top 2 weak topics.",
    tasks: [
      {
        category: "mock",
        title: "Practice Exam #1 (Paper, untimed)",
        resourcePointer: "Celebrate Theory L6 · Practice Exam / RCM Sample Paper",
        trickHint: "Read every question twice — double-check treble vs. bass clef!",
        skippable: false,
        xp: 50,
      },
      {
        category: "book",
        title: "Patch your top 2 weak topics from Exam #1",
        resourcePointer: "Celebrate Theory L6 · Review Missed Units",
        trickHint: "Fixing 2 weak spots usually jumps your exam score by 10–15%.",
        skippable: false,
        xp: 30,
      },
    ],
  },
  {
    phaseId: "p6",
    title: "Paper Practice Exam #2 (Timed)",
    focusTip: "Practice pacing like the real Level 6 exam.",
    tasks: [
      {
        category: "mock",
        title: "Practice Exam #2 (Paper, timed 60–90 min)",
        resourcePointer: "RCM Level 6 Official Practice Paper",
        trickHint: "Do quick questions (terms, key sigs, intervals) first; save transposition/melody writing for the middle.",
        skippable: false,
        xp: 50,
      },
      {
        category: "quiz",
        title: "Mixed L6 Speed Warm-Up (Intervals + Chords)",
        resourcePointer: "Quiz Arcade · Interval Ninja / Chord Detective",
        trickHint: "Keep speed sharp in just 5 minutes.",
        quizTopicId: "chord_cadence:L6",
        skippable: false,
        xp: 25,
      },
    ],
  },
  {
    phaseId: "p6",
    title: "Practice Exam #3 (Confidence Boost) & Exam Ready!",
    focusTip: "Light review only — sleep well and trust your Level 6 pianist ears!",
    tasks: [
      {
        category: "quiz",
        title: "Light Flash-Blitz: Terms & History",
        resourcePointer: "Quiz Arcade · Terms & History (L6)",
        trickHint: "Easy confidence sweep — no cramming!",
        quizTopicId: "terms_history:L6",
        skippable: false,
        xp: 20,
      },
      {
        category: "mock",
        title: "Practice Exam #3 (Timed Confidence Boost)",
        resourcePointer: "Celebrate Theory L6 · Final Practice Paper",
        trickHint: "Celebrate finishing 24 weeks — you are Level 6 Theory ready!",
        skippable: false,
        xp: 60,
      },
    ],
  },
];

const SR_BLUEPRINTS = [
  // Months 1–3: Four Star L6 Warm-Up
  { period: "Months 1–3 · Weeks 1–2", title: "Four Star L6 Warm-Up · Set A", resourcePointer: "Four Star Sight Reading & Ear Tests L6 · Sets 1–2", focus: "2 easy reading pieces + 2 rhythm claps + major playback", xp: 30 },
  { period: "Months 1–3 · Weeks 3–4", title: "Four Star L6 Warm-Up · Set B", resourcePointer: "Four Star Sight Reading & Ear Tests L6 · Sets 3–4", focus: "30-second scan (Key → Time → Hardest bar) + never stop", xp: 30 },
  { period: "Months 1–3 · Weeks 5–6", title: "Four Star L6 Warm-Up · Set C", resourcePointer: "Four Star Sight Reading & Ear Tests L6 · Sets 5–6", focus: "Steady beat in 6/8 & major/minor intervals by ear", xp: 30 },
  { period: "Months 1–3 · Weeks 7–8", title: "Four Star L6 Warm-Up · Set D", resourcePointer: "Four Star Sight Reading & Ear Tests L6 · Sets 7–8", focus: "Sing melody back before touching keys (Echo Piano game helps!)", xp: 30 },
  { period: "Months 1–3 · Weeks 9–10", title: "Four Star L6 Warm-Up · Set E", resourcePointer: "Four Star Sight Reading & Ear Tests L6 · Sets 9–10", focus: "Look ahead 1 beat while playing + Major/minor triads by ear", xp: 30 },
  { period: "Months 1–3 · Weeks 11–12", title: "Four Star L6 Warm-Up · Set F", resourcePointer: "Four Star Sight Reading & Ear Tests L6 · Sets 11–12", focus: "Finish L6 book smoothly — ready for Four Star Level 7!", xp: 35 },

  // Months 4–12: Four Star L7 (1 Set every 2–3 weeks)
  { period: "Month 4 · Weeks 13–15", title: "Four Star Level 7 · Set 1", resourcePointer: "Four Star Sight Reading & Ear Tests L7 · Set 1", focus: "Tap 1 bar beat first; M/m/Dom7/Dim7 chord ear check", xp: 35 },
  { period: "Month 4 · Weeks 16–18", title: "Four Star Level 7 · Set 2", resourcePointer: "Four Star Sight Reading & Ear Tests L7 · Set 2", focus: "8-bar sight-playing (steady pulse!) + minor playback", xp: 35 },
  { period: "Month 5 · Weeks 19–21", title: "Four Star Level 7 · Set 3", resourcePointer: "Four Star Sight Reading & Ear Tests L7 · Set 3", focus: "Syncopation & 16th rhythm claps + intervals m2–P8", xp: 35 },
  { period: "Month 5–6 · Weeks 22–24", title: "Four Star Level 7 · Set 4", resourcePointer: "Four Star Sight Reading & Ear Tests L7 · Set 4", focus: "Broken-chord LH accompaniment + 4-bar playback", xp: 35 },
  { period: "Month 7 · Weeks 25–27", title: "Four Star Level 7 · Set 5", resourcePointer: "Four Star Sight Reading & Ear Tests L7 · Set 5", focus: "Add I–IV–V–V7 chord progression ear checks", xp: 40 },
  { period: "Month 7–8 · Weeks 28–30", title: "Four Star Level 7 · Set 6", resourcePointer: "Four Star Sight Reading & Ear Tests L7 · Set 6", focus: "Two-voice textures + dynamics/articulation on first read", xp: 40 },
  { period: "Month 8–9 · Weeks 31–33", title: "Four Star Level 7 · Set 7", resourcePointer: "Four Star Sight Reading & Ear Tests L7 · Set 7", focus: "Up to 2♯/2♭ keys + dotted/triplet rhythms", xp: 40 },
  { period: "Month 9 · Weeks 34–36", title: "Four Star Level 7 · Set 8", resourcePointer: "Four Star Sight Reading & Ear Tests L7 · Set 8", focus: "Dim7 vs Dom7 ear test + major/minor playback speed", xp: 40 },
  { period: "Month 10 · Weeks 37–39", title: "Four Star Level 7 · Set 9", resourcePointer: "Four Star Sight Reading & Ear Tests L7 · Set 9", focus: "Full mock ear + sight-reading pacing (10% + 10% marks)", xp: 40 },
  { period: "Month 10–11 · Weeks 40–42", title: "Four Star Level 7 · Set 10", resourcePointer: "Four Star Sight Reading & Ear Tests L7 · Set 10", focus: "I–IV–V–V7 progressions in minor keys", xp: 40 },
  { period: "Month 11 · Weeks 43–45", title: "Four Star Level 7 · Set 11", resourcePointer: "Four Star Sight Reading & Ear Tests L7 · Set 11", focus: "Sight-playing continuity — zero restarts!", xp: 45 },
  { period: "Month 12 · Weeks 46–48", title: "Four Star Level 7 · Set 12 (Exam Polish)", resourcePointer: "Four Star Sight Reading & Ear Tests L7 · Set 12", focus: "Final Level 7 Ear & Sight-Reading dress rehearsal!", xp: 50 },
];

export function createDefaultState(startDateISO = getNextMondayISO()) {
  const weeks = [];
  const tasks = [];
  let taskCounter = 1;

  WEEK_BLUEPRINTS.forEach((bp, idx) => {
    const weekId = `w${idx + 1}`;
    weeks.push({
      id: weekId,
      weekNumber: idx + 1,
      phaseId: bp.phaseId,
      title: bp.title,
      focusTip: bp.focusTip,
      isBreakWeek: false,
    });

    bp.tasks.forEach((t) => {
      tasks.push({
        id: `t${taskCounter++}`,
        weekId,
        track: "theory",
        category: t.category,
        title: t.title,
        resourcePointer: t.resourcePointer,
        trickHint: t.trickHint || "",
        quizTopicId: t.quizTopicId || null,
        skippable: Boolean(t.skippable),
        status: "todo",
        completedAt: null,
        xp: t.xp || 25,
      });
    });
  });

  const srTrack = SR_BLUEPRINTS.map((item, idx) => ({
    id: `sr${idx + 1}`,
    order: idx + 1,
    period: item.period,
    title: item.title,
    resourcePointer: item.resourcePointer,
    focus: item.focus,
    status: "todo",
    completedAt: null,
    xp: item.xp,
  }));

  return {
    version: 1,
    settings: {
      studentName: "My Music Quest",
      startDate: startDateISO,
      targetExamDate: addDaysISO(startDateISO, 24 * 7 - 1),
      sightReadingTargetDate: addDaysISO(startDateISO, 52 * 7 - 1),
      muted: false,
      weeklySchedule: {
        Mon: "Theory · Book & Piano (≤10m)",
        Tue: "Sight-Reading & Playback (≤10m)",
        Wed: "Theory · Quiz Game (≤10m)",
        Thu: "Sight-Reading & Playback (≤10m)",
        Fri: "Theory · Book Check (≤10m)",
        Sat: "Weekend Wrap-Up (15–20m)",
        Sun: "Wrap-Up / Car Listening",
      },
    },
    weeks,
    tasks,
    srTrack,
    gamification: {
      xp: 0,
      elo: 800,
      eloPeak: 800,
      dailyStreak: 0,
      lastDailyDate: null,
      dailyBestScore: 0,
      badges: [],
      quizStats: {},
      arcadeStats: {},
      labStats: {},
      mockExamHistory: [],
      mistakeVault: [],
      vaultClearedCount: 0,
      audioPlayedCount: 0,
      lessonProgress: {},
    },
    updatedAt: new Date().toISOString(),
  };
}
