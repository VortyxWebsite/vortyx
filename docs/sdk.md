# Vortyx SDK

> Status: **private preview.** The packages below are not yet published to public registries. The API surface described here is the planned design and may change before general availability. Studios can request early access through the website or [@vortyxhq](https://x.com/vortyxhq).

## Packages

| Platform | Package | Status |
|---|---|---|
| Web / Node.js | `@vortyx/sdk` | Private preview |
| Unity (2021.3+) | `com.vortyx.sdk` | Private preview |
| Unreal Engine 5 | `VortyxSDK` plugin | Private beta |
| Godot 4 | Community plugin | Planned |

## Quickstart (web)

```bash
npm install @vortyx/sdk
```

```ts
import { Vortyx } from "@vortyx/sdk";

const vx = new Vortyx({
  gameId: process.env.VORTYX_GAME_ID,
  apiKey: process.env.VORTYX_API_KEY, // server-side only
  network: "robinhood-testnet",
});

// 1. Sign the player in (creates an embedded wallet on first login)
const player = await vx.login();

// 2. Read their inventory across every Vortyx game
const items = await player.inventory();

// 3. Reward a completed quest
await vx.quests.complete("first-win", { player: player.id });
```

## Quickstart (Unity)

```csharp
using Vortyx;

public class GameBootstrap : MonoBehaviour
{
    async void Start()
    {
        var vx = new VortyxClient(gameId: "YOUR_GAME_ID", network: Network.RobinhoodTestnet);
        var player = await vx.LoginAsync();
        var items = await player.GetInventoryAsync();
        Debug.Log($"Welcome {player.Id}, you own {items.Count} items");
    }
}
```

## Authentication

- API keys are created in the developer console and sent as `Authorization: Bearer <key>`.
- Test keys (`vtx_test_…`) work only on testnet; live keys (`vtx_live_…`) work on mainnet.
- **Never embed a live key in a game client.** Call the API from your backend.

## REST API (planned)

| Method | Endpoint | Scope | Description |
|---|---|---|---|
| GET | `/v1/worlds` | `worlds:read` | List worlds registered to your game |
| GET | `/v1/players/{id}` | `players:read` | Player profile and wallet address |
| GET | `/v1/players/{id}/items` | `items:read` | Items owned by a player |
| POST | `/v1/items/mint` | `items:write` | Mint an item to a player |
| POST | `/v1/quests/{id}/complete` | `quests:write` | Complete a quest and release rewards |
| POST | `/v1/shards` | `shards:write` | Open a Shardchain session for a match |

## Webhooks (planned)

| Event | Fired when |
|---|---|
| `player.created` | A player signs in for the first time |
| `item.transferred` | An item changes owner |
| `quest.completed` | A quest is completed and rewards are released |
| `shard.settled` | A Shardchain session is settled on Robinhood Chain |

All webhooks are signed with HMAC-SHA256.

## Errors and limits

| Status | Meaning |
|---|---|
| 401 | Missing, invalid or revoked API key |
| 403 | Key lacks the required scope |
| 429 | Rate limit exceeded; retry after the given delay |
| 5xx | Temporary server error; retry with exponential backoff |

| Plan | Requests / minute | Shard sessions / day | Price |
|---|---|---|---|
| Indie | 600 | 1,000 | Free (up to 10,000 monthly players) |
| Studio | 3,000 | 50,000 | 2% of primary sales |
| Enterprise | Custom | Custom | Custom |
