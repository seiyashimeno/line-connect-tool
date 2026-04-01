# 外部アプリ（LIFF保護者LINE登録）セットアップガイド

## 概要

このプロジェクトは、LINE Front-end Framework (LIFF) を使用した保護者LINE登録アプリケーションです。
TypeScript + Vite で実装されており、本番環境対応の構成になっています。

---

## Bolt.new でのセットアップ手順

### ステップ 1: プロジェクトをBolt.newにインポート

1. **Bolt.new** を開く
   - https://bolt.new にアクセス

2. **「Import Repository」または「Upload Files」** を選択
   - このフォルダ全体をアップロード、または
   - GitHubリポジトリをリンク

3. **確認**
   - `package.json` が認識されることを確認

---

### ステップ 2: 環境変数の設定

#### 2-1: `.env.local` ファイル作成

**Bolt.new の Files セクションで新規ファイルを作成:**

```
ファイル名: .env.local
```

**内容をコピー:**

```env
VITE_LIFF_ID=2008500564-k49Of70p
VITE_API_BASE_URL=https://zjaqztpkojrcxlflwvej.supabase.co/functions/v1
VITE_DEBUG=false
```

#### 2-2: 本番環境でのLIFF_ID確認

LINE Developers Console で LIFF_ID を確認：
- https://developers.line.biz/ja/ にログイン
- プロバイダー → チャネル → LIFF
- `VITE_LIFF_ID` に該当する ID をコピー

#### 2-3: テスト用にデバッグモードを有効化（オプション）

開発中のみ：
```env
VITE_DEBUG=true
```

この場合、URL に `?debug=true` を追加するとデバッグボタンが表示されます。

---

### ステップ 3: 依存関係のインストール

**Bolt.new のターミナルで実行:**

```bash
npm install
```

**確認内容:**
- ✅ `node_modules/` ディレクトリが作成される
- ✅ `package-lock.json` が生成される

---

### ステップ 4: 開発サーバーの起動

**Bolt.new のターミナルで実行:**

```bash
npm run dev
```

**期待される出力:**
```
  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

**ブラウザで確認:**
- http://localhost:5173 にアクセス
- ローディング画面（「読み込み中...」）が表示される
- LIFF SDK エラーが表示される場合：**正常です**（LINE アプリ外のため）

---

### ステップ 5: TypeScript 型チェック

**型安全性を確認:**

```bash
npm run type-check
```

**期待：** エラーがなく、コマンドが完了する

---

## デバッグ・開発ガイド

### デバッグボタンを表示させる

開発中、ビューを手動で切り替えたい場合：

```
http://localhost:5173/?debug=true
```

**表示されるボタン:**
- Loading: ローディング画面
- Error: エラー画面
- Confirm: 登録確認画面
- Success: 成功画面

### コンソールログ確認

**logger.ts で管理されています:**

```typescript
// debug: true の時のみ出力される
logger.log('メッセージ');
logger.error('エラー');
```

### ローカル開発での API テスト

```env
VITE_API_BASE_URL=http://localhost:3000/functions/v1
```

ローカル Supabase エミュレータを使う場合はこのように設定。

---

## 本番ビルド・デプロイ

### ステップ 1: 本番ビルド

```bash
npm run build
```

**出力:**
- `dist/` ディレクトリが生成される
- ファイルサイズ: ~30-40KB（最適化済み）

**確認:**
```bash
ls -la dist/
```

出力例：
```
dist/
├── index.html
└── assets/
    ├── main-[hash].js
    └── main-[hash].css
