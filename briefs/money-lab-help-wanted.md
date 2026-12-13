# Money Lab: Help Wanted (v2, built 2026-12-13)

The brief Bryan gave Code, and what was built. Keep the future list here as the plan.

## Goal (Felix's words)
- I can earn money more than one way: a business, a job for someone, and investing.
- I can price a job, do the math, and tell if I made money.
- I can help someone for free and know why that matters too.

## Built in v2
- **Gigs**: board of 3 per real day (snow Dec to Feb, leaves Sep to Dec). Each gig: Estimate (typed), Quote (type the going-rate price, then choose a price: too low is explained, too high is refused kindly, "a little more" works from 3 stars), Get paid (typed: profit after supplies, tip, or change). Pays nothing until every typed answer is right. Reputation: +1 point for a careful gig, a star per 5 points; better stars bring better gigs, slightly higher rates and more tips. Biggest possible gig about 5 w.
- **Volunteer Day**: once a week (Monday to Sunday). Park cleanup (sort litter), food pantry (pack cans, ÷ 6), reading to Everett (pick a book, read it), card for a neighbor (write it), toy donation (choose what is good to give). No pay. Stamp, a visible change on Main Street, a thank-you from a neighbor, +1 reputation point, said plainly. Optional real mission with a photo that stays on the iPad.
- **LVS stock**: price moves once per interest period with a headline; bounded 1 w to 50 w; gentle drift; dividend every 13 weeks. Buy and sell whole shares. Chart with "what I paid, each" line; tap a week to read its headline. Links to Own a Slice and Saver and Investor.
- **Business Problems**: Starter, Pro, Boss, 17 kinds each, typed answers mostly, a few choices. Uses Felix's own stand, gig and LVS numbers when he has them. Missed problems come back 3 problems later; families he misses come up more often. First 10 right each day pay 10 cw each.
- **Grown-ups**: income by source (stand, gigs, stock, interest, problems), reputation, stamps, most-missed problem kinds, and settings: gigs a day, problem cap and pay, LVS drift, swing, dividend and weeks between dividends, reputation per Volunteer Day.
- **Content** (gigs, volunteer jobs, headlines, the future list) is in the `hw-data` block in `money-lab/index.html`.
- **Checks**: `node money-lab/tests/check.js` (numbers; also run by `tools/check_numbers.js`) and `node money-lab/tests/device.js [old index.html]` (iPad and phone sizes, old save, caps, full play-through).

## Future upgrades (not built; room left in the save under `hw.later` and a "Coming later" card on the Help Wanted screen)
- Real chores bridge: Felix logs a real chore, a grown-up approves with a PIN, it pays workles.
- Borrowing: bank loan for a stand upgrade, paid back with interest.
- Yard sale: price his old things; used items sell for less.
- Rent vs sell: rent his bike or tools to neighbors.
- Hire a helper for gigs: Felix becomes the boss and pays wages.
- Savings lock box: higher rate if money stays put 4 weeks.
- Seasonal events: holiday market stall, summer smoothie fair with a prize.

## Not done in v2
- Read-aloud uses the iPad's best built-in voice, because gigs and problems are generated fresh each time and can't be pre-recorded. Fixed lines (volunteer stories, thank-yous) could get recorded Kokoro clips later.
