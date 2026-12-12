# Architecture

> Status: **design document.** Components are at different stages; see the status column in the [README](../README.md#the-vortyx-stack).

## High-level view

```mermaid
flowchart TB
    subgraph Client["Game client (Unity · Unreal · Web)"]
        SDK[Vortyx SDK]
    end
    subgraph Backend["Studio backend"]
        API[Vortyx REST API + webhooks]
    end
    subgraph Exec["Execution"]
        SH1[Shardchain: match #1]
        SH2[Shardchain: match #2]
    end
    subgraph Settle["Settlement"]
        RH[(Robinhood Chain)]
        ETH[(Ethereum mainnet)]
    end
    SDK --> SH1 & SH2
    API --> SH1 & SH2
    SH1 -- proof --> RH
    SH2 -- proof --> RH
    RH <-- Vortyx Bridge --> ETH
```

## 1. Vortyx ID

- Players sign in with email, social login or an existing wallet.
- First-time users receive an **embedded, non-custodial wallet**. Keys are split between the user's device and a recovery share the user controls; Vortyx never holds a complete key.
- Players can export their wallet to any standard Ethereum wallet at any time.
- One Vortyx ID carries a player's items, $VRTX, achievements and non-transferable reputation across every game.

## 2. Shardchains

A Shardchain is an ephemeral execution environment created for the lifetime of a game session.

| Stage | What happens |
|---|---|
| **Open** | The studio backend opens a session via `POST /v1/shards`. An operator with staked $VRTX is assigned. |
| **Play** | Player actions are executed by the operator with sub-second confirmation and no fee to the player. |
| **Close** | The session's final state (results, items minted or transferred, rewards) is compressed into one proof. |
| **Settle** | The proof is verified and settled on Robinhood Chain. Assets become visible in player wallets. |

**Why this design**

- Gameplay never waits for block times or asks players to sign transactions.
- Cost scales with the number of sessions, not the number of in-game actions.
- Only the outcome that matters (ownership changes and rewards) is written permanently.

**Safety**

- Operators stake $VRTX and are penalised for invalid state.
- A challenge window allows invalid proofs to be disputed before final settlement.
- If an operator disappears mid-session, the last checkpoint is settled and the session can be resumed by another operator.

## 3. Items

- Items are ERC-1155 tokens on Robinhood Chain with metadata describing rarity, stats and upgrade paths.
- Each game defines how an item from another game is represented (for example, as a cosmetic skin or a trophy). Ownership is universal; in-game effect is decided by each game.
- Creator royalties are enforced by the marketplace and bridge contracts.

## 4. Quests

- Quests are defined by studios through the API and verified by the studio's game server, not by screenshots or user claims.
- Completion is recorded on the next Shardchain settlement.
- Anti-abuse signals (behaviour patterns, device signals, optional proof-of-personhood) are evaluated before rewards are released.

## 5. Vortyx Bridge

- Lock-and-release model between Robinhood Chain and Ethereum mainnet, verified with validity proofs.
- Rate limits and a guardian pause during the first months of operation.
- One-to-one supply across chains at all times; total supply never exceeds 1,000,000,000 $VRTX.

## 6. Data and privacy

- Only ownership changes, rewards and proofs are written onchain.
- Personal data (email, analytics) stays off-chain and is handled under the privacy policy published on the website.
