"""Builds relationships-lab/content.json and checks it. Run: python3 -I make_content.py <out_dir>"""
import json, sys, pathlib

OUT = pathlib.Path(sys.argv[1])

CAST = {
    "echo": {"name": "Echo", "animal": "dolphin", "species": "Bottlenose dolphin", "station": "The Lagoon"},
    "nana": {"name": "Nana Tembo", "animal": "elephant", "species": "African elephant", "station": "Feelings"},
    "ollie": {"name": "Ollie", "animal": "otter", "species": "Sea otter", "station": "Connection"},
    "tuck": {"name": "Tuck", "animal": "penguin", "species": "Emperor penguin", "station": "Trouble and Repair"},
    "moss": {"name": "Moss", "animal": "capybara", "species": "Capybara", "station": "Widening the Circle"},
}

# Every face we have, by feeling. The first one is the Field Guide picture.
FACES = {
    "calm": ["capybara-rest", "dolphin-rest", "elephant-rest", "otter-rest", "penguin-rest"],
    "happy": ["dolphin-happy", "elephant-happy", "otter-happy"],
    "sad": ["otter-sad", "elephant-sad", "capybara-sad"],
    "surprised": ["dolphin-surprised"],
    "worried": ["otter-worried"],
    "confused": ["capybara-confused"],
    "overwhelmed": ["elephant-overwhelmed"],
    "afraid": ["elephant-afraid"],
    "embarrassed": ["elephant-embarrassed"],
    "shy": ["otter-shy"],
    "enamored": ["otter-inlove"],
    "contempt": ["otter-contempt"],
    "pain": ["otter-pain"],
    "angry": ["penguin-angry"],
    "jealous": ["penguin-jealous"],
    "proud": ["penguin-proud"],
    "disgusted": ["capybara-disgusted"],
    "lonely": ["capybara-lonely"],
}

FEELINGS = [
    ("calm", "Calm", "moss", "low", True,
     "Settled inside. Nothing is pulling at you, and you can think clearly.",
     "Slow breathing, loose shoulders, a quiet tummy.",
     "Notice it. Calm is the best time to talk about something hard or try something new."),
    ("happy", "Happy", "echo", "high", True,
     "Something good happened, or you are with people you like.",
     "A smile you didn't plan, light feet, energy to share.",
     "Share it. Telling someone good news makes it last longer."),
    ("sad", "Sad", "ollie", "low", False,
     "You lost something, or something didn't go the way you hoped.",
     "A heavy body, a tight throat, maybe tears.",
     "Tears are allowed. A hug, a quiet spot, or someone who listens."),
    ("surprised", "Surprised", "echo", "high", True,
     "Something happened that you didn't expect. A second later it can turn into a good feeling or a bad one.",
     "Eyebrows up, mouth open, a quick breath in.",
     "Take a moment to find out what happened before you decide how you feel."),
    ("worried", "Worried", "ollie", "high", False,
     "Thinking a bad thing might happen later.",
     "Busy thoughts, a tight tummy, trouble falling asleep.",
     "Say the worry out loud to someone. Make a plan for the part you can control."),
    ("confused", "Confused", "moss", "low", False,
     "Your brain has pieces that don't fit together yet.",
     "A tilted head, a scrunched forehead, a 'wait, what?'",
     "Ask a question. Confused is the first step to understanding."),
    ("overwhelmed", "Overwhelmed", "nana", "high", False,
     "Too much at once: too many jobs, too much noise, or too many feelings.",
     "Hard to think, wanting to hide or cry, everything feels loud.",
     "Stop and breathe. Then pick one small thing to do first."),
    ("afraid", "Afraid", "nana", "high", False,
     "You think you might get hurt, or something scary feels close.",
     "A fast heartbeat, wide eyes, wanting to run or freeze.",
     "Find a grown-up you trust. Saying 'I'm scared' is brave."),
    ("embarrassed", "Embarrassed", "nana", "high", False,
     "You feel like everyone is looking at a mistake you made.",
     "A hot face and wanting to disappear.",
     "Everyone has these moments. Be the friend who doesn't laugh."),
    ("shy", "Shy", "ollie", "low", False,
     "Unsure around new people or in a new place, even when part of you wants to join in.",
     "A quiet voice, looking down, staying close to someone you know.",
     "Start small: a wave or a smile. Shy shrinks as you get to know people."),
    ("enamored", "Enamored", "ollie", "high", True,
     "Loving something so much you can't stop thinking about it: a perfect shell, a new puppy, a favorite song.",
     "Dreamy eyes, a big warm feeling, wanting to look again and again.",
     "Enjoy it, and share it with someone who will get it."),
    ("contempt", "Contempt", "ollie", "high", False,
     "Acting as if you are better than someone, and letting it show with an eye roll, a smirk or a mean joke.",
     "Chin up, eyes rolling, a one-sided smile.",
     "Everyone feels it sometimes; showing it is what hurts. Dr. John Gottman, who studies relationships, found contempt is one of the most harmful ways people treat each other. Say what is bothering you, with respect."),
    ("pain", "In pain", "ollie", "high", False,
     "Your body is hurt: a scrape, a bump or a tummy ache.",
     "Wincing, holding the sore spot, maybe tears.",
     "Tell a grown-up where it hurts. Ice, a bandage or rest."),
    ("angry", "Angry", "tuck", "high", False,
     "Something feels unfair, or someone got in your way.",
     "A hot face, tight fists, a loud voice.",
     "Angry is okay; hurting is not. Breathe, step away, then say what feels unfair."),
    ("jealous", "Jealous", "tuck", "high", False,
     "Wanting what someone else has: a toy, a turn, or a friend's attention.",
     "Side-eye, a sinking feeling, wanting to grab or say something mean.",
     "Name it: 'I feel jealous.' Then ask for a turn or ask to join in."),
    ("proud", "Proud", "tuck", "high", True,
     "Feeling good about something you did, especially something that was hard.",
     "Standing tall, chest out, wanting to show someone.",
     "Enjoy it. 'I worked hard' says it better than 'I'm the best.'"),
    ("disgusted", "Disgusted", "moss", "high", False,
     "Something seems gross, or something seems wrong.",
     "A wrinkled nose, pulling away, 'yuck.'",
     "Step back from it. If someone made you the food, 'no, thank you' is kind."),
    ("lonely", "Lonely", "moss", "low", False,
     "Wishing you had someone to be with, even when people are nearby.",
     "Quiet and heavy, watching others play.",
     "Ask to join, or look for someone else who is alone. Lots of people hide lonely."),
]

