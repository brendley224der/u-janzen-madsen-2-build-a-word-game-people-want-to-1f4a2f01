# Letter Market

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/brendley224der/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/brendley224der/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Letter Market** — buy letters, sell words. A small word game with a market twist: each of 5 days you buy letters from a daily market, spell words from your satchel, and sell them for more than you paid. One letter a day is hot and sells for double; two are bargains at half price. Unsold letters spoil when the day closes. Reach 150 coins by the end of day 5 to take the market crown.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. No install, no network — plain static files under `game/`.

## How it plays

1. **Buy** — click a market letter to buy it into your satchel (or shift-click a satchel letter to return it for half back).
2. **Spell** — click satchel letters, or just type, to spell a word in the tray. The tray shows what it will sell for, live.
3. **Sell** — a word pays its letters' values plus 5 coins per letter past the third. Hot letters pay double.
4. **Close the day** — a fresh market opens the next day; unsold letters spoil.
5. **Win** — reach 150 coins after day 5.

---

<sub>Entered on [make.fun](https://make.fun/?ref=amsc6jjj&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
