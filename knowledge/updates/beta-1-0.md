---
title: Beta 1.0 Patch Notes
category: updates
summary: Beta 1.0 was released on December 19, 2026 (build 245). It was the Christmas 2026 seasonal update. It is the newest update of PARKOUR Reborn.
aliases:
  - beta 1.0 patch notes
tags:
  - updates
  - patch notes
  - beta
  - christmas
wiki_aliases:
  - beta 1.0 patch notes
  - beta 1.0
  - 1.0 beta
  - update 1.0
  - 1.0 update
  - 1.0 patch notes
  - 1.0 changelog
  - christmas 2026 update
  - latest update
  - newest update
  - new update
  - current version
  - latest patch notes
  - what is new
---

<!-- wiki:start page="Update Logs" (synced from parkourreborn.wiki by npm run kb:wiki; text between these markers is replaced on every sync) -->

Beta 1.0 was released on December 19, 2026 (build 245). It was the Christmas 2026 seasonal update. It is the newest update of PARKOUR Reborn.

## Foundry + Puzzles
Stack’s challenge tower has been finally completed! With it comes a new, fun system that we’ve been calling puzzle objects! This makes the world a little more dynamic as the player has to interact with objects to open doors, deactivate systems, and so on, especially in Foundry.

So as to not ruin the surprise, we won't explain all of the new features; you should experience them yourself by playing Foundry!

## Fragment Rework + Expansion
Fragment has been completely done over, reworked, and expanded to be a much more enjoyable place to find yourself in! The district has been made more viable to run in and has many things to explore, go check it out!
* Introducing Polaris: Fragment's newest transceiver tower
* Explore 20+ new interiors, and so many other changes that it feels criminal that we’ve reduced it to just this sentence!
* New sub-district for Fragment, "Uptown", next to Apollo
* New sub-district for Fragment, "Diffract", next to Polaris

## Gear + Movement
* New Mag Rail gear path, called Bounce Rail!
* Reworked Launch Rail
* Released Swing Grappler III, Yank Grappler III, Launch Rail III, and all tiers of Bounce Rail
  * Acquisition of these gears is very much temporary. We wanted to get them out to the community for Beta, but in the future, questlines will be implemented for acquiring them!
  * Acquisition of these gears is not like most other gears; you must find the appropriate NPC who sells them and you fit the requirements (mostly rank and currency). Not much feedback is provided if you don't since this is all temporary!
* New swing poles added to the map, swing and launch yourself from them! This is an addition to the base movent kit!
  * You can also swing from some props, such as Dirwik's street lamps
  * Some billboards have swing poles below them to indicate you can swing on them
  * The tutorial now includes a swing pole section
* Ladders and pipes have received several improvements
  * Climb speed is now affected by momentum
  * Momentum drains if you pause too long on a ladder/pipe
  * Jumping on ladders/pipes has been improved, but it drains momentum for every jump
    * It is intended to only be used at the top of a ladder/pipe
  * Ladder descend animation is now unique from pipe descend animations
  * If you enter a pipe from the wrong side, you are now automatically placed onto the correct side
  * Ladders/pipes now have a short period where you will automatically land after dismounting from them
    * It is intended to specifically improve dismounting from ladders/pipes in tight spaces such as vents where it is hard to judge the distance to the floor
* Slopes should stick you properly to them again
* You can now slightly angle yourself when you are sliding down slopes
* Removed fall damage penalty for landing on slopes angled unfavorably
* Cancelling moves with descend is now on key press rather than key release
* Tweaked Springhook to feel better
  * The time between grabbing a ledge and launching off of it has been reduced
  * Springhook's no-input launch now sends you slightly forward in the direction you're looking
  * Springhook's no-input launch height has been very slightly reduced
  * Springhook now works with mantle
  * Springhook no longer has extra grab distance when moving upward
  * Springhook now allows coyote time
* Small overhangs (less than a stud) should no longer act as head hitters, movement auto-corrects you to avoid this

## New Quests And Npcs
We've finally had the chance to redesign a few missions and the acquisiton of some gear! We've put a lot of work into making these quests and the NPCs involved fun and interesting, we hope you enjoy them as much as we did making them!
* Please note that all quest data and progress has been reset. However, you're still keeping your gear!
  * If you noticed a few quests being automatically completed after logging in, this is why! These would be the ‘ability tutorial’ quests, of which you may have already completed the requirements
* Completely reworked the Introductory questline
  * Several new NPCs in Downtown! Talk to Julian first!
* Completely reworked Springhook’s acquisition
  * Several new NPCs in Dirwik, go say hi to Connor!
