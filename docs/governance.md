# Governance

Vortyx starts with a small core team making day-to-day decisions and hands more control to $VRTX holders as the network grows. This page explains how decisions get made at each stage.

## Who decides what, today

| Area | Decided by |
|---|---|
| Website, docs, brand | Core team |
| Token parameters before launch | Core team, published in [tokenomics.md](tokenomics.md) before token generation |
| Treasury spending | Core team multisig, reported quarterly |
| Grants | Grants committee, reported quarterly |

## Vortyx Improvement Proposals (VIPs)

Once staking is live, holders can propose changes through VIPs.

1. **Draft.** Open a GitHub issue titled `VIP: <short title>` describing the problem, the change and its cost.
2. **Discussion.** At least 7 days of public discussion.
3. **Vote.** 5 days of voting weighted by staked $VRTX. A proposal needs a 4% quorum and a simple majority.
4. **Timelock.** 48 hours between approval and execution, so anyone who disagrees has time to react.
5. **Execution.** By the multisig at first, then by onchain execution once that has been audited.

## What a VIP can change

- Fee splits between stakers, treasury and buy-backs
- Grant budgets for each cohort
- Quest reward budgets for each season
- Contract upgrades and new Shardchain parameters

## What a VIP cannot change

- The total supply of 1,000,000,000 $VRTX
- Vesting schedules already locked onchain

## Emergency actions

If a contract is being exploited, the multisig may pause it. Any pause has to be explained publicly within 24 hours and confirmed by a VIP within 14 days, or it is lifted.

## Transparency

- Multisig addresses and signers' public handles will be listed here once deployed.
- Treasury reports are published every quarter in this repository.
