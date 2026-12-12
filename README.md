<p align="center">
  <img src="brand/banner.png" alt="Vortyx" width="100%">
</p>

<p align="center">
  <img src="brand/logo-color.svg" alt="Vortyx logo" width="96">
</p>

<h1 align="center">Vortyx</h1>

<p align="center">
  An open network for games where players own their items and progress.
</p>

<p align="center">
  <a href="https://vortyxwebsite.github.io/vortyx/"><img alt="Website" src="https://img.shields.io/badge/website-live-d31c55"></a>
  <a href="https://vortyxwebsite.github.io/vortyx/game.html"><img alt="Play Core Defense" src="https://img.shields.io/badge/game-play_now-ff6a98"></a>
  <a href="https://x.com/vortyxhq"><img alt="X" src="https://img.shields.io/badge/X-@vortyxhq-000000?logo=x&logoColor=white"></a>
  <img alt="Token" src="https://img.shields.io/badge/token-%24VRTX-d31c55">
  <img alt="Network" src="https://img.shields.io/badge/network-Robinhood%20Chain-ff6a98">
  <img alt="Status" src="https://img.shields.io/badge/status-pre--launch-8e0e35">
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/badge/license-MIT-blue"></a>
</p>

---

> [!IMPORTANT]
> **$VRTX has not launched yet.** There is no official contract address, presale or airdrop claim page at this time.
> The contract address will be published **only** in this repository and on our verified X account [@vortyxhq](https://x.com/vortyxhq).
> Anyone asking for your seed phrase or private key is a scammer. Vortyx will never DM you first.

---

## Table of contents

- [What is Vortyx?](#what-is-vortyx)
- [The problem we solve](#the-problem-we-solve)
- [How it works](#how-it-works)
- [The Vortyx stack](#the-vortyx-stack)
- [$VRTX token](#vrtx-token)
- [Roadmap](#roadmap)
- [Repository structure](#repository-structure)
- [Running the website locally](#running-the-website-locally)
- [Deploying the website](#deploying-the-website)
- [Documentation](#documentation)
- [Security](#security)
- [Contributing](#contributing)
- [Community and official links](#community-and-official-links)
- [Brand assets](#brand-assets)
- [Disclaimer](#disclaimer)
- [License](#license)

## Play Core Defense

Our first game is live and free to play in the browser, on desktop and mobile:
**[vortyxwebsite.github.io/vortyx/game.html](https://vortyxwebsite.github.io/vortyx/game.html)**

A vertical shooter. Fly into the vortex, weave through enemy fire and only the glowing dot in your ship can be hit. After every wave you pick one of three upgrades (spread shot, seeker missiles, wingman drones, piercing rounds and more), so every run plays differently. Dash through danger, graze bullets and collect pink shards to charge a Nova bomb that wipes every enemy shot, and fight through 30 levels. Every level is two waves followed by a boss. There are ten bosses, each with its own shape and turret layout, and they grow bigger and tougher as you climb: break the turrets to expose the core and move on. Ten enemy types fight alongside them, from fighters and wasps to mines, lancers that lock on before firing, and carriers that launch fighters. Enemies fire from the start, each level is harder than the last, and every level has its own sky. The soundtrack is generated live in the browser, with ten tracks that change with each level's theme and a heavier mix during boss fights.

Runs unlock **Vortyx Items**: three badges and two ship skins that you can claim to your wallet on the Robinhood Chain testnet and equip in the game. The contract and its tests are in [`contracts/`](contracts/). Testnet items have no monetary value.

The game is a single file, [`site/game.html`](site/game.html), written in plain JavaScript with the Canvas API.

---

## What is Vortyx?

Vortyx is an open network for games in which **players genuinely own their progress**. Items, achievements and reputation earned in one Vortyx-powered game live in the player's own wallet and follow them across every other game in the network.

For studios, Vortyx provides the rails to ship persistent, onchain economies without needing blockchain specialists. For players, it provides one identity, one inventory and rewards that are recognised everywhere. For creators, it provides protocol-level royalties, so the people who extend a game share in the value they create.

The network is powered by the **$VRTX** token, which will launch on **Robinhood Chain**, an Ethereum Layer 2 designed for tokenised assets.

**Players** sign in once and get one wallet and one inventory for every game on the network. Quests reward real play, and whatever you earn stays yours.

**Studios** add the SDK to a Unity, Unreal or web game and get wallets, items, quests, a marketplace and analytics out of the box. Gameplay runs on Shardchains, so players don't pay gas.

**Creators** can remix maps, items and rules with the Mod Kit. Royalties are enforced by the protocol, and the Creator Hall helps small teams fund and ship their games.

---

## The problem we solve

| Today | With Vortyx |
|---|---|
| Items are locked inside one game and one company. If the game shuts down, players lose everything. | Items are owned by players and remain in their wallets, usable across the network. |
| Every new studio pays to acquire every player from scratch. | Studios plug into a shared audience through Nexion apps and Quests. |
| Modders and creators rarely share in the value they create. | Creator royalties are enforced by the protocol on every secondary sale. |
| First-generation Web3 games were slow, expensive and confusing. | Shardchains make in-game actions instant and gas-free; wallets are invisible by default. |

---

## How it works

```mermaid
flowchart LR
    P[Player] -->|signs in with Vortyx ID| G[Partner game]
    G -->|Vortyx SDK| S[Shardchain session]
    S -->|instant, gas-free actions| S
    S -->|one proof at session end| R[(Robinhood Chain)]
    R --> W[Player wallet: items, $VRTX, reputation]
    W -->|carried to| G2[Any other Vortyx game]
    Q[Nexion Quests] -->|rewards verified play| W
```

1. **Sign in once.** Players log in with a Vortyx ID; a non-custodial wallet is created for them automatically.
2. **Play at full speed.** During a match or session, game logic runs on a short-lived Shardchain. Actions are confirmed instantly at zero cost to the player.
3. **Settle in one proof.** When the session ends, its final state is compressed into a single proof and settled on Robinhood Chain.
4. **Own it everywhere.** Items, achievements and rewards land in the player's wallet and are recognised by every game in the network.

---

## The Vortyx stack

Vortyx is organised in three layers that can be adopted independently or together.

### 1. Forge Labs (infrastructure)

| Component | Description | Status |
|---|---|---|
| **Shardchains** | Ephemeral execution layers created per match, raid or session. Sub-second, gas-free gameplay settled with a single proof. | In development |
| **Vortyx SDK** | Native packages for Unity, Unreal Engine and the web: identity, wallets, items, quests, marketplace and analytics. | Private preview |
| **Mod Kit** | Sanctioned sandboxes for player-made maps, items and rules, with enforced creator royalties. | Planned |
| **Vortyx Bridge** | Moves $VRTX and items between Robinhood Chain and Ethereum mainnet using validity proofs. | Planned |

### 2. Nexion (player apps)

| App | Description | Status |
|---|---|---|
| **Quest Hub** | Discover games and earn rewards for meaningful, verified play. | Public beta |
| **Arena Tactics** | Competitive strategy game showcasing Shardchain speed. | Closed beta |
| **Vortyx Wallet** | A gaming-first wallet for items, $VRTX and achievements. | Planned |
| **Vortyx Market** | One marketplace for items from every game in the network. | Planned |
| **Creator Hall** | Launch, fund and publish games built by independent teams. | Planned |

### 3. Origin (growth)

| Programme | Description |
|---|---|
| **Builder Grants** | Milestone-based funding in $VRTX for indie studios and solo developers. |
| **Studio Accelerator** | 12 weeks of mentoring, investment and launch support for teams with a prototype. |
| **Creator Fund** | Ongoing rewards for modders, artists and content creators. |
| **Research Grants** | Funding for game-economy and cryptography research. |

---

## $VRTX token

> [!NOTE]
> Figures below describe the planned design. Final parameters will be confirmed in this repository before launch.

| Property | Value |
|---|---|
| Name | Vortyx |
| Ticker | $VRTX |
| Network | Robinhood Chain (Ethereum Layer 2) |
| Standard | ERC-20 |
| Total supply | 1,000,000,000 (fixed, no further minting) |
| Launch | Soon, announced on [@vortyxhq](https://x.com/vortyxhq) |
| Contract address | Not yet deployed. It will be posted here and on [@vortyxhq](https://x.com/vortyxhq) |

### Utility

- **Security:** staking secures Shardchains and earns a share of network fees.
- **Blockspace:** Shardchain sessions and bridge transfers are paid in $VRTX.
- **Value accrual:** protocol fees from games and marketplaces flow to stakers and the community treasury.
- **Governance:** holders vote on upgrades, grant budgets and economic parameters.

### Allocation

```mermaid
pie showData
    title $VRTX allocation (1,000,000,000)
    "Community & quests" : 34
    "Ecosystem grants" : 20
    "Core contributors" : 18
    "Strategic investors" : 16
    "Treasury" : 8
    "Liquidity" : 4
```

| Bucket | Share | Vesting |
|---|---|---|
| Community & quests | 34% | Distributed over time through Quests, play rewards and incentives |
| Ecosystem grants | 20% | Released per approved grant cohort, governed by $VRTX holders |
| Core contributors | 18% | 12-month cliff, then 36 months linear |
| Strategic investors | 16% | 12-month cliff, then 24 months linear |
| Treasury | 8% | Governance-controlled multisig |
| Liquidity | 4% | Available at launch for market liquidity |

Full details: [docs/tokenomics.md](docs/tokenomics.md)

---

## Roadmap

- [x] **Phase 0: Foundations**
  - [x] Brand, website and public documentation
  - [x] Lightpaper v0.9
  - [x] Quest Hub public beta design
- [ ] **Phase 1: Token launch**
  - [ ] $VRTX launch on Robinhood Chain
  - [ ] Contract published and verified on the block explorer
  - [ ] Initial liquidity and community rewards
- [ ] **Phase 2: Builders**
  - [ ] Vortyx SDK public testnet
  - [ ] Staking goes live
  - [ ] Builder Grants cohort 1
- [ ] **Phase 3: Open worlds**
  - [ ] Shardchain mainnet and Vortyx Bridge
  - [ ] Mod Kit and Creator Hall
  - [ ] First fully onchain partner world

Details and dependencies: [docs/roadmap.md](docs/roadmap.md)

---

## Repository structure

```text
vortyx/
├── site/                  # Official website (static HTML, CSS and JavaScript)
│   ├── index.html
│   ├── style.css
│   ├── main.js
│   ├── game.html          # Core Defense, the browser game
│   ├── deploy.html        # Deploys the items contract from your own wallet
│   ├── contracts/         # Network config and contract ABI used by the game
│   └── items/             # Item artwork and metadata
├── contracts/             # Solidity contracts and Hardhat tests
├── docs/                  # Public documentation
│   ├── lightpaper.md      # Vision, problem, stack and governance
│   ├── tokenomics.md      # $VRTX supply, allocation, vesting and utility
│   ├── architecture.md    # Shardchains, identity and settlement design
│   ├── sdk.md             # Planned SDK API surface
│   ├── roadmap.md         # Phased roadmap
│   ├── faq.md             # Frequently asked questions
│   ├── governance.md      # Decision making and VIPs
│   └── brand.md           # Logo, colours and usage rules
├── brand/                 # Official logos and social images
├── .github/               # Issue and pull request templates
├── SECURITY.md            # Responsible disclosure policy
├── CONTRIBUTING.md        # How to contribute
├── CODE_OF_CONDUCT.md     # Community standards
├── CHANGELOG.md           # Release history
├── netlify.toml           # One-click static deployment
└── LICENSE                # MIT licence for the website code
```

---

## Running the website locally

The website is fully static and has no build step.

```bash
git clone https://github.com/VortyxWebsite/vortyx.git
cd vortyx/site

# Any static server works, for example:
python -m http.server 8080
# or
npx serve .
```

Then open <http://localhost:8080>.

**Features of the site**

- Cinematic preloader and a scroll-driven intro in which the Vortyx mark opens into a window of game worlds
- Smooth scrolling (Lenis), section-based background colour shifts and film grain
- Interactive ecosystem tabs, vision cards and publications
- 3D $VRTX coin, token details and FAQ
- Full pages for documentation, SDK, bridge, apps, grants, quests, careers, privacy and terms
- A demo developer console that generates test API keys in the browser
- Newsletter and contact forms connected to Formspree
- Responsive layout for desktop, tablet and mobile, with `prefers-reduced-motion` support

---

## Deploying the website

### Netlify (recommended)

1. Fork or import this repository into Netlify.
2. The included [`netlify.toml`](netlify.toml) publishes the `site/` folder; no build command is needed.
3. Add your custom domain in **Site settings → Domain management**.

### Vercel / GitHub Pages

Set the output or publish directory to `site/`. No framework or build step is required.

### Forms

Contact and newsletter submissions are delivered through [Formspree](https://formspree.io). The endpoint is configured at the top of the forms section in [`site/main.js`](site/main.js):

```js
const FORM_ENDPOINT = 'https://formspree.io/f/<your-form-id>';
```

---

## Documentation

| Document | What it covers |
|---|---|
| [Lightpaper](docs/lightpaper.md) | Vision, problem, the three-layer stack and governance |
| [Tokenomics](docs/tokenomics.md) | Supply, allocation, vesting schedules, utility and fee flows |
| [Architecture](docs/architecture.md) | Vortyx ID, Shardchains, settlement and bridge design |
| [SDK](docs/sdk.md) | Planned SDK packages, API surface and examples |
| [Roadmap](docs/roadmap.md) | Phases, deliverables and dependencies |
| [FAQ](docs/faq.md) | Common questions from players, builders and holders |
| [Governance](docs/governance.md) | How decisions are made and how VIPs work |
| [Brand](docs/brand.md) | Logo, colour palette, typography and usage rules |

---

## Security

Before anything goes to mainnet:

- Token and bridge contracts will be **independently audited** before mainnet, and audit reports will be published in this repository.
- Contracts will be **open source and verified** on the block explorer.
- A **public bug bounty** will open alongside the first audited release.

Found a vulnerability? Please **do not open a public issue.** Follow the process in [SECURITY.md](SECURITY.md).

---

## Contributing

We welcome issues, ideas and pull requests: from typo fixes in the docs to improvements to the website.

1. Read [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md).
2. Open an issue to discuss larger changes before you start.
3. Fork the repository, create a branch, and open a pull request using the template.

---

## Community and official links

| Channel | Link |
|---|---|
| Website | [vortyxwebsite.github.io/vortyx](https://vortyxwebsite.github.io/vortyx/) |
| X (Twitter) | [@vortyxhq](https://x.com/vortyxhq) |
| GitHub | [github.com/VortyxWebsite/vortyx](https://github.com/VortyxWebsite/vortyx) |

These are the **only** official channels. Treat any other account, group or website claiming to represent Vortyx with caution, and verify announcements against both of the channels above.

---

## Brand assets

Official logos and social images are in [`brand/`](brand). Usage rules, colours and typography are described in [docs/brand.md](docs/brand.md).

| Asset | File |
|---|---|
| Logo (colour) | [`brand/logo-color.svg`](brand/logo-color.svg) |
| Logo (white) | [`brand/logo-white.svg`](brand/logo-white.svg) |
| Profile image (coin) | [`brand/avatar.png`](brand/avatar.png) |
| Header banner | [`brand/banner.png`](brand/banner.png) |

---

## Disclaimer

This repository and the Vortyx website are provided for information purposes only. Nothing here is financial, investment, legal or tax advice, or an offer to sell or a solicitation to buy any token or security. $VRTX is designed as a utility token for use within the Vortyx network. Digital assets are highly volatile and you may lose the entire value of any tokens you acquire. Product names, figures and timelines describe plans and may change. Always do your own research.

## License

The website source code in this repository is released under the [MIT License](LICENSE). The Vortyx name, logo and brand assets are not covered by the licence and may not be used to imply endorsement without permission.


