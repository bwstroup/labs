# Plan: Relationships Lab's Everett half moves into Wellness Lab

Date: 2026-12-20. From: Claude Code. Decisions by Bryan on 2026-12-20. Status: waiting for Bryan's go.

## In one line

Everett's half of Relationships Lab moves into Wellness Lab as a new Friends room with Ollie. Felix's half stays where it is, and Relationships Lab becomes Felix's app.

## Bryan's decisions

1. Felix's half (Field Guide, Feeling Detective, What's a bid?, Bid Spotter) stays in Relationships Lab (WGT-108). The app keeps its name, folder and code.
2. Everett's feelings games in Relationships Lab (Find the face, How do you feel?, Breathe with Nana) repeat Wellness Lab's How I feel room. Wellness Lab's versions stay, because they use Everett's own faces drawn by Danielle. The Relationships Lab versions are retired.
3. Ollie's two Everett games (Look! and Help Ollie) move to Wellness Lab as an eighth room, Friends, hosted by Ollie in his own voice (Kokoro Fable).

## Wellness Lab v7: the Friends room

- New room in the hallway: **Friends**, door picture Ollie (otter-happy). Ollie says: "I'm Ollie! Look with me, or help me."
- **Look!**: Ollie finds a starfish, shell, fish, crab or heart pebble. Tap Look to see it. "Walk away" gets "Hey, over here! Will you look?" Five looks finish the game.
- **Help Ollie**: Ollie is sad, happy, hurt, worried or shy. Everett picks a hug, high five, bandage or held paws. A mismatch gets a hint. Five helps finish the game.
- Rewards follow Wellness Lab's rule, not Relationships Lab's tiles: one star the first time each day he finishes each game.
- Pacing as in Relationships Lab v4: choices wait until the voice ends, the next round waits 1.5 seconds.
- Content (pictures, words, which help fits which feeling) goes in `content.js` with the other rooms. Spoken lines go in `voice_script.json`, with Ollie's lines marked for Fable and the rest staying in Heart.
- Pictures: the five Ollie faces are copied from `relationships-lab/img/`. The sea objects and help pictures are the same simple drawings in code. Credits on the Grown-ups screen: Ollie made with Apple Image Playground; drawings in code.
- Nothing else in Wellness Lab changes.

## Relationships Lab v5: Felix's app

- Felix's level only. The Grown-ups level switch and the Everett screens come out. Felix's screens don't change.
- Before the change, the whole v4 app is copied to `archive/relationships-lab-v4/`. Nothing is deleted.
- The Everett voice clips move to the archive with it. Felix's level has no voice today.
- An old link with `?kid=everett` shows one line: "Everett's games with Ollie are now in Wellness Lab", with a button to the Friends room.
- `view.json`: learners Felix only. Status stays Active (only part of it moved).
- README and register updated.

## Later

- Station 3, Saying and Hearing (Echo), is built in Relationships Lab for Felix. If it gets an Everett game, that game goes in the Friends room.

## Checks

- Wellness Lab at iPad size: Friends room, both games to the end, a wrong pick first, stars counted once a day, the other seven rooms unchanged, no errors.
- Relationships Lab: Felix's screens unchanged, the `?kid=everett` link shows the forward line, no errors.
- Every Friends line has a clip.

## Not in this plan

- Pod animal faces in Wellness Lab's Find the face (Bryan chose to keep Wellness Lab's own).
