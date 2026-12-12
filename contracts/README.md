# Vortyx contracts

Smart contracts for Vortyx games. Everything here currently targets the **Robinhood Chain testnet** (chain ID 46630). Testnet items have no monetary value.

## VortyxItems

[`contracts/VortyxItems.sol`](contracts/VortyxItems.sol) is an ERC-1155 contract for the items players earn in [Core Defense](https://vortyxwebsite.github.io/vortyx/game.html).

| ID | Item | How to earn it | Transfer |
|---|---|---|---|
| 1 | Pilot Badge | Finish a first run | Soulbound |
| 2 | Level 5 Badge | Reach level 5 | Soulbound |
| 3 | Level 10 Badge | Reach level 10 | Soulbound |
| 4 | Ember Wing (ship skin) | Score 5,000 in one run | Tradable |
| 5 | Void Wing (ship skin) | Fire 3 Nova bombs in one run | Tradable |

- Each wallet can claim each item once.
- Badges cannot be transferred. Skins can.
- The owner can add new items, open or close claims, cap supply and change the metadata URL.
- Metadata lives at `https://vortyxwebsite.github.io/vortyx/items/<id>.json`.

### Known limitation

Claims are open on testnet: the game decides when an item is unlocked, but the contract does not check gameplay, so anyone could call `claim` directly. Before any mainnet release, claims will require a signature from a game server that verifies the run, and the contract will go through an independent audit.

## Develop

```bash
cd contracts
npm install
npx hardhat test
npm run export   # copies the ABI and bytecode to site/contracts/
```

## Deploy

No private keys are stored in this repository. Deployment happens in the browser with your own wallet:

1. Open [`deploy.html`](https://vortyxwebsite.github.io/vortyx/deploy.html) in a browser with MetaMask.
2. Connect, switch to Robinhood Chain Testnet and get free testnet ETH from the [faucet](https://faucet.testnet.chain.robinhood.com).
3. Press **Deploy** and confirm the transaction.
4. Put the new address in [`site/contracts/config.json`](../site/contracts/config.json) under `items`. The game picks it up automatically.
