function yt(query) {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

function wiki(query) {
  return `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(query)}`;
}

function n(midi, beats = 1) {
  return { midi, beats };
}

export const KEY_MASTERPIECES = {
  // 0: 12:00 — C Major / A minor
  "0:major": [
    {
      id: "cmaj_mozart_k545",
      title: "Piano Sonata No. 16 in C Major, K. 545",
      composer: "W. A. Mozart · Classical",
      story: "Nicknamed 'Sonata Facile' ('For Beginners') — almost every pianist plays its sunny C–E–G opening!",
      tempoBpm: 120,
      motif: [n(72, 2), n(76, 1), n(79, 1), n(71, 1.5), n(72, 0.5), n(74, 0.5), n(72, 1.5)],
      youtubeUrl: yt("Mozart Piano Sonata K 545 C major"),
      storyUrl: wiki("Piano Sonata No. 16 (Mozart)"),
    },
    {
      id: "cmaj_bach_bwv846",
      title: "Prelude in C Major, BWV 846",
      composer: "J. S. Bach · Baroque",
      story: "Broken C Major chords shimmer like water over 35 dreamy measures from The Well-Tempered Clavier.",
      tempoBpm: 132,
      motif: [n(60, 0.5), n(64, 0.5), n(67, 0.5), n(72, 0.5), n(76, 0.5), n(67, 0.5), n(72, 0.5), n(76, 0.5)],
      youtubeUrl: yt("Bach Prelude in C major BWV 846"),
      storyUrl: wiki("Prelude and Fugue in C major, BWV 846"),
    },
  ],
  "0:minor": [
    {
      id: "amin_mozart_k310",
      title: "Piano Sonata No. 8 in A minor, K. 310",
      composer: "W. A. Mozart · Classical",
      story: "One of Mozart's two fiery minor-key sonatas, written in Paris with dramatic driving chords and sharp energy!",
      tempoBpm: 132,
      motif: [n(76, 1.5), n(77, 0.25), n(76, 0.25), n(75, 0.5), n(76, 0.5), n(72, 1), n(69, 1), n(76, 1.2)],
      youtubeUrl: yt("Mozart Piano Sonata No 8 A minor K 310"),
      storyUrl: wiki("Piano Sonata No. 8 (Mozart)"),
    },
    {
      id: "amin_beethoven_elise",
      title: "Für Elise, WoO 59",
      composer: "L. van Beethoven · Classical/Romantic",
      story: "The most famous A minor piano melody in the world — notice the sneaky chromatic wiggle E–D♯–E before dropping to A!",
      tempoBpm: 126,
      motif: [n(76, 0.5), n(75, 0.5), n(76, 0.5), n(75, 0.5), n(76, 0.5), n(71, 0.5), n(74, 0.5), n(72, 0.5), n(69, 1.5)],
      youtubeUrl: yt("Beethoven Fur Elise piano"),
      storyUrl: wiki("Für Elise"),
    },
  ],

  // 1: 1:00 — G Major / E minor
  "1:major": [
    {
      id: "gmaj_petzold_minuet",
      title: "Minuet in G Major, BWV Anh. 114",
      composer: "Christian Petzold (Notebook for Anna Magdalena Bach)",
      story: "A royal 3/4 Baroque dance — most kids learn it early, and composers still quote its catchy opening today!",
      tempoBpm: 118,
      motif: [n(74, 1), n(67, 0.5), n(69, 0.5), n(71, 0.5), n(72, 0.5), n(74, 1), n(67, 1), n(67, 1)],
      youtubeUrl: yt("Minuet in G major BWV Anh 114 piano"),
      storyUrl: wiki("Minuet in G major (BWV Anh. 114)"),
    },
    {
      id: "gmaj_beethoven_op49",
      title: "Piano Sonata No. 20 in G Major, Op. 49 No. 2",
      composer: "L. van Beethoven · Classical",
      story: "Bright broken G Major arpeggio leaping upward — an RCM favorite for learning Classical phrasing!",
      tempoBpm: 124,
      motif: [n(67, 0.75), n(67, 0.25), n(71, 0.5), n(74, 0.5), n(79, 1), n(74, 0.5), n(71, 0.5), n(67, 1.2)],
      youtubeUrl: yt("Beethoven Sonata Op 49 No 2 G major"),
      storyUrl: wiki("Piano Sonata No. 20 (Beethoven)"),
    },
  ],
  "1:minor": [
    {
      id: "emin_chopin_prelude4",
      title: "Prelude in E minor, Op. 28 No. 4",
      composer: "Frédéric Chopin · Romantic",
      story: "Just two chords slowly drifting down like rain — Chopin asked for this soulful piece at his own memorial.",
      tempoBpm: 66,
      motif: [n(71, 1.5), n(72, 0.5), n(71, 1.5), n(70, 0.5), n(71, 1.5), n(69, 1)],
      youtubeUrl: yt("Chopin Prelude Op 28 No 4 E minor"),
      storyUrl: wiki("Prelude, Op. 28, No. 4 (Chopin)"),
    },
    {
      id: "emin_chopin_waltz",
      title: "Waltz in E minor, Op. posth. (B. 56)",
      composer: "Frédéric Chopin · Romantic",
      story: "Whirls rapidly up an E minor arpeggio like leaves dancing in an autumn wind!",
      tempoBpm: 160,
      motif: [n(64, 0.5), n(67, 0.5), n(71, 0.5), n(76, 0.5), n(79, 1), n(78, 1), n(76, 1)],
      youtubeUrl: yt("Chopin Waltz in E minor B 56"),
      storyUrl: wiki("Waltzes (Chopin)"),
    },
  ],

  // 2: 2:00 — D Major / B minor
  "2:major": [
    {
      id: "dmaj_mozart_k485",
      title: "Rondo in D Major, K. 485",
      composer: "W. A. Mozart · Classical",
      story: "Sparkling D Major theme that Mozart borrowed from J. C. Bach as a playful tribute!",
      tempoBpm: 132,
      motif: [n(69, 0.5), n(74, 1), n(73, 0.5), n(74, 0.5), n(78, 1), n(76, 0.5), n(74, 1.2)],
      youtubeUrl: yt("Mozart Rondo in D major K 485"),
      storyUrl: wiki("Rondo in D major, K. 485 (Mozart)"),
    },
    {
      id: "dmaj_prokofiev_classical",
      title: "Gavotte in D Major (Classical Symphony, Op. 25)",
      composer: "Sergei Prokofiev · 20th Century",
      story: "A cheeky modern twist on a Baroque dance — leaps around D Major with quirky surprise chords!",
      tempoBpm: 112,
      motif: [n(74, 0.5), n(73, 0.5), n(74, 1), n(69, 1), n(78, 1), n(74, 1), n(69, 1)],
      youtubeUrl: yt("Prokofiev Classical Symphony Gavotte piano"),
      storyUrl: wiki("Symphony No. 1 (Prokofiev)"),
    },
  ],
  "2:minor": [
    {
      id: "bmin_chopin_op69_2",
      title: "Waltz in B minor, Op. 69 No. 2",
      composer: "Frédéric Chopin · Romantic",
      story: "Written when Chopin was only 19 — gentle, nostalgic, and often chosen for upper RCM grades!",
      tempoBpm: 120,
      motif: [n(78, 1.5), n(74, 0.5), n(71, 1), n(73, 0.5), n(74, 0.5), n(78, 1), n(71, 1.5)],
      youtubeUrl: yt("Chopin Waltz in B minor Op 69 No 2"),
      storyUrl: wiki("Waltz in B minor, Op. 69, No. 2 (Chopin)"),
    },
    {
      id: "bmin_bach_french3",
      title: "French Suite No. 3 in B minor, BWV 814 (Menuet)",
      composer: "J. S. Bach · Baroque",
      story: "A stately Baroque court dance showing how crisp F♯ and C♯ sound in B minor!",
      tempoBpm: 112,
      motif: [n(71, 1), n(74, 1), n(78, 1), n(79, 0.5), n(78, 0.5), n(76, 0.5), n(74, 0.5), n(73, 1.5)],
      youtubeUrl: yt("Bach French Suite No 3 B minor BWV 814"),
      storyUrl: wiki("French Suites (Bach)"),
    },
  ],

  // 3: 3:00 — A Major / F♯ minor
  "3:major": [
    {
      id: "amaj_mozart_k331",
      title: "Piano Sonata No. 11 in A Major, K. 331 (Theme & Turkish March)",
      composer: "W. A. Mozart · Classical",
      story: "Begins with a singing 6/8 lullaby in A Major and finishes with the famous Alla Turca march!",
      tempoBpm: 108,
      motif: [n(73, 1), n(74, 0.5), n(73, 1), n(76, 0.5), n(76, 1), n(71, 0.5), n(73, 1), n(69, 1.2)],
      youtubeUrl: yt("Mozart Piano Sonata No 11 K 331 A major"),
      storyUrl: wiki("Piano Sonata No. 11 (Mozart)"),
    },
    {
      id: "amaj_chopin_polonaise",
      title: "Polonaise in A Major, Op. 40 No. 1 ('Military')",
      composer: "Frédéric Chopin · Romantic",
      story: "Full of triumphant fanfares and bold chords — one of the grandest marches in A Major!",
      tempoBpm: 104,
      motif: [n(69, 1), n(73, 0.5), n(76, 0.5), n(81, 1), n(76, 1), n(73, 1), n(69, 1.5)],
      youtubeUrl: yt("Chopin Military Polonaise A major Op 40 No 1"),
      storyUrl: wiki("Polonaises, Op. 40 (Chopin)"),
    },
  ],
  "3:minor": [
    {
      id: "fsmin_rach_conc1",
      title: "Piano Concerto No. 1 in F♯ minor (Opening Fanfare)",
      composer: "Sergei Rachmaninoff · Late Romantic",
      story: "Written when Rachmaninoff was just 17 — starts with thunderous cascading F♯ minor octaves!",
      tempoBpm: 120,
      motif: [n(66, 0.5), n(69, 0.5), n(73, 0.5), n(78, 1), n(76, 0.5), n(74, 0.5), n(73, 1.5)],
      youtubeUrl: yt("Rachmaninoff Piano Concerto No 1 F sharp minor"),
      storyUrl: wiki("Piano Concerto No. 1 (Rachmaninoff)"),
    },
    {
      id: "fsmin_scarlatti_k25",
      title: "Keyboard Sonata in F♯ minor, K. 25",
      composer: "Domenico Scarlatti · Baroque",
      story: "Scarlatti wrote 555 keyboard sonatas — this one leaps quickly across F♯–A–C♯–F♯ like a hummingbird!",
      tempoBpm: 132,
      motif: [n(66, 0.5), n(69, 0.5), n(73, 0.5), n(78, 0.5), n(76, 0.5), n(74, 0.5), n(73, 1.5)],
      youtubeUrl: yt("Scarlatti Sonata K 25 F sharp minor piano"),
      storyUrl: wiki("Domenico Scarlatti"),
    },
  ],

  // 4: 4:00 — E Major / C♯ minor
  "4:major": [
    {
      id: "emaj_chopin_op10_3",
      title: "Étude in E Major, Op. 10 No. 3 ('Tristesse')",
      composer: "Frédéric Chopin · Romantic",
      story: "Chopin himself said he had never written a more beautiful melody than this glowing E Major song!",
      tempoBpm: 72,
      motif: [n(71, 0.5), n(76, 1), n(78, 0.5), n(80, 1.5), n(78, 0.5), n(76, 1), n(71, 1.5)],
      youtubeUrl: yt("Chopin Etude Op 10 No 3 E major"),
      storyUrl: wiki("Étude Op. 10, No. 3 (Chopin)"),
    },
    {
      id: "emaj_bach_french6",
      title: "French Suite No. 6 in E Major, BWV 817 (Allemande)",
      composer: "J. S. Bach · Baroque",
      story: "Warm, radiant 4-sharp Baroque harmony climbing gently up E–F♯–G♯–B!",
      tempoBpm: 100,
      motif: [n(64, 0.5), n(68, 0.5), n(71, 0.5), n(76, 1), n(75, 0.5), n(73, 0.5), n(71, 1.5)],
      youtubeUrl: yt("Bach French Suite No 6 E major BWV 817"),
      storyUrl: wiki("French Suites (Bach)"),
    },
  ],
  "4:minor": [
    {
      id: "csmin_beethoven_moonlight",
      title: "'Moonlight' Sonata (Op. 27 No. 2, Mvt. 1)",
      composer: "L. van Beethoven · Classical/Romantic",
      story: "Hypnotic shimmering triplets in C♯ minor — a German poet said it sounded like moonlight on Lake Lucerne!",
      tempoBpm: 78,
      motif: [n(56, 0.5), n(61, 0.5), n(64, 0.5), n(56, 0.5), n(61, 0.5), n(64, 0.5), n(68, 1.5)],
      youtubeUrl: yt("Beethoven Moonlight Sonata 1st movement"),
      storyUrl: wiki("Piano Sonata No. 14 (Beethoven)"),
    },
    {
      id: "csmin_chopin_fantaisie",
      title: "Fantaisie-Impromptu in C♯ minor, Op. 66",
      composer: "Frédéric Chopin · Romantic",
      story: "Right hand races in 16th-note swirls against gentle rocking triplets in the left hand!",
      tempoBpm: 152,
      motif: [n(68, 0.5), n(69, 0.5), n(68, 0.5), n(67, 0.5), n(68, 0.5), n(73, 0.5), n(76, 1.2)],
      youtubeUrl: yt("Chopin Fantaisie Impromptu C sharp minor"),
      storyUrl: wiki("Fantaisie-Impromptu"),
    },
  ],

  // 5: 5:00 — B Major / G♯ minor
  "5:major": [
    {
      id: "bmaj_chopin_op32_1",
      title: "Nocturne in B Major, Op. 32 No. 1",
      composer: "Frédéric Chopin · Romantic",
      story: "Uses all 5 black keys under your fingers — pianists love B Major because it fits hand shape naturally!",
      tempoBpm: 76,
      motif: [n(66, 0.5), n(71, 1), n(70, 0.5), n(68, 0.5), n(66, 0.5), n(64, 0.5), n(63, 1.5)],
      youtubeUrl: yt("Chopin Nocturne in B major Op 32 No 1"),
      storyUrl: wiki("Nocturnes, Op. 32 (Chopin)"),
    },
    {
      id: "bmaj_bach_bwv868",
      title: "Prelude in B Major, BWV 868",
      composer: "J. S. Bach · Baroque",
      story: "A cheerful, crisp 5-sharp Baroque miniature from Book 1 of The Well-Tempered Clavier.",
      tempoBpm: 112,
      motif: [n(71, 0.5), n(70, 0.5), n(71, 0.5), n(66, 0.5), n(63, 0.5), n(66, 0.5), n(71, 1.2)],
      youtubeUrl: yt("Bach Prelude in B major BWV 868"),
      storyUrl: wiki("Prelude and Fugue in B major, BWV 868"),
    },
  ],
  "5:minor": [
    {
      id: "gsmin_liszt_campanella",
      title: "La Campanella (G♯ minor)",
      composer: "Franz Liszt · Romantic",
      story: "'The Little Bell' — iconic ringing high jumps celebrating Paganini's violin melody in G♯ minor!",
      tempoBpm: 116,
      motif: [n(75, 0.5), n(75, 0.5), n(73, 0.5), n(75, 0.5), n(71, 0.5), n(75, 0.5), n(68, 1.5)],
      youtubeUrl: yt("Liszt La Campanella piano"),
      storyUrl: wiki("La Campanella"),
    },
    {
      id: "gsmin_chopin_op25_6",
      title: "Étude in G♯ minor, Op. 25 No. 6 ('Thirds')",
      composer: "Frédéric Chopin · Romantic",
      story: "Shimmers like falling snowflakes in fast double-thirds across 5 sharps!",
      tempoBpm: 132,
      motif: [n(75, 0.5), n(73, 0.5), n(71, 0.5), n(70, 0.5), n(68, 0.5), n(71, 0.5), n(68, 1.2)],
      youtubeUrl: yt("Chopin Etude Op 25 No 6 G sharp minor"),
      storyUrl: wiki("Étude Op. 25, No. 6 (Chopin)"),
    },
  ],

  // 6: 6:00 — F♯/G♭ Major / D♯m/E♭m
  "6:major": [
    {
      id: "gbmaj_chopin_blackkeys",
      title: "Étude in G♭ Major, Op. 10 No. 5 ('Black Keys')",
      composer: "Frédéric Chopin · Romantic",
      story: "Almost every note in the right hand rides exclusively on the black keys! Fun party trick on piano.",
      tempoBpm: 138,
      motif: [n(70, 0.5), n(73, 0.5), n(78, 0.5), n(75, 0.5), n(73, 0.5), n(70, 0.5), n(66, 1.5)],
      youtubeUrl: yt("Chopin Black Keys Etude Op 10 No 5"),
      storyUrl: wiki("Étude Op. 10, No. 5 (Chopin)"),
    },
    {
      id: "fsmaj_chopin_barcarolle",
      title: "Barcarolle in F♯ Major, Op. 60",
      composer: "Frédéric Chopin · Romantic",
      story: "Like gliding in a Venetian gondola at sunset in lush 6-sharp F♯ Major!",
      tempoBpm: 88,
      motif: [n(66, 0.5), n(70, 0.5), n(73, 1), n(75, 0.5), n(73, 0.5), n(70, 1.5)],
      youtubeUrl: yt("Chopin Barcarolle in F sharp major Op 60"),
      storyUrl: wiki("Barcarolle (Chopin)"),
    },
  ],
  "6:minor": [
    {
      id: "dsmin_scriabin_op8_12",
      title: "Étude in D♯ minor, Op. 8 No. 12",
      composer: "Alexander Scriabin · Late Romantic",
      story: "Heroic, stormy anthem full of huge leaping left-hand chords in 6 sharps!",
      tempoBpm: 108,
      motif: [n(70, 0.5), n(66, 0.5), n(63, 1), n(70, 0.5), n(73, 0.5), n(75, 1.5)],
      youtubeUrl: yt("Scriabin Etude Op 8 No 12 D sharp minor"),
      storyUrl: wiki("Twelve Etudes, Op. 8 (Scriabin)"),
    },
    {
      id: "ebmin_chopin_op10_6",
      title: "Étude in E♭ minor, Op. 10 No. 6",
      composer: "Frédéric Chopin · Romantic",
      story: "Deep 6-flat midnight singing melody floating over quiet winding 16th notes.",
      tempoBpm: 72,
      motif: [n(70, 1.5), n(71, 0.5), n(70, 0.5), n(68, 0.5), n(66, 0.5), n(63, 1.5)],
      youtubeUrl: yt("Chopin Etude Op 10 No 6 E flat minor"),
      storyUrl: wiki("Étude Op. 10, No. 6 (Chopin)"),
    },
  ],

  // 7: 7:00 — D♭ Major / B♭ minor
  "7:major": [
    {
      id: "dbmaj_debussy_clair",
      title: "Clair de Lune (Suite Bergamasque)",
      composer: "Claude Debussy · Impressionist",
      story: "Debussy paints glowing moonlight on clouds using the soft 5-flat colours of D♭ Major!",
      tempoBpm: 72,
      motif: [n(77, 1.5), n(73, 0.5), n(77, 0.5), n(75, 0.5), n(73, 0.5), n(75, 0.5), n(72, 1.5)],
      youtubeUrl: yt("Debussy Clair de Lune piano"),
      storyUrl: wiki("Suite bergamasque"),
    },
    {
      id: "dbmaj_chopin_raindrop",
      title: "'Raindrop' Prelude, Op. 28 No. 15",
      composer: "Frédéric Chopin · Romantic",
      story: "Repeating A♭ notes patter like gentle raindrops on a Mallorca roof while a warm D♭ melody sings above!",
      tempoBpm: 80,
      motif: [n(69, 0.5), n(68, 0.5), n(77, 1.5), n(75, 0.5), n(73, 1), n(72, 0.5), n(73, 1.2)],
      youtubeUrl: yt("Chopin Raindrop Prelude D flat major"),
      storyUrl: wiki("Prelude, Op. 28, No. 15 (Chopin)"),
    },
  ],
  "7:minor": [
    {
      id: "bbmin_chopin_nocturne",
      title: "Nocturne in B♭ minor, Op. 9 No. 1",
      composer: "Frédéric Chopin · Romantic",
      story: "A dreamy midnight serenade with singing right-hand turns floating above rocking B♭ minor waves.",
      tempoBpm: 76,
      motif: [n(70, 0.5), n(73, 1), n(72, 0.5), n(73, 0.5), n(75, 0.5), n(73, 0.5), n(70, 1.5)],
      youtubeUrl: yt("Chopin Nocturne Op 9 No 1 B flat minor"),
      storyUrl: wiki("Nocturnes, Op. 9 (Chopin)"),
    },
    {
      id: "bbmin_chopin_sonata2",
      title: "Piano Sonata No. 2 in B♭ minor ('Funeral March')",
      composer: "Frédéric Chopin · Romantic",
      story: "One of the most dramatic 5-flat pieces ever composed — famous for its solemn steady march chords.",
      tempoBpm: 68,
      motif: [n(58, 1.5), n(58, 0.75), n(58, 0.25), n(58, 1), n(61, 0.75), n(60, 0.25), n(58, 1.5)],
      youtubeUrl: yt("Chopin Sonata No 2 B flat minor Funeral March"),
      storyUrl: wiki("Piano Sonata No. 2 (Chopin)"),
    },
  ],

  // 8: 8:00 — A♭ Major / F minor
  "8:major": [
    {
      id: "abmaj_liszt_liebestraum",
      title: "Liebestraum No. 3 in A♭ Major",
      composer: "Franz Liszt · Romantic",
      story: "Glows like a velvet sunset — its rich A♭–C–E♭ arpeggios sweep warmly from bass to treble!",
      tempoBpm: 82,
      motif: [n(60, 0.5), n(63, 0.5), n(68, 1), n(72, 0.5), n(75, 1), n(68, 0.5), n(72, 1.5)],
      youtubeUrl: yt("Liszt Liebestraum No 3 A flat major"),
      storyUrl: wiki("Liebesträume"),
    },
    {
      id: "abmaj_chopin_heroic",
      title: "Polonaise in A♭ Major, Op. 53 ('Heroic')",
      composer: "Frédéric Chopin · Romantic",
      story: "Famous thundering left-hand octaves like galloping horses — an all-time concert showstopper!",
      tempoBpm: 112,
      motif: [n(68, 0.75), n(72, 0.25), n(75, 0.5), n(75, 0.5), n(75, 0.5), n(77, 0.5), n(75, 1.5)],
      youtubeUrl: yt("Chopin Heroic Polonaise Op 53 A flat major"),
      storyUrl: wiki("Polonaise in A-flat major, Op. 53 (Chopin)"),
    },
  ],
  "8:minor": [
    {
      id: "fmin_beethoven_appass",
      title: "Piano Sonata No. 23 in F minor, Op. 57 ('Appassionata')",
      composer: "L. van Beethoven · Middle Period",
      story: "Begins with a mysterious quiet F minor arpeggio in the deep bass before erupting like thunder!",
      tempoBpm: 108,
      motif: [n(65, 0.5), n(60, 1), n(56, 0.5), n(53, 1.5), n(60, 0.5), n(65, 1), n(64, 1.5)],
      youtubeUrl: yt("Beethoven Appassionata Sonata F minor Op 57"),
      storyUrl: wiki("Piano Sonata No. 23 (Beethoven)"),
    },
    {
      id: "fmin_chopin_ballade4",
      title: "Ballade No. 4 in F minor, Op. 52",
      composer: "Frédéric Chopin · Romantic",
      story: "Often called the greatest solo piano piece ever written — weaves gentle 4-flat singing themes together!",
      tempoBpm: 84,
      motif: [n(60, 0.5), n(68, 1), n(67, 0.5), n(65, 0.5), n(64, 0.5), n(65, 1), n(68, 1.5)],
      youtubeUrl: yt("Chopin Ballade No 4 F minor Op 52"),
      storyUrl: wiki("Ballade No. 4 (Chopin)"),
    },
  ],

  // 9: 9:00 — E♭ Major / C minor
  "9:major": [
    {
      id: "ebmaj_chopin_op9_2",
      title: "Nocturne in E♭ Major, Op. 9 No. 2",
      composer: "Frédéric Chopin · Romantic",
      story: "One of the world's most beloved piano melodies — opens with a soulful Major 6th leap (B♭ up to G)!",
      tempoBpm: 72,
      motif: [n(70, 0.5), n(79, 1.5), n(77, 0.5), n(79, 0.5), n(77, 0.5), n(75, 1), n(72, 0.5), n(74, 1.2)],
      youtubeUrl: yt("Chopin Nocturne Op 9 No 2 E flat major"),
      storyUrl: wiki("Nocturnes, Op. 9 (Chopin)"),
    },
    {
      id: "ebmaj_beethoven_emperor",
      title: "Piano Concerto No. 5 in E♭ Major ('Emperor')",
      composer: "L. van Beethoven · Middle Period",
      story: "Grand sweeping E♭ Major arpeggios burst right out of bar 1 like fireworks in a concert hall!",
      tempoBpm: 112,
      motif: [n(63, 0.5), n(67, 0.5), n(70, 0.5), n(75, 1), n(74, 0.5), n(72, 0.5), n(70, 1.5)],
      youtubeUrl: yt("Beethoven Emperor Concerto E flat major"),
      storyUrl: wiki("Piano Concerto No. 5 (Beethoven)"),
    },
  ],
  "9:minor": [
    {
      id: "cmin_beethoven_pathetique",
      title: "Piano Sonata No. 8 in C minor, Op. 13 ('Pathétique')",
      composer: "L. van Beethoven · Early/Middle",
      story: "Opens with a thunderous C minor chord followed by a soaring heroic climb to high C!",
      tempoBpm: 88,
      motif: [n(60, 1.5), n(63, 0.5), n(67, 0.5), n(72, 1), n(71, 0.5), n(72, 1.5)],
      youtubeUrl: yt("Beethoven Pathetique Sonata Op 13 C minor"),
      storyUrl: wiki("Piano Sonata No. 8 (Beethoven)"),
    },
    {
      id: "cmin_chopin_rev",
      title: "Étude in C minor, Op. 10 No. 12 ('Revolutionary')",
      composer: "Frédéric Chopin · Romantic",
      story: "A dramatic storm in the left hand while bold dotted-rhythm chords ring out in C minor!",
      tempoBpm: 132,
      motif: [n(72, 1.5), n(71, 0.25), n(72, 0.25), n(74, 1), n(72, 0.5), n(68, 0.5), n(67, 1.5)],
      youtubeUrl: yt("Chopin Revolutionary Etude Op 10 No 12"),
      storyUrl: wiki("Étude Op. 10, No. 12 (Chopin)"),
    },
  ],

  // 10: 10:00 — B♭ Major / G minor
  "10:major": [
    {
      id: "bbmaj_mozart_k333",
      title: "Piano Sonata No. 13 in B♭ Major, K. 333",
      composer: "W. A. Mozart · Classical",
      story: "Graceful falling sigh motif in 2 flats — Mozart wrote it right around his 1783 tour in Linz!",
      tempoBpm: 120,
      motif: [n(79, 0.5), n(77, 0.5), n(75, 0.5), n(74, 1), n(70, 0.5), n(72, 0.5), n(74, 1.2)],
      youtubeUrl: yt("Mozart Piano Sonata K 333 B flat major"),
      storyUrl: wiki("Piano Sonata No. 13 (Mozart)"),
    },
    {
      id: "bbmaj_bach_partita1",
      title: "Partita No. 1 in B♭ Major, BWV 825 (Praeludium)",
      composer: "J. S. Bach · Baroque",
      story: "Bach's very first published work (1726) — cheerful curling B♭ Major lines you can dance to!",
      tempoBpm: 104,
      motif: [n(70, 0.5), n(74, 0.5), n(77, 0.5), n(75, 0.5), n(74, 0.5), n(72, 0.5), n(70, 1.5)],
      youtubeUrl: yt("Bach Partita No 1 B flat major BWV 825"),
      storyUrl: wiki("Partita for keyboard No. 1, BWV 825"),
    },
  ],
  "10:minor": [
    {
      id: "gmin_chopin_ballade1",
      title: "Ballade No. 1 in G minor, Op. 23",
      composer: "Frédéric Chopin · Romantic",
      story: "Tells an epic story from a quiet 6/8 sway all the way to a blazing G minor finale!",
      tempoBpm: 92,
      motif: [n(62, 1), n(67, 0.5), n(70, 1), n(69, 0.5), n(67, 0.5), n(66, 0.5), n(67, 1.5)],
      youtubeUrl: yt("Chopin Ballade No 1 G minor Op 23"),
      storyUrl: wiki("Ballade No. 1 (Chopin)"),
    },
    {
      id: "gmin_bach_english3",
      title: "English Suite No. 3 in G minor, BWV 808 (Gavotte)",
      composer: "J. S. Bach · Baroque",
      story: "Punchy, playful Baroque dance showcasing G minor's B♭ and E♭ colour!",
      tempoBpm: 118,
      motif: [n(74, 0.5), n(70, 0.5), n(67, 1), n(72, 0.5), n(70, 0.5), n(69, 0.5), n(66, 0.5), n(67, 1.2)],
      youtubeUrl: yt("Bach English Suite No 3 G minor Gavotte"),
      storyUrl: wiki("English Suites (Bach)"),
    },
  ],

  // 11: 11:00 — F Major / D minor
  "11:major": [
    {
      id: "fmaj_bach_italian",
      title: "Italian Concerto in F Major, BWV 971",
      composer: "J. S. Bach · Baroque",
      story: "Makes a single keyboard sound like a whole Italian orchestra trading loud & soft echoes!",
      tempoBpm: 126,
      motif: [n(77, 0.5), n(69, 0.5), n(72, 1), n(70, 0.5), n(69, 0.5), n(67, 0.5), n(65, 1.5)],
      youtubeUrl: yt("Bach Italian Concerto F major BWV 971"),
      storyUrl: wiki("Italian Concerto"),
    },
    {
      id: "fmaj_mozart_k332",
      title: "Piano Sonata No. 12 in F Major, K. 332",
      composer: "W. A. Mozart · Classical",
      story: "Opens with a peaceful singing F Major melody before bouncing through playful scales and trills!",
      tempoBpm: 112,
      motif: [n(65, 1), n(69, 1), n(72, 1), n(77, 1.5), n(74, 0.5), n(72, 0.5), n(70, 0.5), n(69, 1.2)],
      youtubeUrl: yt("Mozart Piano Sonata K 332 F major"),
      storyUrl: wiki("Piano Sonata No. 12 (Mozart)"),
    },
  ],
  "11:minor": [
    {
      id: "dmin_mozart_k397",
      title: "Fantasia in D minor, K. 397",
      composer: "W. A. Mozart · Classical",
      story: "Starts with haunting, mysterious D minor broken chords before surprising you with a joyful D Major ending!",
      tempoBpm: 88,
      motif: [n(62, 0.5), n(65, 0.5), n(69, 0.5), n(74, 0.5), n(77, 1), n(76, 0.5), n(74, 1.5)],
      youtubeUrl: yt("Mozart Fantasia in D minor K 397"),
      storyUrl: wiki("Fantasia in D minor, K. 397"),
    },
    {
      id: "dmin_bach_inv4",
      title: "Invention No. 4 in D minor, BWV 775",
      composer: "J. S. Bach · Baroque",
      story: "A swirling race between right and left hands — an RCM Level 6 favorite showcasing D minor's raised C♯!",
      tempoBpm: 126,
      motif: [n(62, 0.5), n(64, 0.5), n(65, 0.5), n(67, 0.5), n(69, 0.5), n(70, 0.5), n(61, 1.5)],
      youtubeUrl: yt("Bach Invention No 4 D minor BWV 775"),
      storyUrl: wiki("Inventions and Sinfonias (Bach)"),
    },
  ],
};

export function getMasterpiecesForKey(sliceIdx, ring = "major") {
  const key = `${sliceIdx}:${ring === "minor" ? "minor" : "major"}`;
  return KEY_MASTERPIECES[key] || [];
}

export function getMasterpieceById(pieceId) {
  for (const list of Object.values(KEY_MASTERPIECES)) {
    const found = list.find((item) => item.id === pieceId);
    if (found) return found;
  }
  return null;
}