* New questline for acquiring powerslide, dropdown, and coil
* New missions inform you of the existence of Advancement Challenges
* NPCs can now change their face depending on what they’re saying
* Added a new spawn point for Harper
* Tweaked spawn points for Derek
* NPCs can now be made to locally move to different positionss
* NPC dialog prompts are now positioned above their heads so you can see their models better
* NPC dialog response buttons now stack vertically instead of horizontally
* NPC dialog responses that close the dialog now have an arrow to indicate this
* NPC dialog response buttons now fade in
* Unified colors for NPC dialog text
* Missions now have 'sequence' completion type so that it's clear that quests in questlines are updating rather than completing
* Mission markers now display differently in the world and on the compass
* Mission markers now have roman numerals
* Map markers now display distance as well as a subtitle when hovering your mouse on them
* "In mission area" animation tweaked to be more obvious (and no longer falsely triggers)
* Fully removed "Discover Landmarks" questline and moved the binoculars reward to the "Climb Vertigo" questline
* Rank requirement to speak to Harper lowered from 8 to 5 for now
* Temporary missions added for acquiring wall boost, wall kick, and chain
* Reduced wall boost tutorial mission requirement from 10 wall boosts to 5

## Weekly Races + Leaderboards
A long-awaited and highly-requested feature, weekly races and race leaderboards are finally here! A number of races are chosen from a pre-existing pool every week. Accompanying these races are leaderboards, complete with a friend filter and ghost replays. Rewards for completing weekly races are based on your overall placement in the leaderboard at the end of the week.
* Weekly races are only assigned to players who are rank 5 and above
* Check your missions every week to see what races are available
* Finish the race under the qualifying time for an immediate reward, or...
* Place high on the race leaderboards for additional rewards, based on your placement

## Ability Acquisition Overhaul
Over the past few months we’ve been completely rewriting Races (Time Trials, Challenges, etc.) and adding new features to them! We are excited to finally present our new ability trials, which are a much-improved version of ability challenges, and are designed much more as tutorials rather than challenges.
* Ability trials now have no time limit, utilize hint text, and display ghosts
* Chain is now acquired through an ability trial in Fragment
* Coil now has an ability trial in Downtown
* Reworked all other ability trials and relocated some
* New players are now guided to ability trials through the introductory questline; abilities not yet linked to questlines are guided by level-unlocked missions
* Made dropdown ability trial slightly easier by not requiring a perfect landing at the end

## Other Race Changes
The race overhaul mentioned previously applies to time trials, too! We’ve been able to polish a few things off and add a few nice things to time trials as a result. Also, there's a new style of race you may see soon!
* Changed in-world look of all races and race types
* New type of race called Collection
  * This type of race will be seen in Weekly Races
  * Instead of going from point A to B, start at point A and collect all other points in any order. Race is complete once all points have been collected
* In-world race markers have been completely overhauled
* Races are now more easily discoverable by getting near them
* New time trial, "Fractal," in Fragment!
* New time trial, "Concrete Canyon," in Fragment!
* New time trial, "Hybrid," in Fragment!
* Tweaks to Advancement Alpha for fluidity and clarity
* Advancement Alpha now requires chain to begin
* Records for "Ironsing" have been clamped to 17 seconds following a rework of the surrounding area
* Records for "Thread" have been clamped to 8 seconds following a rework of the surrounding area
* Removed Gale (rank progress reset)
* Removed Grip (rank progress reset)
* Removed Umbrel (rank progress reset)
* The direction you look when holding Reset at the start of a trial is now saved until you quit the trial

## Winter 2026 Event
Merry Christmas everyone! Enjoy our many gifts and rewards for playing throughout this year's holiday season!
* New advent calendar! Log in and claim a different reward each day of the event!
  * Log in every day for the Winter 2026 plate, only obtainable otherwise by purchasing the Winter 2026 bundle!
* Floating gifts are scattered all around the map, which can grant credits, tokens, or bags!

## Weather And Seasons
We've implemented a weather/climate system that mimics real life weather conditions! It is extremely versatile and realistic in how it works. Experience everything from light drizzles to pouring thunderstorms, brave blizzards in winter, and watch leaves be ripped from trees in the wind. It can also be disabled if you hate fun or whatever i guess

## Major Optimizations
* New ‘Distant Detail’ setting which simplifies far-away buildings! Balanced by default, you can also disable it or make it more aggressive
* Further optimized collisions for many props, integrating it into their Mesh data instead of using separate parts
* Tons of miscellaneous script optimizations
* Optimized network send and receive
* Optimized GISH (and made their code beautiful)
* Optimized picking up valuables
* Optimized load times
* Optimized night time window light transitions
* Optimized ghost replay data to take anywhere from 200-500x less space

