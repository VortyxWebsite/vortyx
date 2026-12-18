# Changelog

All notable changes to this repository are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [1.13.1] - 2026-12-19

### Removed
- The $VRTX contract address and the Pons and block explorer links from the website, the README and the docs.

## [1.13.0] - 2026-12-15

### Added
- Aurora Wing, a Core Defense ship skin for wallets that hold at least 100,000 $VRTX. The game reads the balance and never asks for a transaction.

## [1.12.0] - 2026-12-15

### Added
- Project progress section on the website.
- Token burn details with the transaction link.

### Changed
- Trading costs now show the full 4%: 3% creator fee and 1% Pons fee.

## [1.11.0] - 2026-12-15

### Added
- $VRTX contract address, launch page and block explorer links on the website and in the docs.

## [1.10.0] - 2026-12-15

### Changed
- The website, README and docs now describe only what exists, what is in development and what is planned.

### Removed
- Pages and documents for products that have not been built, the token allocation and vesting figures, job listings and grant programmes.

## [1.9.0] - 2026-12-13

### Changed
- The website now lives at https://vortyx.app. Links, item metadata and the game's share link point to the new domain.

## [1.8.0] - 2026-12-13

### Changed
- New sound effects: layered laser shots, heavier explosions with a sub boom, distortion and a reverb tail, a two-stage Nova blast and a bigger boss destruction sound. A compressor keeps loud moments from clipping.

## [1.7.0] - 2026-12-13

### Added
- Ten soundtracks, one per level theme, each with its own tempo, key, drums and melodies. Boss fights add a lead line and speed the track up.

## [1.6.0] - 2026-12-13

### Added
- Ten boss designs, one for each level theme, with two to six turrets. Bosses get larger and gain attack patterns as the level rises.
- Five new enemy types: wasp, mine, lancer, orbiter and carrier, for ten in total.

## [1.5.0] - 2026-12-13

### Changed
- Core Defense now has 30 levels. Each level is two waves and a Warden boss, and difficulty rises every level.
- Every enemy fires from level 1, and fire rate, bullet speed and enemy health scale with the level.
- Each level has its own background colors, nebula and planet.
- Badges 2 and 3 now unlock at level 5 and level 10.

## [1.4.0] - 2026-12-13

### Changed
- Core Defense is now a vertical shooter with detailed ships, explosions, a moving nebula background and a two-phase Warden boss with destructible turrets.
- New enemy types (fighters, divers, gunships, spinners, heavy cruisers) and bullet grazing for extra score.
- Enemy fire is red, orange and violet so it never looks like your own shots.

## [1.3.0] - 2026-12-12

### Added
- `VortyxItems` ERC-1155 contract for the Robinhood Chain testnet, with Hardhat tests (`contracts/`).
- Items screen in Core Defense: connect a wallet, claim unlocked badges and skins, and equip skins.
- Browser deploy page (`site/deploy.html`) so the contract is deployed from the owner's own wallet.
- Item artwork and metadata (`site/items/`).

## [1.2.0] - 2026-12-12

### Changed
- Core Defense rebuilt: upgrade picks after every wave, dash, Nova bomb, six enemy types, the Warden boss every fifth wave, combo multiplier, live soundtrack and new effects.

## [1.1.0] - 2026-12-12

### Added
- Core Defense, a free browser game (`site/game.html`) with keyboard, mouse and touch controls, waves, combos, Overdrive and local high scores.
- Play, X and GitHub buttons in the website header.

### Changed
- $VRTX launch timing is now shown as "Soon".

### Removed
- Example partner and advisor sections, until real partners are announced.

## [1.0.0] - 2026-12-12

### Added
- Official Vortyx website (`site/`) with cinematic intro, smooth scrolling and responsive layout.
- Documentation pages: lightpaper, tokenomics, architecture, SDK, roadmap, FAQ and brand guidelines.
- Full website pages for developer documentation, SDK, bridge, ecosystem apps, grants, quests, careers, privacy policy and terms of use.
- Demo developer console for generating test API keys in the browser.
- Newsletter and contact forms connected to Formspree.
- Official brand assets: colour and white logos, coin profile image and header banner.
- Security policy, contributing guide, code of conduct and issue/PR templates.
- Netlify configuration for one-click deployment.
