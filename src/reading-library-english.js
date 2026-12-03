/* Original Letter Bay stories. Hotspots are measured against the full illustration. */
(globalThis.ReadingLibraryShelves ||= []).push(
  { id: 'little-stories', title: 'Little Stories' },
  { id: 'story-adventures', title: 'Story Adventures' }
);

(globalThis.ReadingLibraryTitles ||= []).push(
  {
    id: "bay-little-boat",
    shelf: "little-stories",
    languageFocus: "Action words",
    subject: "english",
    title: "A Boat for Two",
    blurb: "A paper boat gets stuck. Can two friends send it sailing again?",
    pages: [
      {
        text: "One fold, two folds. Look, Piper! I made a boat.",
        speaker: "fanfan",
        art: "assets/library/art/little-boat-1.webp",
        alt: "Finn folds a little red paper boat on the pier. Piper leans closer to see.",
        spots: [
          { label: "Folded paper", sound: "rustle", x: 57, y: 65 },
          { label: "Little waves", sound: "wave", x: 9, y: 54 }
        ]
      },
      {
        text: "I push it out. Oh! Our boat is stuck on a stick.",
        speaker: "paopao",
        art: "assets/library/art/little-boat-2.webp",
        alt: "A stick in the shallows catches the red boat as Piper lets it go.",
        spots: [
          { label: "The lapping water", sound: "water", x: 62, y: 88 }
        ]
      },
      {
        text: "I blow from here. Piper, blow from there!",
        speaker: "fanfan",
        art: "assets/library/art/little-boat-3.webp",
        alt: "Finn and Piper crouch on opposite sides and blow the little boat away from the stick.",
        spots: [
          { label: "Grass in the breeze", sound: "wind", x: 47, y: 47 },
          { label: "The ripples", sound: "water", x: 61, y: 83 }
        ]
      },
      {
        text: "It floats! Move over, Finn. I want to sail my leaf beside it.",
        speaker: "paopao",
        art: "assets/library/art/little-boat-4.webp",
        alt: "The red paper boat and Piper’s golden leaf float side by side.",
        spots: [
          { label: "Golden leaf", sound: "rustle", x: 62, y: 74 },
          { label: "The waves", sound: "wave", x: 74, y: 82 }
        ]
      }
    ]
  },
  {
    id: "bay-rain-song",
    shelf: "little-stories",
    languageFocus: "Sound words",
    subject: "english",
    title: "The Rain Band",
    blurb: "One rainy afternoon, the whole porch starts to play.",
    pages: [
      {
        text: "Tap, tap. What is tapping on my roof?",
        speaker: "paopao",
        art: "assets/library/art/rain-song-1.webp",
        alt: "Piper and Finn look up as the first drops tap the roof of their porch.",
        spots: [
          { label: "Raindrops on the roof", sound: "rain", x: 67, y: 12 }
        ]
      },
      {
        text: "Listen to my tin cup. Ping, ping, ping!",
        speaker: "fanfan",
        art: "assets/library/art/rain-song-2.webp",
        alt: "Finn holds a tin cup under the dripping eave while Piper listens.",
        spots: [
          { label: "Tin cup", sound: "chime", x: 52, y: 53 },
          { label: "Falling drops", sound: "rain", x: 50, y: 25 }
        ]
      },
      {
        text: "My wooden box goes tok, tok, tok. Play with me!",
        speaker: "paopao",
        art: "assets/library/art/rain-song-3.webp",
        alt: "Piper drums on a little wooden box with one paw. Finn waits with his cup.",
        spots: [
          { label: "Wooden box", sound: "knock", x: 48, y: 76 }
        ]
      },
      {
        text: "Ping and tok! Our rain band has a new singer.",
        speaker: "fanfan",
        art: "assets/library/art/rain-song-4.webp",
        alt: "A small bird sings by the porch as Finn taps the cup and Piper drums on the box.",
        spots: [
          { label: "Singing bird", sound: "bird", x: 84, y: 13 },
          { label: "Tin cup", sound: "chime", x: 35, y: 68 }
        ]
      }
    ]
  },
  {
    id: "bay-borrowed-shell",
    shelf: "story-adventures",
    languageFocus: "Questions and clues",
    subject: "english",
    title: "Who Took My Shell?",
    blurb: "Piper leaves a shell on the sand. Then it starts to walk.",
    pages: [
      {
        text: "I found a curly shell. I will leave it right here.",
        speaker: "paopao",
        art: "assets/library/art/borrowed-shell-1.webp",
        alt: "Piper places a striped spiral shell beside a flat stone while Finn watches.",
        spots: [
          { label: "Beach grass", sound: "rustle", x: 93, y: 46 },
          { label: "Small waves", sound: "wave", x: 7, y: 41 }
        ]
      },
      {
        text: "The shell is gone! Look at that little trail.",
        speaker: "fanfan",
        art: "assets/library/art/borrowed-shell-2.webp",
        alt: "Finn points to a wiggly trail leading away from the stone.",
        spots: [
          { label: "Tide pool", sound: "water", x: 75, y: 67 }
        ]
      },
      {
        text: "There it is, behind the log. Wait! It has legs!",
        speaker: "paopao",
        art: "assets/library/art/borrowed-shell-3.webp",
        alt: "A tiny hermit crab in the striped shell peeks out from behind a log.",
        spots: [
          { label: "Little crab feet", sound: "tap", x: 69, y: 89 },
          { label: "Hollow log", sound: "knock", x: 52, y: 79 }
        ]
      },
      {
        text: "Keep your little house, crab. We can draw a shell in the sand!",
        speaker: "fanfan",
        art: "assets/library/art/borrowed-shell-4.webp",
        alt: "The crab scurries away while Finn and Piper draw a big spiral together.",
        spots: [
          { label: "Scuttling crab", sound: "tap", x: 77, y: 81 },
          { label: "The tide", sound: "wave", x: 91, y: 89 }
        ]
      }
    ]
  }
);
