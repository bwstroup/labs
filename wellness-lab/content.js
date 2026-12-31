/* Wellness Lab content: every picture, word and spoken line lives here, not in the code.
   img: file name in img/ without .webp, or null when the picture is still being made (the app shows a placeholder).
   say: key of a recorded line in voice.json (text in voice_script.json). */
window.WL = {
  rooms: [
    { id: "move",    name: "The gym",        img: "scene-gym",     say: "r_move" },
    { id: "doctor",  name: "Doctor",         img: "scene-doctor",  say: "r_doctor" },
    { id: "dentist", name: "Dentist",        img: "scene-dentist", say: "r_dentist" },
    { id: "feel",    name: "How I feel",     img: "face-happy",    say: "r_feel" },
    { id: "food",    name: "Kitchen",        img: "scene-kitchen", say: "r_food" },
    { id: "rest",    name: "Bedtime",        img: "room-bedroom",  say: "r_rest" },
    { id: "play",    name: "Play time",      img: "play-jump",            say: "r_play" },
    { id: "friends", name: "Friends",        img: "otter-happy",          say: "r_friends" }
  ],

  /* Friends room: Ollie the sea otter (from Relationships Lab, which is now Felix's app).
     Look: Ollie finds something; Everett taps Look. Help: Ollie shows a feeling; Everett picks what helps.
     Ollie speaks in his own voice (Kokoro bm_fable). Five rounds finish a game. */
  friends: {
    rounds: 5,
    looks: ["starfish", "shell", "fish", "pebble", "crab"],
    helps: [
      { id: "hug",     name: "Hug" },
      { id: "five",    name: "High five" },
      { id: "bandage", name: "Bandage" },
      { id: "paws",    name: "Hold paws" }
    ],
    /* ok: what helps this feeling. Any other pick gets the hint line (hint_<feeling>). */
    needs: [
      { feeling: "sad",     img: "otter-sad",     ok: ["hug", "paws"] },
      { feeling: "happy",   img: "otter-happy",   ok: ["five"] },
      { feeling: "pain",    img: "otter-pain",    ok: ["bandage"] },
      { feeling: "worried", img: "otter-worried", ok: ["paws", "hug"] },
      { feeling: "shy",     img: "otter-shy",     ok: ["paws"] }
    ]
  },

  /* Stars: one star the first time each day he finishes a move, a game, a visit or a play activity.
     Every "goal" stars is a real-life prize, given by a grown-up. */
  stars: { goal: 10 },

  /* Play room: everyday play any child does. NOT from the therapist; kept apart from the gym.
     img: the picture made in Image Playground (null until it arrives). */
  play: [
    { id: "run",        name: "Running",          img: "play-run", say: "pl_run",        tip: "Run, run, run!" },
    { id: "jump",       name: "Jumping",          img: "play-jump", say: "pl_jump",       tip: "Feet together. Jump!" },
    { id: "up",         name: "Up the stairs",    img: "play-up", say: "pl_up",         tip: "Hold the rail. Step up." },
    { id: "down",       name: "Down the stairs",  img: "play-down", say: "pl_down",       tip: "Hold the rail. Step down slowly." },
    { id: "ladder",     name: "Climbing ladder",  img: "play-ladder", say: "pl_ladder",     tip: "Hands on the rung, then a foot." },
    { id: "swing",      name: "Swing",            img: "play-swing", say: "pl_swing",      tip: "Hold on tight and swing." },
    { id: "crashpad",   name: "Crash pad",        img: "play-crashpad", say: "pl_crashpad",   tip: "Ready, set, flop!" },
    { id: "trampoline", name: "Trampoline",       img: "play-trampoline", say: "pl_trampoline", tip: "Bounce, bounce, bounce." },
    { id: "mat",        name: "Mat rolls",        img: null, say: "pl_mat",        tip: "Arms up. Roll like a log." }
  ],

  /* Move room: only what the therapists prescribe (copied from Move Lab, text paraphrased from the PT handout). */
  moves: [
    { id: "bridge", num: 1, name: "Bridge Builder", sheet: "Glute bridges", by: "PT", daily: 1, weekly: 7, car: true,
      frames: ["move-bridgeRest", "move-bridgeUp"], say: "m_bridge",
      setup: "Lie on your back with knees bent and heels on the floor.",
      move: "Squeeze the bottom muscles, then slowly lift the hips into a bridge, rolling up one part of the back at a time. Reverse to lower back down, one vertebra at a time.",
      tip: "Keep it slow and controlled. Keep the tummy tight.",
      kid: "Make a tunnel. Tap 2 and a car drives under." },
    { id: "kneel", num: 2, name: "Rescue Rise", sheet: "Playing in half kneeling", by: "PT", daily: 1, weekly: 7, sided: true,
      frames: ["move-kneel", "move-rise", "move-stand"], say: "m_kneel",
      setup: "Start in half kneeling, with one leg bent in front of the body.",
      move: "Lean the body forward over the front leg, then push up through it to rise to standing.",
      tip: "Keep good posture the whole time.",
      kid: "Kneel tall, lean, push up, stand tall." }
  ],
  people: [
    { id: "everett", name: "Everett", cls: "ev" },
    { id: "mom", name: "Mom", cls: "mom", l: "M" },
    { id: "dad", name: "Dad", cls: "dad", l: "D" },
    { id: "felix", name: "Felix", cls: "felix", l: "F" }
  ],

  /* Picture-by-picture visits. Each step: picture, spoken line, caption (same words). */
  visits: {
    doctor: [
      { img: "everett-scale",    say: "v1", text: "First, stand on the scale. It shows how big you are growing." },
      { img: "scene-doctor",     say: "v2", text: "Now sit on the table. The paper crinkles." },
      { img: "tool-stethoscope", say: "v3", text: "The stethoscope listens to your heart. Thump, thump." },
      { img: "tool-ear-light",   say: "v4", text: "The ear light looks inside your ears. It doesn't hurt." },
      { img: "tool-thermometer", say: "v5", text: "The thermometer checks if you are too warm." },
      { img: "tool-reflex",      say: "v6", text: "The little hammer taps your knee. Your leg kicks all by itself!" },
      { img: "tool-bandage",     say: "v7", text: "Sometimes you get a bandage." },
      { img: "helper-doctor",    say: "v8", text: "All done. Great visit!" }
    ],
    dentist: [
      { img: "scene-dentist",      say: "t1", text: "Climb into the big chair. It goes up and down." },
      { img: "helper-dentist",     say: "t2", text: "This is the dentist. He keeps your teeth healthy." },
      { img: "scene-dentist-open", say: "t3", text: "Open wide, like a lion!" },
      { img: "tool-mirror",        say: "t4", text: "A tiny mirror helps him see every tooth." },
      { img: "tool-toothbrush",    say: "t5", text: "He cleans your teeth until they feel smooth." },
      { img: "everett-dentist",    say: "t6", text: "All done. Shiny teeth!" }
    ],
    rest: [
      { img: "everett-wash",  say: "s1", text: "Wash your hands." },
      { img: "everett-brush", say: "s2", text: "Brush your teeth." },
      { img: "everett-pajamas", say: "s3", text: "Put on your pajamas." },
      { img: "everett-drink-pj", say: "s4", text: "A little sip of water." },
      { img: "everett-sleep-pj", say: "s5", text: "Into bed. Snuggle under the blanket." },
      { img: "room-bedroom",  say: "s6", text: "Close your eyes. Goodnight." }
    ]
  },

  /* Find it: zones on img/everett-stand.webp, in percent of the picture (x, y, radius). */
  parts: [
    { id: "head",  word: "head",  z: [[50, 15, 9]] },
    { id: "eyes",  word: "eyes",  z: [[46.5, 29, 4.5], [56, 29, 4.5]] },
    { id: "nose",  word: "nose",  z: [[51, 32.5, 3]] },
    { id: "mouth", word: "mouth", z: [[51, 36.5, 3.5]] },
    { id: "ears",  word: "ears",  z: [[36.5, 32, 4], [63.5, 32, 4]] },
    { id: "tummy", word: "tummy", z: [[50, 57, 8]] },
    { id: "hands", word: "hands", z: [[37, 74, 4.5], [63, 74, 4.5]] },
    { id: "knees", word: "knees", z: [[44.5, 81, 4.5], [56.5, 81, 4.5]] },
    { id: "feet",  word: "feet",  z: [[43, 93.5, 5.5], [57.5, 93.5, 5.5]] }
  ],
  /* Heartbeat: the heart spot on img/everett-exam.webp (percent). */
  heart: [53, 50, 7],

  /* Feelings. The first eight have pictures; the rest are on their way. */
  feelings: [
    { id: "happy",       word: "Happy",       img: "face-happy",       help: null },
    { id: "sad",         word: "Sad",         img: "face-sad",         help: "hug" },
    { id: "angry",       word: "Angry",       img: "face-angry",       help: "breathe" },
    { id: "worried",     word: "Worried",     img: "face-worried",     help: "hug" },
    { id: "overwhelmed", word: "Overwhelmed", img: "face-overwhelmed", help: "breathe" },
    { id: "frustrated",  word: "Frustrated",  img: "face-frustrated",  help: "breathe" },
    { id: "tired",       word: "Tired",       img: "face-tired",       help: "rest" },
    { id: "hungry",      word: "Hungry",      img: "face-hungry",      help: "food" },
    { id: "calm",        word: "Calm",        img: "face-calm",        help: null },
    { id: "scared",      word: "Scared",      img: "face-scared",      help: "hug" },
    { id: "silly",       word: "Silly",       img: "face-silly",       help: null },
    { id: "hurt",        word: "Hurt",        img: "face-hurt",        help: "hug" },
    { id: "thirsty",     word: "Thirsty",     img: null,               help: "drink" }
  ],
  helps: {
    breathe: { label: "Belly breath", img: "everett-breathe" },
    rest:    { label: "Go to bed",    img: "everett-sleep-pj" },
    food:    { label: "Kitchen",      img: "everett-carrot" },
    drink:   { label: "Drink water",  img: "everett-drink" },
    hug:     { label: "Find a grown-up", img: "everett-wave" }
  },

  /* Kitchen. color is used by the rainbow plate; brown and white foods sit on the shelf only. */
  foods: [
    { id: "tomato",          name: "Tomato",           color: "red",    img: "food-tomato" },
    { id: "cherry-tomatoes", name: "Cherry tomatoes",  color: "red",    img: "food-cherry-tomatoes" },
    { id: "apple",           name: "Apple",            color: "red",    img: null },
    { id: "strawberry",      name: "Strawberry",       color: "red",    img: null },
    { id: "carrot",          name: "Carrot",           color: "orange", img: "food-carrot" },
    { id: "sweet-potato",    name: "Sweet potato",     color: "orange", img: "food-sweet-potato" },
    { id: "cantaloupe",      name: "Cantaloupe",       color: "orange", img: "food-cantaloupe" },
    { id: "orange",          name: "Orange",           color: "orange", img: null },
    { id: "delicata",        name: "Squash",           color: "yellow", img: "food-delicata" },
    { id: "banana",          name: "Banana",           color: "yellow", img: null },
    { id: "pepper",          name: "Yellow pepper",    color: "yellow", img: null },
    { id: "corn",            name: "Corn",             color: "yellow", img: null },
    { id: "broccoli",        name: "Broccoli",         color: "green",  img: null },
    { id: "spinach",         name: "Spinach",          color: "green",  img: "food-spinach" },
    { id: "green-beans",     name: "Green beans",      color: "green",  img: "food-green-beans" },
    { id: "brussels",        name: "Brussels sprouts", color: "green",  img: "food-brussels" },
    { id: "avocado",         name: "Avocado",          color: "green",  img: "food-avocado" },
    { id: "asparagus",       name: "Asparagus",        color: "green",  img: "food-asparagus" },
    { id: "cabbage",         name: "Cabbage",          color: "green",  img: "food-cabbage" },
    { id: "basil",           name: "Basil",            color: "green",  img: "food-basil" },
    { id: "arugula",         name: "Arugula",          color: "green",  img: "food-arugula" },
    { id: "artichoke",       name: "Artichoke",        color: "green",  img: "food-artichoke" },
    { id: "fennel",          name: "Fennel",           color: "green",  img: "food-fennel" },
    { id: "beet",            name: "Beet",             color: "purple", img: "food-beet" },
    { id: "purple-carrot",   name: "Purple carrot",    color: "purple", img: "food-purple-carrot" },
    { id: "blueberries",     name: "Blueberries",      color: "purple", img: null },
    { id: "butternut",       name: "Butternut squash", color: "brown",  img: "food-butternut" },
    { id: "onion",           name: "Onion",            color: "brown",  img: "food-onion" },
    { id: "shallot",         name: "Shallot",          color: "brown",  img: "food-shallot" },
    { id: "ginger",          name: "Ginger",           color: "brown",  img: "food-ginger" }
  ],
  rainbow: [
    { id: "red",    word: "red",    hex: "#B5483B" },
    { id: "orange", word: "orange", hex: "#D9822B" },
    { id: "yellow", word: "yellow", hex: "#D8B23A" },
    { id: "green",  word: "green",  hex: "#4E8A4A" },
    { id: "purple", word: "purple", hex: "#6B4A86" }
  ],

  credits: [
    "Everett, the helpers, rooms and tools: made by Bryan in Apple Image Playground · BWS.",
    "Feeling faces: drawn and colored by Danielle, animated by Bryan with AI tools · DS · BWS.",
    "Move pictures: from Move Lab, made in Image Playground · BWS.",
    "Vegetable drawings: drawn by Danielle, colored by Bryan · DS · BWS.",
    "Voice: Kokoro (af_heart; Ollie is bm_fable), recorded with tools/record_voice.py.",
    "Ollie the otter: made in Apple Image Playground for Relationships Lab · BWS. Sea objects and help pictures in the Friends room: drawn in code.",
    "Exercise text: paraphrased from Everett's physical therapy handout."
  ]
};
