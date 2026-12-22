---
title: Vault, Ledge Grab and Climbing Physics
category: mechanics
summary: Vaults and vault jumps, mantles, ledge grabs, the Springhook launch, pipes and ladders, coil and Coil Trimp.
aliases:
  - vault physics
  - mantle
  - ledge grab
  - springboard
  - springhook launch
  - pipe climbing
  - climb leap
  - climb jump
  - coil
  - coil trimp
tags:
  - mechanics
  - physics
---

<!-- Generated from docs/parkour-reborn-physics.md by npm run kb:physics. Edit that file, not this one. -->
## Ledges, Vaults, Climbing and Coil

### Vault

- Press Ascend while running at a low obstacle: the waist-height ray (about 6 studs, longer above 64 speed) hits, the head-height ray is clear, and there is room behind it. Requires speed of at least 16 (otherwise, or if the obstacle is too close, it becomes a mantle).
- **Vault speed = max(12, |(flat velocity, max(0, up))|, run speed, 24)**, overridden by a fixed vault speed on some objects. **Vaulting converts upward speed into forward speed.**
- During the vault you move forward at the vault speed with +7 up for 0.175 to 0.5 s, in the Jumping state. Your charges are refilled and you get a speed boost.
- **Holding Ascend at the end of a vault performs a vault jump:**
  - with no input: **springboard**, direction × max(10, speed ÷ 3.2) + **45 up** (13.5 studs high);
  - with input: **leap**, direction × max(run speed × 1.379, vault speed) + **32 up** (6.8 studs high).

### Mantle and fast mantle

Used when a vault is not possible (no room behind the obstacle, or too slow and too close). Above run speed 20 it is a fast mantle. Holding Ascend with **no** movement input during a mantle performs a springboard at the end (45 up).

### Ledge grab and climb

- This happens when a wall climb reaches the top, or when you press Ascend near a ledge you can reach.
- **Reach:** a ledge top up to about 5 studs above your waist (the height of the forward ray). With a Springhook, this becomes 7 when you are rising slower than 24 or wallrunning, and 8 with Powered Springhook.
- **Maximum fall speed to grab:** 75 without a Springhook. With a Springhook the limit is multiplied by 1.5, 1.6 (Powered I) or 1.7 (Powered II), giving 112.5, 120 and 127.5 (+50%, +60% and +70%).
- During the climb your physics is paused and you are moved onto the ledge. The animation lasts about 0.633 ÷ (1.25 + 0.75 × sine-in(run speed progress)) seconds: 0.51 s at run speed 12 down to 0.32 s at 32.
- **A ledge climb refills all charges** and gives a speed boost.
- On exit you are in Running, moving along the ledge direction at your run speed if you are holding a direction.
- If there is no floor behind the ledge top, you get a barrier vault and drop down the other side.

### Springhook launch

With a Springhook equipped, holding Ascend during a ledge grab launches you instead of climbing:

- **Horizontal (with input):** input direction × max(10, P × transfer + 10), where P = max(run speed, flat speed before the grab, vertical speed before the grab in either direction) and transfer = 0.6 (base), 0.85 (Powered I) or 0.95 (Powered II); the +10 becomes +14 at level 2.
- **Vertical:** max(P × camera pitch ÷ 1.4, **40**) with the camera's upward component clamped to 0.6 (0.8 Powered I, 0.95 Powered II); at level 2, max(P × pitch ÷ 1.2, 52). Looking up only beats the minimum when P is high.
- **Without input:** you go mostly up. The vertical speed gets an extra √((vertical ÷ 2.6)² + (flat ÷ 1.8)²) from your speed before the grab, up to 25 (Powered I: ÷ 2.4 and ÷ 1.5, up to 37; Powered II: ÷ 2.35 and ÷ 1.45, up to 40), and you are pushed slightly forward at max(10, P ÷ 3.2).
- **Your fall speed before the grab is fed into the launch.** This is the "velocity transfer" the upgrades improve.
- On a mantle, holding Ascend with no direction gives a springboard (45 up).

Examples at the minimum 40 up, holding a direction:

