# Orbit Lab: Number Telescope (design brief)

From Chat, 2026-12-15. Approved by Bryan, including the other views. Approach: build inside Orbit Lab, in phases. Orbit Lab is v13, baton free.

## Why

Felix (third grade) loves number investigations with his dad on paper and the whiteboard, primes most of all. Once he counted up from 1 on the board and ran each number through a checklist ("Is it 2? Is it even? Does it end in 0 or 5? Divisible by 3?"), effectively a hand-made prime sieve. Two things thrill him:

- **Investigating**: running the tests himself and watching numbers fall out.
- **Exceptions to the rule**: "Even numbers can't be prime... UNLESS it's two!"

This zone should feel like those whiteboard sessions and be replayable for a long time. He will mostly play alone; he tells his dad when he wants to share.

## Goals

- A new Math Mission zone, the 9th: **Number Telescope** (working name; host and look as for other zones).
- Investigating sets of numbers by rule, with primes first and deepest.
- Numbers up to 999,999,999.
- High replay: new ranges every round, an Anomaly Log to collect, ranks to earn.

## Non-goals

- No two-player mode in this build. A "Show Dad" card covers sharing.
- No timed drill. Asteroid Sort (speed zapping) is left out for now.

## Anti-goals (fail even if it works)

- The app gives answers he could have found. Discovery stays his.
- Big numbers that are just bigger, without a reason to use a shortcut (digit sum, last digit).
- Motion that doesn't show something he controls (Orbit Lab's animation rule).

## Core screen: the lit board

The rule-and-light-up board from Bryan's Math Lab screenshot is the centre of every mode:

- A grid of numbers. Pressing a gate/rule fades the numbers it knocks out; survivors stay lit. Gates stack (Even, then Ends in 0/5, then ÷3) so the field thins step by step until only the set glows. This is the whiteboard sieve, animated.
- A live readout: rule(s), set listing (or count when long), member count.
- **The board fills its box.** The current Math Lab screen leaves most of the box empty; don't repeat that.
- **Anomalies**: a number that a gate "should" knock out but that survives (2 under Even), or another listed exception, pulses in its own colour with a tappable "Anomaly" tag. Tapping logs it.
- **Telescope**: the window can be aimed anywhere. Cadet 1-20, Pilot a 10x10 board (1-100 and later other hundreds), Commander any 100-number window up to 999,999,999, with zoom steps (x10, x1,000, x1,000,000). Prime tests by trial division are instant at this size.

## Other views (variety around the main board)

The lit board stays the main piece. These views add variety, and each one shows something the grid can't. Each has its own anomaly.

| View | What it shows | Where it lives | Anomaly |
|---|---|---|---|
| Rectangle Builder | Drag dots into rectangles: 12 makes 1x12, 2x6, 3x4; a prime makes only one line; a square makes a square | Cadet lessons (what "prime" and "square" mean) | 1 is a single dot |
| Column switch | The board can change from 10 wide to 6 wide; nearly every prime falls into two columns | Pilot, Primes | 2 and 3 are the only primes that break it |
| Prime Spiral (Ulam) | Numbers wind out from the centre like a galaxy; primes light up along diagonal arms | Reward for clearing Primes; free to explore after | Unexplained arms, an open mystery |
| Star Clusters (factor trees) | Tap a number and it splits into prime "elements"; every number has one recipe | Commander | Primes don't split |
| Hop Line | Ships skip-count along a number line; landings are multiples; two ships meet at common multiples | Multiples family | Every ship lands on 0 at the start |
| Odometer | A rolling counter for huge numbers; check last digit or digit sum to test 2, 5, 3, 9 | Every big-number telescope view | Last digit decides 2 and 5 alone |

## Families and ranks

Every family uses the same three ranks. Primes open first; clearing a family opens the next.

| Rank | What he does |
|---|---|
| Cadet (lesson) | Guided, like the whiteboard: count up from 1 and the app asks the questions one at a time; each number is stamped in or knocked out. The family's first anomaly appears naturally. Board 1-20. |
| Pilot (buttons) | Ready-made gate buttons he toggles and orders; aim the telescope at other ranges. When a fake gets through (49, 91 for primes) the app shows which gate is missing. 10x10 board. |
| Commander (expert) | No buttons. He builds his own detector from parts ("divisible by __", "ends in __", "is exactly __", "digit sum is __", ...), orders them, fires it at a range. Scored on catching every member and letting no fakes through. Ranges grow to 999,999,999, so his detector has to grow (he should rediscover that testing primes up to the square root is enough). |

Family order (Bryan may reorder): Primes, Squares (and cubes), Multiples (with digit-sum tricks), Mirror numbers (palindromes), Fibonacci. More later: triangle numbers, powers of 2, repdigits, twin primes, digit rules.

Starter anomalies (verify each before shipping):

- 2 is the only even prime. 5 is the only prime ending in 5. 3 is the only prime multiple of 3. 1 is neither prime nor composite.
- 1 is both a square and a cube; 64 is the next number that is both.
- 11 is the only mirror prime with an even number of digits.
- 1 appears twice in the Fibonacci sequence; 144 is the only Fibonacci square above 1.

## Anomaly Log

A collection screen of exceptions he has claimed, grouped by family, with empty slots that hint something is still out there. The main replay hook.

## Games (unlock as families clear)

1. **Rule Finder**: pick the rule whose set has exactly N members in the window (the current Math Lab game, randomised windows and targets).
2. **Mystery Rule**: numbers light up; he guesses the hidden rule.
3. **Orbit Docking**: two overlapping orbit rings (a Venn diagram); dock numbers in the right zone. Opens after two families (e.g. prime AND mirror).
4. **Odd One Out**: find the impostor in a lit set.

Plus a **Show Dad** card: save a discovery or a board to show later.

## Paper mission

After each family, a whiteboard mission in Orbit Lab's paper-mission format (e.g. sieve 1-50 by hand, then check on the board).

## Phases

1. Lit board, telescope, Odometer, Primes (all three ranks, with Rectangle Builder, Column switch, Star Clusters), Prime Spiral reward, Anomaly Log, Show Dad.
2. Squares, Multiples (with Hop Line), Mirror numbers, Fibonacci.
3. Games: Rule Finder, Mystery Rule, Orbit Docking, Odd One Out. Paper missions throughout.

Check iPad speed after each phase before starting the next (index.html is about 357 KB now).

## Left to the builder

- Whether the zone draws on the concept library (`Concepts.view`) like Fuel Gauge, and which concept codes.
- Host character, colours, orb art, save-state shape (inside `S`), grown-ups reset line.
- Exact gate parts for Commander mode, scoring, unlock thresholds.
- Name, if "Number Telescope" clashes with the existing Observatory zone.
