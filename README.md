<p align="center">
  <img src="brand/banner.png" alt="Vortyx" width="100%">
</p>

<p align="center">
  <img src="brand/logo-color.svg" alt="Vortyx logo" width="96">
</p>

<h1 align="center">Vortyx</h1>

<p align="center">
  A web3 gaming project that started with the game.
</p>

<p align="center">
  <a href="https://vortyx.app/"><img alt="Website" src="https://img.shields.io/badge/website-live-d31c55"></a>
  <a href="https://vortyx.app/game.html"><img alt="Play Core Defense" src="https://img.shields.io/badge/game-play_now-ff6a98"></a>
  <a href="https://x.com/vortyxhq"><img alt="X" src="https://img.shields.io/badge/X-@vortyxhq-000000?logo=x&logoColor=white"></a>
  <img alt="Token" src="https://img.shields.io/badge/token-%24VRTX-d31c55">
  <img alt="Network" src="https://img.shields.io/badge/network-Robinhood%20Chain-ff6a98">
  <img alt="Status" src="https://img.shields.io/badge/status-live-8e0e35">
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/badge/license-MIT-blue"></a>
</p>

---

> [!IMPORTANT]
> **$VRTX is live on Robinhood Chain.** The only official contract address is:
>
> `0x42b0ab0ce013b14f4cd85b885c9519684883aa6d`
>
> Compare the full address with [vortyx.app](https://vortyx.app/) and [@vortyxhq](https://x.com/vortyxhq) on X. There is no presale or airdrop claim page.
> Anyone asking for your seed phrase or private key is a scammer. Vortyx will never DM you first.

---

## Play Core Defense

Our first game is live and free to play in the browser, on desktop and mobile:
**[vortyx.app/game.html](https://vortyx.app/game.html)**

A vertical shooter. Fly into the vortex, weave through enemy fire and only the glowing dot in your ship can be hit. After every wave you pick one of three upgrades (spread shot, seeker missiles, wingman drones, piercing rounds and more), so every run plays differently. Dash through danger, graze bullets and collect pink shards to charge a Nova bomb that wipes every enemy shot, and fight through 30 levels. Every level is two waves followed by a boss. There are ten bosses, each with its own shape and turret layout, and they grow bigger and tougher as you climb: break the turrets to expose the core and move on. Ten enemy types fight alongside them, from fighters and wasps to mines, lancers that lock on before firing, and carriers that launch fighters. Enemies fire from the start, each level is harder than the last, and every level has its own sky. The soundtrack is generated live in the browser, with ten tracks that change with each level's theme and a heavier mix during boss fights.

**Vortyx Items** are in development: three badges and two ship skins that runs will unlock. The contract and its tests are in [`contracts/`](contracts/). It is not deployed yet and goes to testnet first, where items have no monetary value.

The game is a single file, [`site/game.html`](site/game.html), written in plain JavaScript with the Canvas API.

---

## Status

| Part | Status |
|---|---|
| Core Defense | Live |
| Vortyx Items (ERC-1155) | Written and tested. Not deployed, not audited |
| $VRTX | Live since 15 December 2026 |
| More games | Planned, no dates |

Full list: [docs/roadmap.md](docs/roadmap.md)

## $VRTX

| Property | Value |
|---|---|
| Network | Robinhood Chain (chain ID 4663) |
| Contract | [`0x42b0ab0ce013b14f4cd85b885c9519684883aa6d`](https://robin.etherscan.io/address/0x42b0ab0ce013b14f4cd85b885c9519684883aa6d) |
| Total supply | 1,000,000,000 |
| Launched | 15 December 2026, 13:00 UTC |
| Launch page | [Pons](https://ponsfamily.com/launchpad/0x42b0ab0ce013b14f4cd85b885c9519684883aa6d) |

You do not need $VRTX to play Core Defense. Holding 100,000 $VRTX unlocks Aurora Wing, a ship skin in Core Defense. It only changes how your ship looks. Each trade on Pons costs 4%: a 3% creator fee, which goes to Vortyx, and a 1% Pons fee, of which Vortyx receives 70%. The creator wallet burned 11,701,141 $VRTX, 1.17% of supply, on 15 December 2026. We have not published any token lock or audit.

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
├── docs/                  # Roadmap, FAQ and brand guidelines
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

- [Roadmap](docs/roadmap.md)
- [FAQ](docs/faq.md)
- [Brand](docs/brand.md)

---

## Security

No Vortyx contract has been audited. An independent audit of the items contract is planned before it reaches mainnet.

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
| Website | [vortyx.app](https://vortyx.app/) |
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

This repository and the Vortyx website are provided for information purposes only. Nothing here is financial, investment, legal or tax advice, or an offer to sell or a solicitation to buy any token or security. Digital assets are highly volatile and you may lose the entire value of any tokens you acquire. Product names, figures and timelines describe plans and may change. Always do your own research.

## License

The website source code in this repository is released under the [MIT License](LICENSE). The Vortyx name, logo and brand assets are not covered by the licence and may not be used to imply endorsement without permission.