## Nameplates, Cosmetics, And Playerlist Rework
The playerlist desperately needed a refresh, and we're happy to finally deliver on that! As a result, we now have nameplate cosmetics, which show in the playerlist and also above your head for other players!
* Plates now purchaseable in the store; shop rotates out 3 plates at a time
  * Equip UI may eventually be migrated to the cosmetic inventory, for now it lives in the store
* Other player's plates will only animate on hover for optimization
* Redesigned the playerlist to make it look much nicer
* Mobile players can use swipe controls to manipulate the playerlist, since it takes up so much screen real estate
* Added tweens to most playerlist interactions for a clean feel
* Playerlist popups (when clicking a user) now show the user's name and their player model
* New ‘Network’ bag available in the store
* Pre-Alpha players should find a Pre-Alpha grappler in their cosmetic inventory, thank you for your patience and support!
* Content Creators should find a Content Creator glove in their cosmetic inventory

## New Shop Items And Features
* New winter 2026 bundle
  * 600 tokens
  * 5x Christmas bag, 3x Starter bag, and 1x each other bag
  * 1 base gear purchase OR 2 gear upgrades
  * Exclusive "Winter 2026" nameplate
  * Can be gifted to others as well!
* Converted Executive Runner/VIP to be a monthly subscripion
  * All Legacy owners of VIP will keep the benefits they paid for for life, but may not receive new benefits added to the subscription
  * New VIP gets tokens every month, the ability to set a district atmosphere override, a special badge color based on total subscribed time, and more to come!
* Several improvements to token gifting
  * Schedule gifts up to 7 days in advance, if you want!
  * Write a note to the person you are gifting!
  * Gift to anyone, even if they aren't in your server!
* Most bags are now exclusively purchased with tokens and cannot be purchased with credits
  * Why? Because there are several ways for players to earn tokens for free, and credits should remain an in-game currency exclusively
    * Using credits to purchase shop items was always intended to be temporary

## Environmental Tweaks
* Reworked several buildings and areas in Stack, including addition of some new buildings
* Part of the Stack border wall is now populated with geometry
* Reworked area under GL Tower
* Vertex is now visible and has a temporary design, just to make it look less unappealing
  * It cannot be parkoured on
* Vertigo's lobby has been physically moved up to the top of the tower, granting a much better view and more believable climbing experience
* Touched up several rooms in Vertigo and reworked its logo
* Touched up a few rooms inside of Vertigo
* Made it harder to enter Fragment without Afterboost
* Slightly tweaked Fragment’s district lighting
* Moved Fragment’s menu camera
* Total revamp to Downtown Athletics gym
* New interior next to Glass trial to open up new routes for new players
* Revamped the Riser trial interior
* Some tweaks made to Downtown to make it easier for new players
* Removed that one annoying slope in Downtown. You know the one
* Added more ziplines to Stack
* Freshened up some old areas Dirwik
* Revamped corner of Downtown that transitions into Stack and Fragment
* New security camera prop that follows the player around
* Enabled shadows for several light types. Now that shadows can be disabled by the player, this allows higher fidelity lighting for those who don't mind the performance hit
* Reworked Penthouse building in Downtown
* Many new props, especially for Stack
* Replaced all graphics for curved billboards around the map
* Fixed a lot of environment errors (and made new ones :p)

## Miscellaneous Tweaks
* Added preliminary mobile support
  * The game should be playable, but very unrefined
  * It's recommended to stick to tablets for now
* Several new settings
  * Added a setting for a keystroke overlay
  * You can now disable delivery notification texts from Julian
  * Added controller deadzone setting
  * Added accessibility settings for modifying lighting saturation and contrast
  * Added a setting which adjusts swing pole aim direction behavior in third person
* Fully rewrote entire player save system
* Increased the maximum amount of raw combo that can be obtained per expansion from 8 to 12, as well as making x10k require approximately 50% more area coverage to achieve
* Touchscreen laptops should no longer falsely trigger touch controls unless the touch screen is actually being used
* Stack and Dirwik now have popup animations upon entering the district for the first time
  * District popup assets now preload so that the images are crispy every time
