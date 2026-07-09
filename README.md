# ぽちぽち勇者と宝箱の森

スマホブラウザ向けのテキストRPG MVPです。街を拠点に森を探索し、敵との自動解決バトル、経験値・ゴールド獲得、宝箱ドロップ、ランダム装備、宿屋、localStorageセーブを遊べます。

## 起動方法

```bash
npm install
npm run dev
```

表示されたローカルURLをスマホまたはPCブラウザで開きます。

本番用に確認する場合:

```bash
npm run build
npm run preview
```

## 主要ファイル

- `src/App.tsx`: 画面の出し分けと操作ボタンの定義
- `src/game/types.ts`: GameState、Player、Enemy、Equipmentなどの型定義。将来の保存形式変更に備えて`meta.version`を持ちます。
- `src/game/reducer.ts`: useReducerで扱うゲーム進行の中心処理
- `src/game/battle.ts`: ダメージ計算、逃走判定、装備込みステータス計算、自動戦闘解決
- `src/game/equipment.ts`: レアリティ抽選とランダム装備生成
- `src/game/level.ts`: 経験値加算とレベルアップ処理
- `src/game/storage.ts`: localStorageへのセーブ、ロード、削除
- `src/data/enemies.ts`: 初期敵データ
- `src/data/equipmentNames.ts`: 装備名と接頭辞
- `src/components/`: ステータス、本文ウィンドウ、ボタン、戦闘、装備一覧
- `src/styles.css`: スマホ縦画面向けのレトロRPG風CSS
- `public/`: 将来のPWA化で`manifest.json`やアイコンを追加する場所

## 戦闘フロー

森で敵に遭遇すると、敵名・HP・攻撃・防御・宝箱率が表示されます。

- `戦う`: 勝敗が決まるまで内部で自動計算し、戦闘結果画面へ進みます。
- `逃げる`: 70%で成功します。失敗時は敵の先制ダメージを受け、もう一度選択できます。

戦闘結果画面では、勝敗、ターン数、与えた合計ダメージ、受けた合計ダメージ、報酬、レベルアップ、宝箱の内容を表示します。

## 開発方針

当面はスマホブラウザ版βとして完成度を高めます。

- App Store / Google Play対応はまだ行わない
- 画面サイズ、タップ操作、縦幅、localStorage保存を優先する
- PWA化は後から`public/manifest.json`とアイコンを追加する
- バックエンド化に備え、保存データは`GameState.meta.version`で世代管理できるようにする
- 課金、ランキング、非同期PvPはまだ実装しない