def r(text, best, why):
    return {"text": text, "best": best, "why": why}

SCENES = [
    ("sandcastle", "ollie", "Ollie spent all afternoon on a sandcastle with four towers. One wave flattened it just before he finished.",
     "sad", ["sad", "proud", "disgusted"], "What could you say to Ollie?",
     [r("That's so disappointing. You worked on it all afternoon.", True, "It names the feeling and shows Ollie you get it. Fixing can come after."),
      r("It's just sand. Build another one.", False, "True, but it skips Ollie's feeling. 'Just' makes a feeling sound small."),
      r("You should have built it farther from the water.", False, "Advice right now sounds like blame. Save tips for later, if he asks.")]),
    ("recess", "tuck", "Tuck's best friend spent the whole recess playing with a new kid. Tuck watched from the swings.",
     "jealous", ["jealous", "proud", "calm"], "What could you say to Tuck?",
     [r("It's hard when your friend plays with someone new. Want to ask if you can join them?", True, "It names the feeling and gives Tuck a way back into the game."),
      r("Stop being jealous.", False, "Telling someone to stop a feeling doesn't make it stop. It just teaches them to hide it."),
      r("Then find a new best friend.", False, "One recess doesn't end a friendship. This turns a small hurt into a big one.")]),
    ("lunch", "moss", "It's Moss's first day at a new school. He is eating lunch at the end of a long table, by himself.",
     "lonely", ["lonely", "angry", "surprised"], "What could you do?",
     [r("Sit down next to Moss and say hi.", True, "Company fixes lonely better than advice. Sitting down says 'you belong here' without a speech."),
      r("Wait and see if someone else talks to him.", False, "If everyone waits, nobody goes. Somebody has to go first."),
      r("Point him out to your friends.", False, "Being pointed at makes lonely worse and adds embarrassed on top.")]),
    ("tray", "nana", "Nana tripped while carrying her lunch tray. Peas everywhere. The whole table laughed.",
     "embarrassed", ["embarrassed", "happy", "jealous"], "What could you say to Nana?",
     [r("Are you okay? That happens to everyone. Want help picking it up?", True, "It checks on her, makes the mistake ordinary, and offers help."),
      r("Ha! That was hilarious.", False, "Laughing with the crowd tells Nana she is on her own."),
      r("Why weren't you watching where you were going?", False, "There is no good answer to that question. It adds blame to embarrassed.")]),
    ("pool", "tuck", "Tuck practiced all summer. Today he swam the whole length of the pool for the first time.",
     "proud", ["proud", "worried", "disgusted"], "What could you say to Tuck?",
     [r("You did it! All that practice paid off.", True, "It celebrates the work, not just the result."),
      r("Lots of kids can swim that far.", False, "Comparing shrinks someone's win. His goal was his own."),
      r("Okay. Can we go now?", False, "Brushing past a big moment tells him it didn't matter to you. Turning toward it takes ten seconds.")]),
    ("test", "ollie", "Ollie has a spelling test tomorrow. He has asked three times tonight if he studied enough.",
     "worried", ["worried", "happy", "contempt"], "What could you say to Ollie?",
     [r("Test nerves are normal. Want me to quiz you on five words?", True, "It names the feeling and turns the worry into a small plan."),
      r("Just stop thinking about it.", False, "Worries don't switch off on command. A small plan helps more."),
      r("You'll be fine. Anyway, want to play?", False, "Kind, but it skips the worry, so he is still stuck with it.")]),
    ("too-much", "nana", "Nana has three homework pages, a messy room, and a friend coming over in ten minutes.",
     "overwhelmed", ["overwhelmed", "calm", "proud"], "What could you say to Nana?",
     [r("That's a lot at once. Pick one thing to do first, and I'll help.", True, "It names the feeling and shrinks the pile to one step."),
      r("Hurry up! You're going to be late.", False, "Rushing adds pressure to someone who already has too much."),
      r("You always leave everything for the last minute.", False, "'Always' turns one bad afternoon into a label. It hurts and doesn't help.")]),
    ("lego", "tuck", "Tuck's little brother knocked over his Lego ship. On purpose.",
     "angry", ["angry", "shy", "calm"], "What could you say to Tuck?",
     [r("No wonder you're mad. You built that. Take a breath, then tell him how you feel.", True, "It says the anger makes sense, then points it somewhere useful."),
      r("Go break his stuff, too.", False, "Getting even feels fair for a second. Then there are two broken things and two angry people."),
      r("Calm down, it's just Lego.", False, "'Just' again. And 'calm down' rarely calms anyone down.")]),
    ("drawing", "ollie", "Moss shows Ollie a drawing. Ollie rolls his eyes and says, \"That's so babyish.\"",
     "contempt", ["contempt", "shy", "worried"], "What could Ollie say instead?",
     [r("I like your waves. Want to see how I draw eyes?", True, "It starts with something true and kind, then offers help. Respect is the antidote to contempt."),
      r("It's babyish, but whatever.", False, "Still contempt, just quieter."),
      r("Say nothing, and roll his eyes again.", False, "An eye roll says it without words, and the other person hears it.")]),
    ("rules", "moss", "Moss reads the rules of a new card game: \"Draw two, unless the last card was a skip, then draw none, unless...\"",
     "confused", ["confused", "lonely", "angry"], "What could you say to Moss?",
     [r("Want to read it together and try one turn slowly?", True, "It treats confused as normal and works it out side by side."),
      r("It's easy. Just play.", False, "If it were easy for him, he wouldn't be confused. 'It's easy' makes people feel slow."),
      r("Never mind. You won't get it.", False, "Giving up on someone out loud hurts more than any rule book.")]),
    ("thunder", "nana", "A thunderstorm wakes Nana up. The thunder is so loud the window shakes.",
     "afraid", ["afraid", "proud", "happy"], "What could you say to Nana?",
     [r("That was loud! We're safe inside, and I'll stay with you.", True, "It names the fear, gives a true fact that helps, and adds company."),
      r("Don't be a baby.", False, "Name-calling makes scared feel shameful. Fear is your body's alarm, not a weakness."),
      r("Thunder is the sound of air heated by lightning, expanding very fast.", False, "True, and interesting. Save the science for after the hug.")]),
    ("park", "ollie", "A new kid at the park asks to join the game. Ollie hides behind his dad.",
     "shy", ["shy", "contempt", "disgusted"], "What could you say to Ollie?",
     [r("Want to pass him the ball first? You don't have to talk yet.", True, "It gives Ollie a small, easy way in."),
      r("Why are you being so weird? Just talk to him.", False, "Calling it weird adds embarrassed on top of shy."),
      r("Fine, I'll play with him instead.", False, "Leaving Ollie out makes joining harder next time.")]),
    ("pickles", "moss", "Moss bites into his sandwich. It is full of soggy pickles, and Moss can't stand pickles.",
     "disgusted", ["disgusted", "proud", "jealous"], "What could you say to Moss?",
     [r("Not a pickle fan? Want to trade half of mine?", True, "It takes his taste seriously and solves the problem."),
      r("Eww, you're so picky.", False, "A label sticks longer than a pickle."),
      r("Just eat it. Some kids would love that sandwich.", False, "Maybe so, but it doesn't change how pickles taste to Moss.")]),
    ("scooter", "ollie", "Ollie fell off his scooter. His knee is scraped and bleeding a little.",
     "pain", ["pain", "happy", "jealous"], "What could you say to Ollie?",
     [r("Ouch, that looks sore. Let's get a grown-up and a bandage.", True, "It believes him and gets the right help."),
      r("Get up, you're fine.", False, "You can't feel how much it hurts. He can."),
      r("That's what you get for going so fast.", False, "Blame can wait. Right now his knee needs a bandage.")]),
]

