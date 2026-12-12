# $VRTX Tokenomics

> Status: **planned design, pre-launch.** Final parameters will be confirmed in this file before token generation. Any change will be recorded in [CHANGELOG.md](../CHANGELOG.md).

## Overview

| Property | Value |
|---|---|
| Name | Vortyx |
| Ticker | $VRTX |
| Network | Robinhood Chain (Ethereum Layer 2) |
| Standard | ERC-20 |
| Decimals | 18 |
| Total supply | 1,000,000,000 $VRTX |
| Mint function | None after generation (fixed supply) |
| Launch | With the 5th post on [@vortyxhq](https://x.com/vortyxhq) |
| Contract address | **To be announced** in this repository and on [@vortyxhq](https://x.com/vortyxhq) |

## Allocation

| Bucket | Share | Tokens | Purpose |
|---|---:|---:|---|
| Community & quests | 34% | 340,000,000 | Quest rewards, play incentives, community campaigns |
| Ecosystem grants | 20% | 200,000,000 | Builder Grants, Studio Accelerator, Creator Fund, research |
| Core contributors | 18% | 180,000,000 | Current and future team members |
| Strategic investors | 16% | 160,000,000 | Partners who fund development and growth |
| Treasury | 8% | 80,000,000 | Long-term operations, audits, legal, reserves |
| Liquidity | 4% | 40,000,000 | Market liquidity at launch |
| **Total** | **100%** | **1,000,000,000** | |

## Vesting

| Bucket | Unlocked at launch | Cliff | Vesting after cliff |
|---|---:|---|---|
| Community & quests | 5% | None | Distributed through programmes over 48 months |
| Ecosystem grants | 0% | None | Released per approved grant cohort |
| Core contributors | 0% | 12 months | Linear monthly over 36 months |
| Strategic investors | 0% | 12 months | Linear monthly over 24 months |
| Treasury | 0% | None | Governance-controlled; spent only via approved VIPs |
| Liquidity | 100% | None | Paired for market liquidity at launch |

Team and investor tokens are locked in vesting contracts whose addresses will be published here at launch, so anyone can verify them onchain.

## Utility

### 1. Staking and security
Shardchain operators must stake $VRTX. Operators that misbehave (submit invalid state or go offline during a session) lose part of their stake. Holders can delegate to operators and share their rewards.

### 2. Blockspace
Studios pay for Shardchain sessions in $VRTX. Players never pay gas during gameplay; the studio or the Vortyx paymaster covers it.

### 3. Fee flows
Protocol fees from Shardchain sessions, the marketplace and the bridge are split as follows (initial parameters, adjustable by governance):

```mermaid
flowchart LR
    F[Protocol fees] --> S[50% stakers]
    F --> T[30% community treasury]
    F --> B[20% buy-back for quest rewards]
```

### 4. Governance
Staked $VRTX carries voting power on Vortyx Improvement Proposals, including fee splits, grant budgets and protocol upgrades.

## Emission policy

- There is **no inflation**: rewards come from the fixed community allocation and from protocol fees.
- Quest rewards are budgeted per season and published in advance.
- Unused seasonal budgets roll back into the community pool.

## Transparency commitments

- Contract and vesting addresses published in this repository before trading opens.
- A quarterly treasury report covering balances, spending and grant payments.
- Every grant above $10,000 published with milestones and payment status.

*Not financial advice. Token parameters describe plans and may change before launch.*
