# Vortyx Lightpaper

**Version 0.9 · December 2026**

> This is a living document. It will evolve as the community ratifies new proposals. Material changes are recorded in [CHANGELOG.md](../CHANGELOG.md).

## Contents

1. [Abstract](#1-abstract)
2. [The problem](#2-the-problem)
3. [Design principles](#3-design-principles)
4. [The Vortyx stack](#4-the-vortyx-stack)
5. [The $VRTX token](#5-the-vrtx-token)
6. [Governance](#6-governance)
7. [Sustainability of the economy](#7-sustainability-of-the-economy)
8. [Risks and mitigations](#8-risks-and-mitigations)
9. [Conclusion](#9-conclusion)

---

## 1. Abstract

Vortyx is an open network for games in which players own what they earn, creators keep what they build, and studios share a single, growing audience.

The network combines real-time execution infrastructure (**Shardchains**), a cross-engine developer kit (**Vortyx SDK**), consumer applications (**Nexion**) and a growth programme (**Origin**). The **$VRTX** token, launching on Robinhood Chain, secures the network, pays for blockspace and gives holders a voice in how the network evolves.

## 2. The problem

**Ownership ends at the server.** Digital items are tied to individual titles and companies. When a game shuts down or a player is banned, everything they invested disappears.

**Audiences are rented, not shared.** Every new studio buys every player from scratch through paid acquisition, and players start from zero in every new game.

**Creators are left out.** Modders, map makers and artists who extend games rarely share in the value they create.

**First-generation Web3 games got the trade-offs wrong.** They delivered ownership, but at the cost of speed, affordability and fun: wallets before gameplay, gas fees on every action and economies that depended on new buyers.

## 3. Design principles

1. **Fun first.** Ownership enhances a good game; it never replaces one.
2. **Invisible infrastructure.** Players should not need to know what a wallet or gas fee is to play.
3. **Real-time by default.** In-game actions must feel instant and cost nothing to the player.
4. **Portable by design.** Identity, items and reputation follow the player across games.
5. **Aligned incentives.** Players, creators, studios and holders benefit from the same outcome: more people playing more good games.
6. **Progressive decentralisation.** Control moves to the community as the network matures and its safety is proven.

## 4. The Vortyx stack

### 4.1 Forge Labs — infrastructure

- **Shardchains:** short-lived execution environments created for a single match, raid or session. Actions inside a shard are confirmed instantly and at zero cost to the player. At the end of the session the final state is compressed into one proof and settled on Robinhood Chain. See [architecture.md](architecture.md).
- **Vortyx SDK:** native packages for Unity, Unreal Engine and the web that expose identity, inventory, quests, marketplace and analytics through simple, high-level APIs. See [sdk.md](sdk.md).
- **Mod Kit:** sanctioned sandboxes in which players remix maps, items and rules, with royalties for original creators enforced by the protocol.
- **Vortyx Bridge:** moves $VRTX and items between Robinhood Chain and Ethereum mainnet using validity proofs rather than a trusted committee.

### 4.2 Nexion — player applications

- **Quest Hub:** discover games and earn rewards for meaningful, server-verified play.
- **Arena Tactics:** a competitive strategy title that demonstrates Shardchain performance.
- **Vortyx Wallet:** a gaming-first wallet for items, tokens and achievements.
- **Vortyx Market:** one marketplace for items from every game in the network.
- **Creator Hall:** a platform to launch, fund and publish games built by independent teams.

### 4.3 Origin — growth

Builder Grants, a Studio Accelerator, a Creator Fund and Research Grants, funded from the ecosystem allocation and approved by governance.

## 5. The $VRTX token

$VRTX has a fixed supply of **1,000,000,000** tokens and launches on **Robinhood Chain**, an Ethereum Layer 2 designed for tokenised assets.

| Function | Description |
|---|---|
| Security | Staked $VRTX secures Shardchain operators; misbehaviour is penalised. |
| Blockspace | Shardchain sessions and bridge transfers are paid in $VRTX. |
| Value accrual | A fixed share of protocol fees flows to stakers and the community treasury. |
| Governance | Holders vote on upgrades, grant budgets and economic parameters. |

Allocation, vesting and fee flows are described in [tokenomics.md](tokenomics.md).

## 6. Governance

Any holder above a modest threshold may submit a **Vortyx Improvement Proposal (VIP)**.

1. **Discussion:** 7 days of open discussion in the community forum.
2. **Vote:** 5 days of onchain voting weighted by staked $VRTX.
3. **Timelock:** approved proposals wait 48 hours before execution.
4. **Execution:** through a time-locked multisig during the early network, moving to fully onchain execution as governance matures.

Emergency actions (pausing a contract after an exploit) are limited in scope and must be ratified by a governance vote within 14 days.

## 7. Sustainability of the economy

Vortyx is designed so that the network earns from real activity rather than from new token buyers:

- Studios pay for Shardchain blockspace in proportion to how much their games are played.
- Marketplaces and the bridge charge small protocol fees.
- Rewards for players are funded from a fixed, pre-allocated community pool and from protocol revenue, not from open-ended inflation.
- Grants are milestone-based, so ecosystem funds are only released for delivered work.

## 8. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Smart contract vulnerabilities | Independent audits, open-source code, bug bounty, staged rollout with limits |
| Bridge exploits | Validity proofs, rate limits and a guardian pause during the early period |
| Reward farming by bots | Server-side verification, behavioural signals, optional proof-of-personhood |
| Concentration of voting power | Vesting schedules, delegation and quorum requirements |
| Regulatory change | Utility-first token design and jurisdiction-aware access to token features |
| Studio adoption | Free Indie tier, grants and hands-on integration support |

## 9. Conclusion

Games are where hundreds of millions of people already spend their time, effort and money. Vortyx exists to make sure that what players build in those worlds is truly theirs, and that everyone who makes a game better shares in its success.

*This lightpaper is not an offer to sell or a solicitation to buy any token. See the disclaimer in the [README](../README.md#disclaimer).*
