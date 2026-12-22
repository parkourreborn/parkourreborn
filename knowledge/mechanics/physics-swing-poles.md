---
title: Swing Pole Physics
category: mechanics
summary: How swing poles work: how to grab one, reach, what it stores and refills, the launch speed and angle, and what it leads into.
aliases:
  - swing pole
  - swing poles
  - swingpole
  - pole swing
  - how to use swing poles
  - swing pole launch
  - swing off a pole
tags:
  - mechanics
  - physics
---

<!-- Generated from docs/parkour-reborn-physics.md by npm run kb:physics. Edit that file, not this one. -->
## Swing poles

Swing poles are horizontal poles you can swing from. They are part of the base movement kit: no gear and no ability needed.

**How to use one:** in the air, hold a movement direction and press Ascend near the pole. You swing around it and are launched automatically. Look where you want to go while you swing.

**Grabbing it:**

- You must be in the air by state (not in coyote time) and **hold a movement direction**; without one you will not grab. You cannot grab while falling at 125 or faster, coiling, sliding, wallrunning, climbing, dropkicking, during an active air dash, or while using a grapple.
- **Reach:** 8 studs for a fresh press (the first 0.25 s), measured from about chest height. With the Auto Parkour setting, simply holding Ascend also works, with a reach of 6. Speed adds up to 1.25 studs (reached at about 44 speed); being slower than 8 takes up to 1.25 away.
- The pole must be roughly in front of you (within 120° of your aim and at most 3 studs behind), cross the line you are aiming along, and have a clear path to it. Poles well below you only count when you aim almost straight at them.
- If a vault, ledge, wall or pipe is also in reach, that move is used first.
- After letting go you can grab again 0.2 s later.

**What it does:**

- **Grabbing refills all of your charges.**
- Your **full 3D speed is stored, falling speed included.** A faster entry also swings faster.
- **The launch is automatic.** You let go when the swing reaches the launch angle: your look pitch, but always between **8° and 45°** up. Below about 37 speed, looking level still gives a steeper launch than 8°.
- **Launch speed = max(speed, √((speed + 5)² + 6²) + 3)**, in the direction you aim. That is about 8 to 11 faster than you came in, and it never slows you down.
- You leave in **Falling while rising**, so you can catch coyote time on a ledge right after. Aim up to turn speed into height, aim level to keep it forward.
- **Aim:** in first person or shift lock the launch follows the camera. In third person the direction follows WASD and the camera sets the height, unless you change the swing pole aim setting.

| Speed at the grab | Launch speed | Angle when looking level |
|---|---|---|
| 14 | 22.9 | 17.5° |
| 20 | 28.7 | 13.5° |
| 32 | 40.5 | 9.2° |
| 44 | 52.4 | 8° |
| 60 | 68.3 | 8° |
| 100 | 108.2 | 8° |

At 60 speed, looking 45° up launches you at about 48 flat and 48 up; looking level gives about 68 flat and 10 up.

**Why it is strong:** falling onto a pole wastes nothing, because the fall speed comes back as launch speed. Pole to pole, you gain about 8 to 11 each time.
