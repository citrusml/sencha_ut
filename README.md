# 東京大学薫風流煎茶同好会 Webサイト

https://sencha-ut.com のソースです。[Jekyll](https://jekyllrb.com/)で作られています。テーマは使わず、見た目はすべて `_layouts/` と `assets/css/style.css` で作っています。

## ローカルでのプレビュー

必要なもの: Ruby（Windows は RubyInstaller の「Ruby+Devkit」）と Bundler

```bash
bundle install                          # 初回のみ
bundle exec jekyll serve --livereload   # http://127.0.0.1:4000/ で確認
```

ファイルを保存するとページが自動で更新されます。`_config.yml` を変えたときだけ再起動が必要です。下書き（`_drafts/`）も表示するときは `--drafts` を付けます。

## 最初に一度だけする設定

```bash
git config core.hooksPath .githooks   # コミット前に画像の位置情報などを自動チェック
git config core.quotepath false       # 日本語のファイル名をそのまま表示
```

フックは、コミットしようとしている JPEG / PNG に位置情報・撮影日時などが残っていると、コミットを止めて消し方を表示します（Git に付属の Perl で動きます）。

## 公開のしくみ

`main` ブランチに push（プルリクエストのマージ）すると、GitHub Actions（`.github/workflows/jekyll.yml`）がサイトをビルドして GitHub Pages に公開します。進み具合は GitHub の Actions タブで見られます。

プルリクエストを作ると、同じワークフローがビルドと画像のメタデータ確認だけを行います（公開はしません）。チェックが失敗しているときはマージしないでください。

## フォルダ構成

```
├── _config.yml          # サイト全体の設定（タイトル、メニュー、新歓情報、フォームURL など）
├── _layouts/
│   ├── default.html     # 全ページ共通のヘッダー・フッター
│   ├── page.html        # 通常ページ（about / join）
│   ├── post.html        # 活動記録の記事
│   └── tag_landing.html # タグ別の記事一覧（新歓・駒場祭）
├── _includes/           # 複数のページで使う部品
│   ├── post-card.html   # 記事カード（活動記録一覧・タグ別の一覧）
│   └── tag-chip.html    # タグ1個（リンク先もここで決める）
├── _posts/              # 活動記録の記事（YYYY-MM-DD-英数字.md）
├── _drafts/             # 下書き・記事テンプレート（公開されない）
├── assets/
│   ├── css/style.css    # デザイン
│   ├── js/
│   │   ├── photo-viewer.js  # 写真を押すと大きく表示する（トップ・固定ページ・記事）
│   │   ├── gallery.js       # 活動記録一覧の絞り込みとページ送り
│   │   └── old-url.js       # 404 ページで、古い .html の URL を今の URL へ移す
│   ├── images/
│   │   ├── logos/       # ロゴ・SNSアイコン
│   │   ├── posts/       # 記事ごとの画像
│   │   ├── slide/       # トップページと行事の写真
│   │   └── （直下）      # 固定ページ（about・join・新歓）だけで使う写真
│   └── thumbs/slide/    # トップの「活動内容」に出す軽い写真（images/slide/ の写真を縮小したもの）
├── index.html           # トップページ
├── about.md             # 煎茶道・薫風流について
├── join.md              # 入会案内
├── gallery.html         # 活動記録・行事紹介（記事一覧）
├── shinkan.md           # 新歓の活動記録（/tags/shinkan/）
├── komabasai.md         # 駒場祭の活動記録（/tags/komabasai/）
├── CNAME                # 独自ドメイン sencha-ut.com
└── 28ccdd4363986894571253eb13378c86.txt  # IndexNow の鍵（公開時に Bing などへ更新を知らせる。消さない）
```

## 活動記録の書き方

1. `_drafts/template.md` をコピーして `_posts/YYYY-MM-DD-英数字.md` を作る
2. `title` / `date` / `image` / `tags` を埋めて本文を書く
3. 写真を下の「写真の準備」のとおりに用意し、`image` に `/assets/images/posts/YYYY-MM-DD.jpg` と先頭に `/` を付けて書く

写真を複数枚載せるときは `images:` に並べ、`image` にもその1枚目を書きます（`image` がないと、X などで共有したときに写真が出ません。一覧のカードに出るのも `image` の写真です）。

```yaml
image: "/assets/images/posts/YYYY-MM-DD_1.jpg"
images:
  - "/assets/images/posts/YYYY-MM-DD_1.jpg"
  - "/assets/images/posts/YYYY-MM-DD_2.jpg"
```

よく使うタグ: ご案内、イベント、新歓、駒場祭、お稽古、お手前、本日のお菓子
（`新歓` と `駒場祭` は専用の一覧ページに載ります）

## 写真の準備

記事に限らず、サイトに写真を足すときは必ずこの手順を通します。

**1. 縮小する。** スマホの写真をそのまま置かず、長辺 1800px 程度・1枚数百KB 以下にします。[ImageMagick](https://imagemagick.org/)（Windows は `winget install ImageMagick.ImageMagick`）を使います。HEIC もこのコマンドで JPEG になります。

```bash
magick 元の写真.jpg -auto-orient -resize "1800x1800>" -quality 85 assets/images/posts/YYYY-MM-DD.jpg
```

記事の写真のファイル名は日付にします。同じ日に複数枚あるときは `YYYY-MM-DD_1.jpg`, `_2` のように付けます。

**2. 位置情報などを消す。** `report` で確認し、`(none)` 以外なら `strip` して、もう一度 `report` で `(none)` を確かめます。

```bash
perl tools/strip_metadata.pl report assets/images/posts/YYYY-MM-DD.jpg
perl tools/strip_metadata.pl strip assets/images/posts/YYYY-MM-DD.jpg
```

リポジトリは公開されているので、一度コミットした写真は、あとで消しても履歴から誰でも取り出せます。縮小や編集のあとにもう一度確認してください（書き出しでメタデータが付き直すことがあります）。

**3. トップの「活動内容」の写真だけ、表示用の軽い写真も作る。** ページには `thumbs` の写真を出し、押したときに `images` の同じ名前の写真を大きく出します。作ったら、2 と同じように位置情報などを確認します。

```bash
magick assets/images/slide/写真.jpg -resize "800x800>" -quality 80 assets/thumbs/slide/写真.jpg
```

`index.html` には `/assets/thumbs/slide/写真.jpg` と書きます。写真を差し替えたり消したりするときは、両方のファイルを直します。

## 年度が替わったら直すところ

| 場所 | 直す内容 |
|---|---|
| `_config.yml` の `recruitment` | 新歓情報の見出し（年度）、文面、フォームのボタンの名前 |
| `_config.yml` の `formurl` | 見学希望フォームの URL |
| `join.md` の「サークル情報(26年度)」 | 年度、所属人数、会費など |
| `index.html` と `join.md` | お稽古の曜日と時間（同じ文が2か所にあります） |
