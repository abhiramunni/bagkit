# BagKit — Will Your Bag Fly, Or Will It Cost You?

A single-file web app that checks your cabin and check-in bags before the airport counter does: weight, size, liquids, power banks, and the excess fee you would pay.

**Live:** https://abhiramunni.github.io/bagkit/

## What it does

- **Allowance presets** — India domestic (7 + 15 kg), international economy (7 + 23 kg), cabin-only (7 + 0 kg), or custom numbers straight from your ticket, with an editable excess-fee rate.
- **The scale** — pack 18 common items into cabin or check-in with quantity steppers. Empty-bag weight counts, the readout is live, and the verdict says exactly how much to remove or move. One tap moves the heaviest item to the other bag.
- **Size checker** — cabin dimensions against a common 55 × 40 × 20 cm frame; check-in against the usual 158 cm total (length + width + depth), wheels and handles included.
- **Cabin liquids** — add each bottle; anything over 100 ml is flagged, and the total is checked against the roughly 1 litre pouch.
- **Power bank** — mAh × volts ÷ 1000 = watt-hours. Up to 100 Wh is normally fine in cabin, 100–160 Wh needs airline approval, above 160 Wh cannot fly.
- **Can I pack it?** — 24 searchable items (scissors, perfume, coconut, lighter, medicines…) with plain-words cabin / check-in / check-first answers.
- **No-drama checklist** — 10 things to tick at home, with progress.
- **Save and share** — save named packs, copy a plain-text summary, remove the sample packing, or erase everything (two taps).

## Hand-checked examples

- Sample cabin bag: 2.8 kg empty + laptop 1.8 + chargers 0.25 + power bank 0.35 + book 0.45 + headphones 0.3 + documents 0.2 + jacket 0.8 = **6.95 kg**, under a 7 kg limit.
- Sample check-in bag: 3.6 kg empty + 5 T-shirts 0.9 + 2 jeans 1.3 + 2 kurtas 0.6 + sweater 0.55 + shoes 0.9 + toiletries 0.6 + gifts 1.0 = **9.45 kg**, under 15 kg.
- Adding a second laptop makes the cabin bag 8.75 kg — 1.75 kg over, so about **₹1,200** at ₹600/kg (charged per started kilo).
- Liquids 100 + 80 + 50 + 200 ml: the 200 ml bottle is flagged; removing it leaves **230 ml**, within the rules.
- A 20,000 mAh power bank at 3.7 V is **74 Wh** (cabin OK); 30,000 mAh is **111 Wh** (airline approval); 50,000 mAh is **185 Wh** (do not fly).
- Cabin size 54 × 37 × 21 cm totals 112 cm but the depth is **1 cm over** a 20 cm frame.

## Design

Warm editorial palette (ivory paper, espresso ink, bronze/amber/terracotta), Fraunces + Inter, cinematic suitcase intro with tap-to-skip (quick on return visits), a boarding-pass hero with perforated stub, an animated baggage-belt scale, Ken Burns photography, and a 3-step onboarding coach. Layout archetype: airport check-in counter.

## Tech

One self-contained `index.html` (plus two photos), no backend, no signup. State persists in `localStorage` (`bagkit-v1`) only — nothing leaves the device. QA: 79/79 headless jsdom assertions (`qa-test.js`), `node --check` clean, zero uncaught JS errors.

## Honest limits

BagKit is a packing helper, not an airline rulebook. Allowances, cabin sizes, battery limits and fees vary by airline, fare and route — your ticket and the airline website are the final word. Item weights are averages; a home scale is the real judge.

## License

MIT