EVERETT = ["happy", "sad", "angry", "afraid", "surprised", "calm"]
SAY = {"happy": "happy", "sad": "sad", "angry": "angry", "afraid": "scared", "surprised": "surprised", "calm": "calm"}
CHECKIN = {
    "happy": "You feel happy. Yay!",
    "calm": "You feel calm. Nice and easy.",
    "surprised": "You feel surprised. Wow!",
    "sad": "You feel sad. That's okay. Want to breathe with me?",
    "angry": "You feel angry. That's okay. Want to breathe with me?",
    "afraid": "You feel scared. That's okay. A grown-up can give you a hug. Want to breathe with me?",
}

lines = {
    "home_everett": "Hi! I'm Echo. Tap Nana to play with feelings.",
    "home_felix": "Welcome to the Lagoon. Nana's Feelings station is open.",
    "feel_menu_everett": "I'm Nana. Find the face, or tell me how you feel.",
    "find_done": "You found them all! Here is a tile.",
    "checkin_ask": "How do you feel? Tap a face.",
    "breathe_start": "Let's breathe together. Watch the circle.",
    "breathe_in": "Breathe in.",
    "breathe_out": "Breathe out.",
    "breathe_done": "All done. Good breathing.",
}
for f in EVERETT:
    lines[f"find_{f}"] = f"Find {SAY[f]}."
    lines[f"yes_{f}"] = f"Yes! That's {SAY[f]}."
    lines[f"no_{f}"] = f"That one is {SAY[f]}. Try again."
    lines[f"checkin_{f}"] = CHECKIN[f]

