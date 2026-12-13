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
  },
  {
    id: "bay-hop-home",
    shelf: "story-adventures",
    languageFocus: "Pairs and comparisons",
    subject: "english",
    title: "Hop, Hop, Home!",
    blurb: "Finn and Piper get lost with Lili and Songsong. Can you light Glow’s lantern and help them find their way home?",
    art: "assets/library/art/hop-home-03.webp",
    pages: [
      {
        text: "Piper, look! Number Forest! Let's find Lili and Songsong.",
        speaker: "fanfan",
        art: "assets/library/art/hop-home-01.webp",
        alt: "Finn points through the leafy arch into Number Forest. Piper waves.",
        spots: [
          { label: "Bird on the arch", sound: "bird", x: 88, y: 10 },
          { label: "Waves by the lighthouse", sound: "wave", x: 10, y: 43 }
        ]
      },
      {
        text: "Two fluffy tails! I see you, little squirrels!",
        speaker: "paopao",
        art: "assets/library/art/hop-home-02.webp",
        alt: "Two fluffy orange tails poke out from behind an oak. Finn and Piper have spotted them.",
        spots: [
          { label: "A tail in the leaves", sound: "rustle", x: 85, y: 42 }
        ]
      },
      {
        text: "Come and play! Hop on the stump. Hop off again!",
        speaker: "lili",
        art: "assets/library/art/hop-home-03.webp",
        alt: "Lili leaps off a stump. Songsong, Finn and Piper join the game.",
        spots: [
          { label: "Tree stump", sound: "knock", x: 48, y: 78 },
          { label: "Leaves in the breeze", sound: "wind", x: 72, y: 19 }
        ]
      },
      {
        text: "Hop over the puddle! Oops! I went in!",
        speaker: "songsong",
        art: "assets/library/art/hop-home-04.webp",
        alt: "Songsong lands in a puddle with a splash. His three friends jump up around him.",
        spots: [
          { label: "A big splash", sound: "water", x: 62, y: 82 }
        ]
      },
      {
        text: "One last hop! Oh! Where did the sun go?",
        speaker: "fanfan",
        art: "assets/library/art/hop-home-05.webp",
        alt: "Finn leaps from a log. The last light fades and a crescent moon appears.",
        spots: [
          { label: "The hollow log", sound: "knock", x: 13, y: 75 },
          { label: "Pine branches", sound: "wind", x: 87, y: 17 }
        ]
      },
      {
        text: "Which way is your house? These paths all look the same.",
        speaker: "paopao",
        art: "assets/library/art/hop-home-06.webp",
        alt: "At a fork in the dark woods, Piper holds Lili's paw. Which path leads home?",
        spots: [
          { label: "Wind in the trees", sound: "wind", x: 84, y: 17 },
          { label: "Ferns by the path", sound: "rustle", x: 11, y: 84 }
        ]
      },
      {
        text: "Hello! I'm Glow, a forest fairy. I can show you the way.",
        speaker: "glow",
        art: "assets/library/art/hop-home-07.webp",
        alt: "A tiny winged fairy with a lantern floats out from under a fern. All four friends look up.",
        spots: [
          { label: "Glow's wings", sound: "chime", x: 16, y: 35 }
        ]
      },
      {
        text: "My lantern needs ten stars. Some are gold and some are blue.",
        speaker: "glow",
        art: "assets/library/art/hop-home-08.webp",
        alt: "Finn peers into Glow's dim lantern. Glow points at the dark glass.",
        starTotal: 10,
        spots: [
          { label: "The glass lantern", sound: "tap", x: 56, y: 65 }
        ]
      },
      {
        text: "We need two more gold stars than blue stars. How many of each?",
        speaker: "fanfan",
        art: "assets/library/art/hop-home-09.webp",
        alt: "Finn, Piper, Lili and Songsong gather around the little lantern on a mossy log.",
        puzzle: {
          kind: "compare-groups",
          total: 10,
          extraGold: 2
        },
        spots: [
          { label: "The mossy log", sound: "knock", x: 68, y: 85 }
        ]
      },
      {
        text: "Four pairs, plus two gold stars! Six gold and four blue!",
        speaker: "lili",
        art: "assets/library/art/hop-home-10.webp",
        alt: "Lili holds up the bright lantern. Golden light curls around all four friends and Glow.",
        starGroups: {gold: 6, blue: 4},
        spots: [
          { label: "The shining lantern", sound: "chime", x: 65, y: 32 }
        ]
      },
      {
        text: "Look! The light makes a little star on the path!",
        speaker: "songsong",
        art: "assets/library/art/hop-home-11.webp",
        alt: "Songsong points to a patch of light shaped like a star on a stepping stone.",
        spots: [
          { label: "A star on the path", sound: "chime", x: 47, y: 58 }
        ]
      },
      {
        text: "Follow the star, little friends. Hop, hop, home!",
        speaker: "glow",
        art: "assets/library/art/hop-home-12.webp",
        alt: "Glow leads the four friends over a little bridge towards a light in an oak tree.",
        spots: [
          { label: "The running brook", sound: "water", x: 53, y: 86 },
          { label: "Hops on the bridge", sound: "tap", x: 37, y: 62 }
        ]
      },
      {
        text: "I see your red door! We found your house!",
        speaker: "paopao",
        art: "assets/library/art/hop-home-13.webp",
        alt: "At the squirrels' tree house, Piper points to the round red door. Songsong waves them in.",
        spots: [
          { label: "Knock on the door", sound: "knock", x: 71, y: 48 }
        ]
      },
      {
        text: "Warm socks for me. Warm milk for us all. What a day!",
        speaker: "songsong",
        art: "assets/library/art/hop-home-14.webp",
        alt: "Lili pours warm milk. Songsong shows off his striped socks. Finn and Piper smile by the fire.",
        spots: [
          { label: "Milk in the mug", sound: "water", x: 47, y: 68 },
          { label: "Soft woolly socks", sound: "rustle", x: 69, y: 83 }
        ]
      }
    ]
  }
);
