# 東京大学薫風流煎茶同好会 Webサイト

https://sencha-ut.com のソースです。[Jekyll](https://jekyllrb.com/)で作られています。テーマは使わず、見た目はすべて `_layouts/` と `assets/css/style.css` で作っています。

サイトを引き継いだ人は、先に [引継ぎ書](docs/1-handover.md) を読んでください（管理しているもの、年間の予定、引継ぎの手順、ブラウザだけでできる文章の修正と年度の更新）。

この README には、サイトを直す人が最初に一度と毎回使うもの（準備、変更から公開まで、ファイルの場所、記事と写真）を書いています。失敗したとき、元に戻すとき、外部のものを更新するときは [開発の手引き](docs/2-developer.md) を見てください。コードの決まりは [CLAUDE.md](CLAUDE.md) にあります（AI 向けの文書ですが、人が直すときも同じ決まりです）。

## 準備（最初に一度だけ）

**1. 道具を入れる。**

| 作業 | 必要なもの |
|---|---|
| 写真の追加、記事の投稿 | Git、ImageMagick |
| 手元でのプレビュー、デザインの変更 | 上に加えて Ruby 4.0 系（Bundler は Ruby に付属） |
| プルリクエストをコマンドで作る（なくてもよい） | GitHub CLI（`gh`） |

写真の位置情報などを消すツール（`tools/strip_metadata.pl`）は、Git に付属の Perl で動きます。別に入れるものはありません。

Windows の場合:

```bash
winget install Git.Git
```

```bash
winget install ImageMagick.ImageMagick
```