content = {
    "version": 1,
    "cast": CAST,
    "faces": FACES,
    "feelings": [dict(id=i, word=w, who=who, energy=e, pleasant=p, img=FACES[i][0], means=m, body=b, helps=h)
                 for i, w, who, e, p, m, b, h in FEELINGS],
    "everett": EVERETT,
    "scenes": [dict(id=i, who=who, text=t, feeling=f, options=o, ask=a, responses=rs)
               for i, who, t, f, o, a, rs in SCENES],
    "lines": lines,
}

# ---- checks ----
ids = {f["id"] for f in content["feelings"]}
assert ids == set(FACES), "every feeling needs faces and an entry"
imgdir = OUT / "img"
for f, imgs in FACES.items():
    for im in imgs:
        assert (imgdir / f"{im}.webp").exists(), im
for s in content["scenes"]:
    assert s["feeling"] in s["options"] and len(set(s["options"])) == 3, s["id"]
    assert all(o in ids for o in s["options"]), s["id"]
    assert sum(x["best"] for x in s["responses"]) == 1, s["id"]
    assert s["who"] in CAST
for e in EVERETT:
    assert e in ids
json.dump(content, open(OUT / "content.json", "w"), ensure_ascii=False, indent=1)
print("ok:", len(content["feelings"]), "feelings,", len(content["scenes"]), "scenes,", len(lines), "Everett lines")
