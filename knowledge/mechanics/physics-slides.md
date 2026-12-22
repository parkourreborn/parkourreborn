---
title: Powerslide and Slide Physics
category: mechanics
summary: The powerslide bank, slide jumps, powerslide decay and cooldown, the normal slide on slopes and slide landings.
aliases:
  - powerslide
  - bank
  - powerslide bank
  - slide jump
  - slide physics
  - infinite slide
  - coil slide
  - slide landing
tags:
  - mechanics
  - physics
---

<!-- Generated from docs/parkour-reborn-physics.md by npm run kb:physics. Edit that file, not this one. -->
## Slides: Powerslide (the Bank), Slide and Slide Landing

### Powerslide

**Starting a powerslide:**

- Press Descend while on the ground by state (so coyote time counts), moving faster than 8 (3D speed), with the Powerslide ability. You must also be on the ground or inside ledge grace.
- **The cooldown is 1 s after your previous powerslide ended**, but **being in the air beyond ledge grace resets the cooldown to zero.**

**What it stores (the bank):**

```
bank = sqrt(horizontal speed² + max(0, up speed)²)
```

- Upward speed counts; **downward speed does not.** Powerslide while still rising.
- The bank does not change for the entire slide.

**Visible slide speed:**

- It starts at **1.5 × bank**. If your previous powerslide started less than about 0.53 s earlier, the multiplier is lower: 1.07 at 0.1 s, 1.17 at 0.2 s, 1.27 at 0.3 s, 1.37 at 0.4 s and 1.5 from 0.53 s onward. A powerslide that starts again from the same Descend press (you never let go of the key) gets no multiplier.
- There is no friction for the first 0.2 s. After that, the speed is divided by (1 + 2 × dt) every 1/60 s, losing about 86% per second.
- WASD is ignored while powersliding: you cannot steer, and you face the slide direction.

| Bank | Starts at | After 0.5 s | After 1 s | After 2 s | Duration (held, until below 8) | Distance |
|---|---|---|---|---|---|---|
| 16 | 24 | 13.3 | 5.0 | — | 0.78 s | 13 |
| 26 | 39 | 21.6 | 8.1 | — | 1.03 s | 24 |
| 32 | 48 | 26.6 | 9.9 | — | 1.13 s | 30 |
| 50 | 75 | 41.6 | 15.5 | 2.2 | 1.37 s | 50 |
| 80 | 120 | 66.5 | 24.9 | 3.5 | 1.60 s | 82 |
| 120 | 180 | 99.8 | 37.3 | 5.2 | 1.80 s | 125 |

**A powerslide ends when:** you leave the ground and ledge grace; the visible speed drops below 8; your actual speed drops below 8; you release Descend after 0.5 s (so a tap still slides for 0.5 s); any parkour move starts; or you land without holding Descend.

**Slide jump.** Jumping while the powerslide is active launches you horizontally at max(normal jump horizontal, **bank**), in your input direction within ±60° of the slide direction (hold a direction), with the normal additive vertical jump. Jumping ends the powerslide.

**Why the bank can feel like it fades.** The slide you see slows down considerably, but the number the jump uses (the bank) does not change. A slide jump after 1 s gives exactly the same launch as one after 0.1 s, as long as the slide has not ended.

**Powerslide into slide-under or slide.** Every 1/60 s the game checks 0.25 s of travel ahead of you. If there is a low gap (blocked at body height, with room for the slide collider underneath), or the ground is steeper than 30°, the powerslide turns into a normal slide. The slide starts at **the speed you are really moving at that moment** (the slide speed you see), not at the bank and without a bonus. Go in early, while the powerslide is still fast.

**Powerslide into dropdown.** Powersliding toward an edge triggers dropdown, provided your speed is under 48 or your bank is 34 or less.

### Slide (coil slide, infinite slide)

The normal slide is a separate system from the powerslide.

**How a slide starts:** a powerslide meeting a low gap or a slope steeper than 30° (as above), or **landing while coiled with Descend held** (a coil slide). You need to be moving faster than 12, or at least 8 to slide under something.

**Physics (fixed 60 Hz):**

- The slide speed starts at your speed when the slide began, measured along the ground.
- Downhill acceleration: 75 × sin(slope angle) × (how directly you point downhill). It only pushes you up to a speed of **80**.
- Friction: 5 + 0.35 × slide speed, per second.
- **Going downhill, friction can hold your speed but never lowers it.** Whatever speed you bring onto a slope, you keep until the slope ends.
- **Slow extra gain:** sliding downhill also adds up to 8 per second × how directly you point downhill × sin(slope angle), up to **12 in total per slide**. It counts on top of the limit of 80, so a long steep slide ends at about 91.
- **Steering:** on slopes of 6° or more, WASD turns the slide at up to 45° per second. You cannot steer uphill. Without input your direction slowly turns toward downhill, faster on steeper slopes.
- On slopes of 6° or more it presses you onto the ground so that small bumps do not launch you.
- There is no bank: a jump from a slide is a normal jump using your current flat speed.

Speed on a straight downhill slide:

| Slope | Start at 20: after 1 s / 3 s / long | Start at 50: after 1 s / 3 s / long | Start at 100 |
|---|---|---|---|
| 5° | 20 / 20 / 20 | 50 / 50 / 50 | stays 100 |
| 10° | 22.0 / 24.5 / 26.6 | 50 / 50 / 50 | stays 100 |
| 15° | 28.0 / 37.6 / 43.5 | 50 / 50 / 50 | stays 100 |
| 20° | 33.9 / 50.5 / 59.0 | 55.0 / 61.0 / 63.2 | stays 100 |
| 30° | 45.0 / 74.9 / 91.4 | 66.1 / 85.3 / 91.4 | stays 100 |
| 44° | 58.6 / 91.4 / 91.4 | 79.7 / 91.4 / 91.4 | stays 100 |

**Infinite slide.** Because a downhill slide never slows down, it continues for as long as the slope does while you hold Descend, even on gentle slopes.

**On flat ground** (or uphill, where the slope slows you as well):

| Starting speed | Drops below 8 after | Distance |
|---|---|---|
| 20 | 1.23 s | 17 |
| 32 | 2.08 s | 38 |
| 50 | 3.03 s | 76 |
| 80 | 4.12 s | 146 |

**A slide ends when:** speed is 3 or less on a slope under 44°; you are off the ground for 0.12 s; you jump; you release Descend; or your actual speed drops below 8.

**Chain:** the chain timer does not run down while you slide on ground of 44° or steeper.

### Slide landing

If you land (an impact of 34.6 or more into the ground counts as a landing) while **holding Descend, moving, and arriving at a shallow angle** (your speed into the ground is less than about 0.49 of your total speed, which on flat ground means roughly 29° or flatter, or landing along a slope), you go straight into a **powerslide** instead of a roll. That powerslide banks your speed at that moment. Your downward speed has already been zeroed by the landing, so the bank is essentially your flat speed.
