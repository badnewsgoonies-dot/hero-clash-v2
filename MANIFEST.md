# Hero Clash v2 — Build Manifest

## Phase 0: Foundation [DONE]
- [x] package.json, tsconfig.json, vite.config.ts, vitest.config.ts, index.html
- [x] pnpm install
- [x] src/shared/types.ts (type contract, ~300 lines)
- [x] src/shared/constants.ts (36 heroes, 9 status effects, 6 synergies, 10 chapters, ~650 lines)
- [x] npx tsc --noEmit PASSES

## Phase 1: Battle Engine (pure logic, zero DOM)
- [ ] src/engine/battle-engine.ts — core combat: damage calc, type advantage, crits, misses, status effects
- [ ] src/engine/enemy-ai.ts — enemy turn decision making
- [ ] src/engine/xp-system.ts — leveling, XP curve
- [ ] src/engine/synergy.ts — team synergy computation
- [ ] tests/battle-engine.test.ts — comprehensive battle logic tests
- [ ] tests/xp-system.test.ts — XP/leveling tests
- [ ] tests/synergy.test.ts — synergy computation tests

## Phase 2: Save System + Campaign Logic
- [ ] src/save/save-system.ts — LocalStorage save/load, export/import
- [ ] src/campaign/campaign-manager.ts — chapter progression, rewards, unlocks
- [ ] tests/save-system.test.ts
- [ ] tests/campaign.test.ts

## Phase 3: Canvas Effects (starfield, particles, screen shake)
- [ ] src/canvas/starfield.ts — animated starfield background
- [ ] src/canvas/particles.ts — damage/heal/death particle effects
- [ ] src/canvas/screen-shake.ts — screen shake system
- [ ] src/canvas/canvas-manager.ts — orchestrates all canvas effects

## Phase 4: UI Screens (DOM-based, dirty-checking)
- [ ] src/ui/screen-manager.ts — screen transitions, dirty flag system
- [ ] src/ui/main-menu.ts — animated title, menu buttons
- [ ] src/ui/team-select.ts — hero cards, synergy indicators, team building
- [ ] src/ui/collection.ts — all heroes, unlock status, stats preview
- [ ] src/ui/campaign-map.ts — chapter selection, progress display
- [ ] src/ui/settings-screen.ts — settings controls

## Phase 5: Battle UI
- [ ] src/ui/battle-screen.ts — battle layout, HP bars, status icons, ability buttons
- [ ] src/ui/battle-log.ts — scrolling color-coded battle log
- [ ] src/ui/floating-numbers.ts — animated damage/heal numbers
- [ ] src/ui/battle-rewards.ts — victory/defeat screen with rewards

## Phase 6: Game Controller + Main Integration
- [ ] src/game-controller.ts — ties everything together: state management, screen routing, battle loop
- [ ] src/main.ts — entry point, bootstraps game controller
- [ ] Final integration testing

## Status
- Current Phase: 1
- tsc: PASS
- vitest: pending (no tests yet)