* District lighting tween is now much longer and works much better
* All districts now have sunrise lighting, and sunrise time has been adjusted
* Tutorial now forces first person camera to encourage players to play the game as intended
* XP Routers may now be collected instantly
* You can now dropkick players out of loiter spots, if they don't have peaceful mode on
* Fragment 'ModernChair' may now be loitered in
* Created a new popup system and migrated some popups to use that
* You can no longer buy multiple of the same gear from the shop
* Rewrote player reward system and activity navigator backend
* Tutorial/ability trial hint text color now responds to themes
* Removed the ability to hide the zipline hook in first person (the setting didn't work as intended)
* Removed deprecated detail objects button from debug menu
* Holiday events now activate automatically (April Fools, Halloween, Snow)
* 'Return to Hub' button now returns to title screen
* Optimized and improved NPC text readout by using MaxVisibleGraphemes instead of manually building text
* Party members now have an in-world marker when you get so far away from them that their highlight is difficult to see
* Changed stumble animations
* One-sided door auto-close range has been doubled
* Rewrote and optimized how world lighting is handled so that it no longer updates unless required to
* Added lighting zones to override district lighting in certain areas (for example, the Stack area behind Zephyr)
* Lighting now tweens very slowly between states instead of instantly
  * Can be disabled with 'Environmental Tweens' for instant transitions
* Removed watermark at the bottom of the screen except in testing/development servers
* Internal loading screen has been refreshed
* Loading screen now displays a random tip
* Renamed "Anchor" checkpoint to "Unanchored"
* New, tweaked logo added to the title screen which changes color according to your theme
* Removed tooltips from player cards above player heads
* Migrated all staff/rank logic to use group roles instead of AdminStore
* Improved store 'new' indicator logic
* Clarified party invite failed message from 'has not entered Verna yet' to 'has not loaded in yet'
* Clicking an item in the inventory when it already has a popup displayed now makes the popup disappear
* Ability tutorial missions now grant credits instead of XP to grant the player an early, easy source of credits
* Totally remade the debug menu and made a new terminal with many functionalities inside (mostly useful for staff/developers but essentially replaces some functions of the net)
* Tweaked shadows behind hint labels and race information UI
* Added a spedometer, accessible in the debug menu
* New ambience zones which can forcefully disable music or override music when the player is inside of them
* Removed spawn locations and store purchases that would make up one base Glove as its acquisiton has been reworked
* Improved flip animation for night market cards and added a flip sound
* Refunded any unused game keys in tokens now that they are useless
* Metal detectors beep at you if you are wearing gear when you pass through them
* Standing on campfires or fire barrels now damages you
* Removed rank requirement from the Afterboost ability trial because it is part of the Introductory questline
* Parties can no longer exist with less than two players
* You can now still receive party invites even if you are already in a party
* Julian now texts you if you forget to claim your daily reward (provided that you have the runner phone)
* If the player does not have Afterboost, they can no longer save their rejoin position outside of Downtown
  * This ensures that players cannot get softlocked
* Added new intro cutscenes for when you join the game, this replaces the previous district camera system
* Loadout now reflects equipped skins

## Bug Fixes
* Removed crane operator jitter
* Fixed crane sounds
* Fixed spectate UI not disappearing if a player left while spectating another
* Fixed several issues related to NPC AddMission function not working in all cases
* Fixed challenge UI elements misaligning when completed
* Improved appearance of extrainfo for ability trials
* Fixed VIP badge not appearing properly
* Disabled text wrapping on tutorial/ability trail hint text
* NPCs declaring your rank will no longer use a decimal value
* You can no longer start a race while spectating someone
* Mantra is no longer an amputee
* Fixed tower badges not properly awarding to the player
* Removed proximity prompts from old tutorial
* Fixed environment tweens setting not actually having any functionality
* Fixed being able to ‘lag switch’ to cheat races
* Fixed spectating breaking if the player you were watching died
* Fixed camera Y-axis movement becoming inverted in certain loiter animations
* Fixed overlapping names on playerlist
* Fixed empty names on playerlist
* Fixed mission area popup animation appearing when it wasn't supposed to
* Mission tracked status now saves to playerdata
* Fixed accessory VFX toggle not affecting fire or sparkles effects
* Fixed an issue where if your name had the term "rig" in it your accessories and head would always be visible in first person
* Fixed being unable to right click and drag to look around if your mouse was under the playerlist area when there were not any entries to block it
* Fixed being able to teleport up ladders/pipes by window holding
* Fixed missions pulling outdated information from playerdata, now always uses up-to-date mission information
* Fixed VIP badge not working properly
* Fixed store tabs not being shaded correctly
* Fixed store 'new' indicators not working as intended
* Fixed token gifting UI not being properly themed
* Fixed gamepad players still moving when the left menu was open
* Fixed return to spawn button for gamepad players
* Fixed elevator prompts for gamepad players
* Fixed NPC dialog closing abruptly when zooming in and out repeatedly
* Fixed return to spawn softlock if you used it while seated in a crane
* Fixed gamepad users chat not working after death
* Fixed being able to fidget or enter loiter spots when speaking to an NPC
* Fixed UI theming issues in many places
* Fixed all Cable Glider and Zipline Hook rotation issues
* Fixed spectating UI getting stuck on your screen if the player you were watching died
* Fixed our auto Medal clipper using the wrong combo score, so it never clipped
* Zipline proximity prompt should only appear if you are actually able to zipline
* Fixed badge popup that never worked
* Fixed powersliding into a slide giving you a speed boost

<!-- wiki:end -->
