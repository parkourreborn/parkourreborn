---
title: Gear Physics
category: mechanics
summary: Grappler pulls and swings, Mag Rail slaps, launches, bounces and pulls, and what the Glove, Springhook and Zipline Hook change.
aliases:
  - gear physics
  - grappler physics
  - grapple pull
  - mag rail physics
  - mag bounce
  - charged bounce
  - slide launch
  - bounce rail physics
  - launch rail physics
  - mag launch
  - mag pull
  - glove upgrades
tags:
  - mechanics
  - physics
---

<!-- Generated from docs/parkour-reborn-physics.md by npm run kb:physics. Edit that file, not this one. -->
## Gear

### Grappler

- **Range:** 90 (× 1.35 with Swing I, × 1.5 with Swing III). **Windup:** 0.2 s. **Hook travel speed:** 300 studs per second (× 2 with Yank II).
- **Tap (pull):** `velocity = augment(velocity, direction to the point × pull)`, with pull = **35**, **43.75** (Yank I) or **52.5** (Yank III). Slower than the pull strength, you are set to exactly that speed toward the point. Faster, you keep your speed and are redirected toward the point. From the ground with upward velocity the state becomes Jumping; in the air it becomes Falling.

| Speed before the pull | Speed after a 35 pull |
|---|---|
| 0 | 35 |
| 20 | 35 |
| 35 | 35 |
| 50 | 50 (redirected toward the point) |
| 80 | 80 (redirected) |

- **Swing (hold on a swing point, or on any surface with Swing II):** you become a rope pendulum with gravity 75 and air drag. Releasing keeps the pendulum velocity. Jumping while swinging releases you with a pull. While attached, you can jump off the ground once.
- **Cooldown:** after a pull, the grappler is ready again 0.3 s later.
- **On a pipe or ladder:** pulls you up it without using a charge (the Vault, Ledge Grab and Climbing Physics page).
- **Charges:** 1 (2 with Yank I or Swing III). Refilled on the ground (Yank III: even while the grapple is in use). With Swing I, swinging on a swing point refills it.
- **Zip pull (level 4, test-only):** reels you toward the point starting at max(your speeds) + 55, accelerating at 180 per second for at most 1.6 s. Releasing at the end gives augment(look direction × 72 + 46 up).

### Mag Rail

The Mag Rail has two upgrade paths, and **only one can be equipped**. The Launch Rail launches off wallruns and pulls toward drones. The Bounce Rail bounces off walls and drones and launches out of slides. **The Launch Rail can no longer bounce, and the Bounce Rail has no wallrun launch or drone pull.** All versions zoop up pipes (the Vault, Ledge Grab and Climbing Physics page).

**Base (no upgrade): mag slap**, only while wallrunning. You are launched along your facing direction, with the camera pitch clamped to between about −17° and +9°, at max(**75**, your flat speed). The wallrun's state is kept. 1 ammo.

**Launch Rail:**

| Level | Launch speed | Aim up | Aim down | Ammo | Extra |
|---|---|---|---|---|---|
| I | 75 | 25° | 17.5° | 1 | |
| II | 80 | 40° | 23° | 2 | Gives back one wallrun |
| III | 86.25 | 50° | 30° | 2 | Gives back one wallrun |

- **Wallrun launch:** you go exactly where you look, from straight along the wall (your running direction) to 90° out from it, at the launch speed or your flat speed if that is higher. You cannot launch backwards or into the wall.
- Every level clears the same-wall restriction for wallruns, so you can wallrun the same wall again if you have a wallrun left.
- **Mag pull (mag jump):** in the air, not wallrunning, aim at a drone within 100: your velocity becomes your aim direction × max(launch speed, flat speed). It uses no ammo, but works once until you are refilled.

**Bounce Rail:**

| Level | Ammo | Charged angle up or down | Slide launch cost |
|---|---|---|---|
| I | 1 | 40° | 1 ammo |
| II | 2 | 50° | 1 ammo |
| III | 3 | 60° | Free |

