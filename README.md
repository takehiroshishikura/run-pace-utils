# run-pace-utils

Small, dependency-free TypeScript utilities for running pace calculations,
extracted from the development of [Runner's Base](https://run-base.jp), a
running training and community app in Japan.

## Features

- Pace ↔ speed conversion (`paceToSpeedKmh`, `speedKmhToPace`, `paceToSpeedMs`)
- Race-time prediction with the Riegel formula (`predictRaceTime`)
- Split tables with even or negative-split strategies (`buildSplits`)
- Time and pace formatting (`formatTime`, `formatPace`)

## Install

```sh
npm install run-pace-utils
```

## Usage

```ts
import { predictRaceTime, buildSplits, formatTime, formatPace } from "run-pace-utils";

// Predict a marathon time from a 10 km personal best of 40:00
const marathon = predictRaceTime(2400, 10, 42.195);
console.log(formatTime(marathon)); // ~2:57:xx

// Even splits for a 3-hour marathon
for (const split of buildSplits(42.195, 10800)) {
  console.log(split.km, formatPace(split.splitSec), formatTime(split.cumulativeSec));
}
```

## Development

```sh
npm run build
npm test
```

## License

MIT — see [LICENSE](./LICENSE).

---

ランニングのペース計算のための、小さな TypeScript ユーティリティ集です。
Runner's Base（ランナー向けトレーニング／コミュニティアプリ）の開発から
切り出して公開しました。ペースと速度の変換、Riegel 式によるレースタイム
予測、スプリット表の生成などを含みます。