| Speed before the grab (P) | Springhook, flat | Powered I, flat |
|---|---|---|
| 32 | 29.2 | 37.2 |
| 60 | 46.0 | 61.0 |
| 100 | 70.0 | 95.0 |

**Springhook coyote time.** The launch leaves you in Jumping, so you cannot be grounded while rising. Instead, when a higher ledge or surface passes under your feet during the launch, you get the 0.15 s of ledge grace again. That is enough to **jump again** or powerslide on it.

### Pipes and ladders

- **Grabbing:** you grab a pipe or ladder within 7.5 studs horizontally. If you grab it from the wrong side, you are moved to the correct side. Grabbing and leaving both refill all charges. Grabbing while falling faster than 75 keeps you sliding down while you slow.
- **Climb speed:** holding forward climbs at 16 up (rising to 18.4 after holding forward for a while). High momentum climbs faster, but it only matters near the top of the momentum bar:

| Run speed (at the maximum cap of 32) | 26 or less | 28 | 30 | 32 |
|---|---|---|---|---|
| Climb speed | about 16 | 17.3 | 19.4 | 24 |

- **Momentum drain:** climbing slowly uses up momentum (about 5% of the bar per second), and stopping on a pipe drains it much faster. Keep moving.
- **Sliding down** (holding Descend or backward) is about 36 down.
- **Climb Leap:** pressing Ascend while facing the pipe leaps you 12 studs up it, or up to 18 at full momentum, over about 1.5 s. You can leap again after 1.05 s. Each leap costs 5% of your momentum bar, so it is best used for the last bit at the top.
- **Climb Jump:** pressing Ascend while not facing the pipe (or at its top) jumps you off it with a wall jump in your camera direction at 28 horizontal and 26 up.
- **Quick jump-off:** jump off within 0.1 s of grabbing at a flat speed of 24 or more, and you keep your horizontal speed.
- **Automatic roll:** after sliding off the bottom of a pipe, a landing within 1 s is prepared for you.
- **Mag Rail on a pipe ("zoop"):** you shoot up at 16 × 3.5 = **56** and leave the pipe at 56 up. It works with every Mag Rail version.
- **Grappler on a pipe:** pressing Use Augment hops you off, hooks the top (within half your grapple range) and pulls you up the pipe at 1.3 × your normal pull. It costs no grapple charge. You catch the pipe again and shoot up it, slowing by 55 per second.
- At the top of a pipe you automatically climb onto the ledge if there is one.
- The state when you leave is picked from your velocity at that moment, which reads 0 while you are attached, so in practice you leave in Falling. The zoop exit is always Falling while rising at 56, so it can catch coyote time.

### Coil and Coil Trimp

**Coil:** press Descend in the air (up speed above −15, not during another parkour move). Your character's root is moved **up by 1.5 studs** over 0.1 s (15 studs per second) and your collider becomes the low shape. This raises your feet and gives you slightly more upward reach, which helps most with wall moves. When the coil ends **while you are still in the air**, the root is moved **back down by 1.5 studs** over 0.1 s. If you land while coiled, it does not move back down.

**Coil slide:** landing while coiled with Descend held and moving faster than 12 starts a slide (the Powerslide and Slide Physics page).

**Coil Trimp, step by step:**

1. Jump, then coil.
2. Press jump before you land so it is buffered (the Jump Physics page). The buffered jump fires as part of the landing, **on the same frame you land**.
3. That jump stops the coil animation and marks you as airborne. The coil then sees "coil ended and in the air" and **moves your root down 1.5 studs over 0.1 s**, while your jump is moving you up at about 13 to 19.
4. The pull-down keeps your feet inside the floor's grounding band. As soon as you release jump (at least 0.05 s in), your state becomes Falling, and the next ground check grounds you again **while you are still rising**. That is coyote time off flat ground.
5. Powerslide during that coyote time (it banks your speed, including the upward part).
6. When the coyote time ends while you are in the air, the powerslide stops, and because you are airborne beyond ledge grace the powerslide cooldown is cleared. The next time you touch ground you can powerslide again immediately, instead of waiting 1 s.

**Why the jump must be buffered:** a normal jump pressed one frame after landing is too late. By then the coil has already registered the landing, finished, and skipped the pull-down.