- **The bounce happens when you release Use Augment.** Tap for a normal bounce, or hold for at least 0.2 s for a charged bounce. If nothing is in reach when you let go, it still fires if you get close within 0.15 s.
- **Needs:** in the air, up speed above −100, 1 ammo, and either a wall within about 6 studs around you, or a drone within **32 studs** in clear sight.
- **Tapped bounce:** turns your speed toward your look direction (the Speed Stores and Converters page), then sets **up speed = max(40, your up speed before)**. It can still add some flat speed when part of your speed was vertical, but less the faster you go. Your state does not change, so it can lead straight into coyote time.
- **Charged bounce:** ignores your old direction and launches you exactly where you look, up to the charged angle. Flat part = (flat speed + bonus) × cos(angle), with a bonus of 30 ÷ (1 + (flat speed ÷ 75)²). Up part = (flat speed + 30) × sin(angle). **It replaces your up speed**, so looking level gives no height and looking up gives a lot. Aimed level or down, it sets Falling.
- **Bouncing off a drone refills all of your charges**, once until you land.
- **Slide launch:** release Use Augment during a powerslide or slide (coyote time counts). It uses your flat speed **from when the slide started**, so it does not fade as the slide slows. Tapped: slightly faster and high, up speed = 35 + half that speed, in the direction you are sliding. Charged: a bit faster and lower, up speed = 10 + half that speed, in your look direction. It sets Jumping.
- **Refills:** ground, coyote time, vaults, ledge climbs, pipes and swing poles. Wallruns, wall jumps and wall kicks no longer refill it.

Tapped bounce, looking level:

| Before | After | Total |
|---|---|---|
| 32 flat, 30 down | 41 flat, 40 up | 43.9 → 57.5 |
| 60 flat, 0 up | 60 flat, 40 up | 60 → 72.1 |
| 60 flat, 40 up | 67 flat, 40 up | 72.1 → 78.2 |
| 100 flat, 60 up | 106 flat, 60 up | 116.6 → 121.7 |

Charged bounce, by flat speed before it (flat / up after):

| Flat speed | Looking level | 20° up | 40° up | 60° up (level III) |
|---|---|---|---|---|
| 20 | 48 / 0 | 45 / 17 | 37 / 32 | 24 / 43 |
| 32 | 57 / 0 | 54 / 21 | 44 / 40 | 29 / 54 |
| 50 | 71 / 0 | 67 / 27 | 54 / 51 | 35 / 69 |
| 80 | 94 / 0 | 88 / 38 | 72 / 71 | 47 / 95 |

Slide launch (flat / up):

| Speed when the slide started | Tapped | Charged |
|---|---|---|
| 26 | 29 / 48 | 32 / 23 |
| 32 | 35 / 51 | 38 / 26 |
| 44 | 46 / 57 | 49 / 32 |
| 60 | 62 / 65 | 63 / 40 |

### Glove

| Version | Effects |
|---|---|
| Glove | Wallrun lasts 1.5 s; wall climb is not capped at run speed 26 |
| Climber Glove I | Wall boost height 18 to 24 studs instead of 11 to 17; extra 1.5 × push when your climb starts falling |
| Climber Glove II | +1 wall climb charge (2) |
| Drifter Glove I | Wallrun lasts 2.25 s; +1 wallrun charge (3); wallrun fall limit 480 instead of 30 |
| Drifter Glove II | Float: falling during a wallrun is converted into upward and horizontal speed |

### Springhook

See the Vault, Ledge Grab and Climbing Physics page. Powered Springhook increases the fall speed at which you can grab, the grab reach and the velocity transfer.

### Zipline Hook and Cable Glider

Ziplines can be grabbed within 10 studs. Speed builds toward a maximum of 90; mechanized ziplines run at 50, and friction is 5. The Cable Glider adds braking and riding upward (see the gear pages for level details).
