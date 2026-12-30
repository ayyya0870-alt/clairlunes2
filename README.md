# Clairlune — のんびり3D街あるき Webアプリ

カリフォルニアのオールドサクラメント風のレトロな街「Clairlune（クレールリュヌ）」を歩き回れる3D Webアプリです。

## 起動方法
```bash
npm install
npm run dev
```

## フォルダ構成
- `index.html` — エントリーHTML
- `src/` — Vite + ESM モジュール構成
  - `main.js` — レンダラー・シーン・アニメーションループのエントリーポイント
  - `assets.js` — `GLTFLoader`（Kenney `.glb`）＆ `RGBELoader` + `PMREMGenerator`（Poly Haven `.hdr`）ローダー
  - `postprocessing.js` — `pmndrs/postprocessing` による Bloom（街灯・窓の温かい発光）＆ SSAO（建物の角の立体影）＆ ACES Filmic トーンマッピング
  - `town.js` — Clairlune の街並み（中央交差点・喫茶ロンド・商店街・公園・CINEMA・住宅地・警察署・川とレンガトンネル）
  - `interior.js` — 二階建て純喫茶「喫茶ロンド」1F・2F 内装シーン
  - `characters.js` / `player.js` — 主人公・住人3Dモデルと移動・衝突・アニメーション制御
  - `npcs.js` — Yuka.js による自律散歩NPC
  - `textures.js` — プロシージャルテクスチャ＆法線マップ生成
  - `audio.js` — Web Audio API レトロ効果音＆環境BGM
  - `ui.js` / `state.js` / `style.css` — NippleJS ジョイスティック、吹き出し会話、ワープ付き案内マップ、時間帯切替
- `public/models/` — Kenney CC0 3Dモデル（City Kit Commercial / Suburban / Roads, Nature Kit, Retro Urban Kit, Furniture Kit）
- `public/hdri/` — Poly Haven CC0 環境マップ（`day.hdr`, `sunset.hdr`, `night.hdr`）

## クレジット（CC0 / MIT）
- 3D Models: [Kenney](https://kenney.nl/) (CC0)
- HDRI Environment Maps: [Poly Haven](https://polyhaven.com/) (CC0) — `kloofendal_48d_partly_cloudy_puresky`, `golden_bay`, `rogland_clear_night`
- Stylized Water: [LeanEntropy/cozywater](https://github.com/LeanEntropy/cozywater) (MIT)
- Toon Foliage, Grass & Sky Shaders: [nicksonthc/ghibli-threejs](https://github.com/nicksonthc/ghibli-threejs) (MIT)