Ruby は [RubyInstaller](https://rubyinstaller.org/downloads/) から「Ruby+Devkit」の 4.0 系（x64）を入れます。

Mac の場合は、Homebrew で `ruby` と `imagemagick` を入れます（Git と Perl は最初から入っています）。

**2. リポジトリを手元に取り出す。**

```bash
git clone https://github.com/citrusml/sencha_ut.git
```

**3. 取り出したフォルダの中で、一度だけ設定する。**

```bash
git config core.hooksPath .githooks   # コミット前に画像の位置情報などを自動チェック
git config core.quotepath false       # 日本語のファイル名をそのまま表示
```

フックは、コミットしようとしている JPEG / PNG に位置情報・撮影日時などが残っていると、コミットを止めて消し方を表示します。

**4. プレビューを開く。** 下の「ローカルでのプレビュー」を行い、http://127.0.0.1:4000/ にサイトが出れば準備は終わりです。

Mac で `bundle install` をすると、`Gemfile.lock` に Mac 用の行が増えます。Windows 用（`x64-mingw-ucrt`）と Linux 用（`x86_64-linux`）の行が残っていれば、そのままコミットしてかまいません。

## ローカルでのプレビュー

```bash
bundle install                          # 初回のみ
bundle exec jekyll serve --livereload   # http://127.0.0.1:4000/ で確認
```

ファイルを保存するとページが自動で更新されます。`_config.yml` か `_plugins/` を変えたときだけ再起動が必要です。下書き（`_drafts/`）も表示するときは `--drafts` を付けます。

ImageMagick はプレビューでも使います（カードなどに出す写真の縮小版を作る）。入っていないと警告が出て、縮小版の代わりに元の写真が表示されます。

## 変更から公開まで

`main` ブランチに入った変更は、GitHub Actions（`.github/workflows/jekyll.yml`）がサイトをビルドして GitHub Pages に公開します。main へは、必ずプルリクエストを通して入れます（main に直接 push することもできてしまいますが、チェックを通すためです）。

1. 最新の main から作業用のブランチを作る。記事なら `post-YYYY-MM-DD` という名前にしています。
   ```bash
   git fetch origin
   git switch -c ブランチ名 origin/main
   ```
2. ファイルを直し、プレビューで確かめる。
3. `bundle exec jekyll build` がエラーなしで終わることを確かめる。
4. コミットする。メッセージは日本語で、何を変えたかを書く。画像が入っていると、フックがメタデータの有無を確かめる（止められたら、表示された方法で消す。`--no-verify` で飛ばさない）。
5. push して、main 向けのプルリクエストを作る。
6. プルリクエストのチェック（Build and deploy site / build）が緑になるのを待つ。チェックはビルドと画像のメタデータ確認だけで、公開はしません。**赤いときはマージしない**（直し方は [開発の手引き 2](docs/2-developer.md#2-チェックや公開が失敗したとき)）。
7. マージする。GitHub の「Actions」タブで build と deploy が両方緑になったら、https://sencha-ut.com を開いて確かめる（すぐに変わらないときは [開発の手引き 1](docs/2-developer.md#1-公開した直後に前の表示が残る)）。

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
├── _plugins/
│   └── thumbnail.rb     # カードなどに小さく出す写真の縮小版を、ビルドのときに自動で作る
├── _posts/              # 活動記録の記事（YYYY-MM-DD-英数字.md）
├── _drafts/             # 下書き・記事テンプレート（公開されない）
├── docs/                # 引継ぎ書・開発の手引き・補遺（サイトには出ない）
├── assets/
│   ├── css/style.css    # デザイン
│   ├── js/
│   │   ├── photo-viewer.js  # 写真を押すと大きく表示する（トップ・固定ページ・記事）
│   │   ├── gallery.js       # 活動記録一覧の絞り込みとページ送り
│   │   └── old-url.js       # 404 ページで、古い .html の URL を今の URL へ移す
│   └── images/
│       ├── logos/       # ロゴ・SNSアイコン
│       ├── posts/       # 記事ごとの画像
│       ├── slide/       # トップページと行事の写真
│       └── （直下）      # 固定ページ（about・join・新歓）だけで使う写真
├── index.html           # トップページ
├── about.md             # 煎茶道・薫風流について
├── join.md              # 入会案内
├── gallery.html         # 活動記録・行事紹介（記事一覧）
├── shinkan.md           # 新歓の活動記録（/tags/shinkan/）
├── komabasai.md         # 駒場祭の活動記録（/tags/komabasai/）
├── CNAME                # 独自ドメイン sencha-ut.com
└── 28ccdd4363986894571253eb13378c86.txt  # IndexNow の鍵（公開時に Bing などへ更新を知らせる。消さない）
```

## どこを直すか

上のフォルダ構成からは分かりにくいものです。

| したいこと | 直す場所 |
|---|---|
| SNS のリンク | `_layouts/default.html` のフッターと、`_config.yml` の `social.links`（検索エンジン向け） |
| 検索結果に出る説明文 | 各ページの冒頭の `description`。サイト全体のものは `_config.yml` |
| X などで共有したときの画像 | 各ページの冒頭の `image` |
| 色、書体 | `assets/css/style.css` の冒頭の変数 |
| トップページの「活動内容」 | `index.html` |
| トップのいちばん上の写真と、重ねた文字「そうだ お茶を 飲もう。」 | 画面では、文字のない写真 `assets/images/slide/slide01-notext.jpg` に、`index.html` の文字を重ねている。X などで共有したときのカードには、同じ文字を写真に入れた `slide01.jpg` を使う。文字か写真を変えるときは、両方を作り直す |
| 団体の設立年、活動場所（検索エンジン向け。いまは空欄） | `_config.yml` の `organization` |
| 年度が替わったときの新歓情報、見学フォーム、会費など | [引継ぎ書 5](docs/1-handover.md#年度が替わったら直すところ) の表 |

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

**1. 縮小する。** スマホの写真をそのまま置かず、長辺 1800px 程度・1枚数百KB 以下にします。[ImageMagick](https://imagemagick.org/)（入れ方は上の「準備」）を使います。HEIC もこのコマンドで JPEG になります。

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

活動記録のカードやトップの「活動内容」に小さく出す写真は、ビルドのときに軽い縮小版が自動で作られます。縮小版を自分で用意する必要はなく、写真を差し替えれば縮小版も替わります。ImageMagick が入っていないパソコンでは、プレビューに警告が出て、縮小版の代わりに元の写真が表示されます。