```

### ステップ 2: ビルドの検証（ローカル）

```bash
npm run preview
```

- http://localhost:4173 で本番ビルドを確認
- 動作確認後、デプロイ可能

### ステップ 3: デプロイ先を選択

#### **Vercel へのデプロイ（推奨）**

1. **Vercel アカウント作成**
   - https://vercel.com

2. **Bolt.new から Vercel にデプロイ**
   - Bolt.new 画面の「Deploy」ボタンから
   - または GitHub を経由

3. **環境変数を設定**
   - Vercel ダッシュボード → Settings → Environment Variables
   - 以下を追加：
     ```
     VITE_LIFF_ID = 2008500564-k49Of70p
     VITE_API_BASE_URL = https://zjaqztpkojrcxlflwvej.supabase.co/functions/v1
     VITE_DEBUG = false
     ```

#### **Netlify へのデプロイ**

1. **Netlify アカウント作成**
   - https://netlify.com

2. **`dist/` フォルダをドラッグ＆ドロップ**
   - またはビルドコマンド設定：
     ```
     Build command: npm run build
     Publish directory: dist
     ```

3. **環境変数を設定**
   - Site settings → Build & Deploy → Environment
   - 同じく VITE_* 変数を追加

#### **その他のホスティング**

- GitHub Pages: `npm run build` → `dist/` を gh-pages ブランチに push
- AWS S3 + CloudFront
- Firebase Hosting
- 任意の静的ホスティングサービス

---

## よくあるトラブルと対処法

### ❌ 問題: 「Cannot find module 'vite'」

**原因:** npm install が完了していない

**対処:**
```bash
npm install
```

---

### ❌ 問題: 「VITE_LIFF_ID is not configured」

**原因:** `.env` または `.env.local` が設定されていない

**対処:**
1. `.env.local` ファイルを作成
2. `VITE_LIFF_ID=2008500564-k49Of70p` を追加
3. サーバーを再起動

---

### ❌ 問題: ブラウザに「Cannot find index.html」

**原因:** Vite dev サーバーが正しく起動していない

**対処:**
```bash
npm run dev -- --host 0.0.0.0 --port 5173
```

---

### ❌ 問題: TypeScript エラーが多発

**原因:** tsconfig が読み込まれていない

**対処:**
```bash
npm run type-check
```

エラー内容を確認して修正

---

## ファイル構成

```
外部アプリ/
├── index.html                 # エントリポイント
├── package.json              # 依存関係・スクリプト
├── vite.config.ts            # Vite設定
├── tsconfig.app.json         # TypeScript設定
├── tsconfig.node.json        # ビルドツール設定
├── postcss.config.js         # PostCSS設定
├── tailwind.config.js        # Tailwind設定
├── .env                      # 本番環境変数
├── .env.example              # テンプレート
├── .gitignore
├── README.md
├── SETUP.md                  # このファイル
└── src/
    ├── main.ts              # メインエントリ
    ├── config.ts            # 環境変数管理
    ├── styles/
    │   └── globals.css      # グローバルスタイル
    ├── types/               # 型定義
    │   ├── api.ts
    │   ├── liff.ts
    │   └── config.ts
    ├── api/                 # API通信
    │   ├── client.ts
    │   ├── verify-code.ts
    │   └── register-parent.ts
    ├── liff/                # LIFF統合
    │   ├── manager.ts
    │   └── helpers.ts
    ├── ui/                  # UI・イベント
    │   ├── views.ts
    │   ├── state.ts
    │   └── handlers.ts
    └── utils/               # ユーティリティ
        ├── logger.ts
        └── validation.ts
```

---

## 本番環境チェックリスト

- [ ] `.env.local` に正しい `VITE_LIFF_ID` が設定されている
- [ ] `VITE_DEBUG=false` に設定されている
- [ ] `npm run build` でエラーがない
- [ ] `dist/index.html` が生成されている
- [ ] ローカルで `npm run preview` で動作確認
- [ ] LINE Developers Console で LIFF エンドポイント URL を更新
- [ ] Supabase Edge Functions のデプロイが完了している
- [ ] デプロイ先の環境変数が正しく設定されている
- [ ] LINE アプリで QR コード読み込みテスト完了

---

## サポート・トラブルシューティング

### 公式リソース

- **Vite ドキュメント**: https://vitejs.dev/
- **LINE LIFF**: https://developers.line.biz/ja/docs/liff/
- **Tailwind CSS**: https://tailwindcss.com/docs
- **TypeScript**: https://www.typescriptlang.org/docs/

### Bolt.new でのサポート

- Bolt.new 画面の「Help」から質問
- Terminal でエラーメッセージを確認

---

**セットアップ完了！🎉**

開発を始める準備ができました。不明な点があれば、上記のチェックリストを確認してください。

