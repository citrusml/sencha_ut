# 開発の手引き（第2部：困ったときと、たまにすること）

準備、変更から公開までの流れ、ファイルの場所、記事と写真の手順は [README](../README.md) にあります。コードを書くときの決まりは [CLAUDE.md](../CLAUDE.md) にあります。

この文書には、毎回は使わないことを書きます。公開したのに変わらないとき、チェックや公開が失敗したとき、公開を元に戻すとき、外部のものを更新するとき、AI に作業を頼むときです。全体像と引継ぎは [第1部](1-handover.md)、設定値と経緯は [補遺](3-appendix.md) です。

## 1. 公開した直後に、前の表示が残る

公開から10分ほどは、ブラウザが前に読み込んだファイルを使い回すことがあります（GitHub Pages の設定で、変えられません）。CSS は URL に公開した時刻が付くので、必ず新しいものが読まれます。JS には付けていないので、HTML と JS を一緒に変えたときは、少し待ってから確かめます。

## 2. チェックや公開が失敗したとき

「Actions」タブ、またはプルリクエストのチェックの「Details」から、どの段階で止まったかを見ます。

| 止まった段階 | 原因 | 直し方 |
|---|---|---|
| Check image metadata | 画像に撮影日時や位置情報などが残っている | README の「写真の準備」の 2 を行い、コミットし直す。**位置情報だった場合は、先に [補遺 5](3-appendix.md#5-事故への対応)** |
| Setup Ruby | `Gemfile.lock` に Linux 用の行がない | `bundle lock --add-platform x86_64-linux` |
| Build with Jekyll | 冒頭の `---` で囲んだ部分（front matter）の書き間違い、`{% %}` の閉じ忘れなど | ログに出るファイル名と行を直す。手元の `bundle exec jekyll build` でも同じエラーが出る |
| deploy | GitHub 側の一時的な障害、または公開の設定が外れた | 「Re-run jobs」でやり直す。直らなければ [補遺 1](3-appendix.md#1-現在の設定) の GitHub Pages の値と見比べる |

次の2つは、失敗しても全体は緑のままで、注意の印だけが出ます。公開は終わっているので、急ぎません。

| 段階 | 失敗すると | 直し方 |
|---|---|---|
| Install ImageMagick | カードなどに、縮小版の代わりに元の写真が出る（重くなるだけで、表示は崩れない） | 次の公開で直ることが多い。続くときは「Run workflow」で公開し直す |
| Notify IndexNow | Bing などへの更新の知らせが届かない（`sitemap.xml` からも見つけてもらえる） | 続くときは、`28ccdd4363986894571253eb13378c86.txt` が残っていて、中身が `.github/workflows/jekyll.yml` の `INDEXNOW_KEY` と同じかを見る |

全部緑なのに記事が出ないときは、記事の `date` が未来になっていないかを見ます。未来の日付の記事は、その日を過ぎてからもう一度公開するまで出ません（予約投稿のしくみはありません）。何も変えずに公開し直すには、「Actions」タブ → 「Build and deploy site」 → 「Run workflow」を押します。

フッターの「©」のあとの年も、公開した時点の年が入ります。年が明けたら、同じ「Run workflow」で更新できます。

## 3. 公開を元に戻す

マージしたプルリクエストのページの「Revert」を押すと、その変更を打ち消すプルリクエストができます。それをマージすれば、前の状態で公開し直されます。コマンドで行うなら次のとおりです。

```bash
git revert -m 1 マージコミットのID
```

履歴を書き換える操作（`git push --force` など）は、main では行いません。例外は [補遺 5](3-appendix.md#5-事故への対応) の場合だけです。

## 4. 外部に頼っているものと、その更新

| もの | 指定している場所 | 更新のしかた |
|---|---|---|
| Jekyll とプラグイン | `Gemfile`、`Gemfile.lock` | 下の「Jekyll とプラグインの上げ方」 |
| Ruby | `.github/workflows/jekyll.yml` の `ruby-version` | 手元の Ruby と同じ系列にそろえる |
| GitHub Actions の部品 | 同じファイルの `uses:` の行（`@v7` などの番号） | 番号を上げる |
| Bootstrap | `_layouts/default.html` の CSS と JS の2行 | 版の番号と `integrity` の値を一緒に差し替える（値は Bootstrap の公式サイトに載っている） |
| Google Fonts | `_layouts/default.html` | 書体を変えるときだけ |
| ImageMagick（GitHub 上） | `.github/workflows/jekyll.yml` の「Install ImageMagick」 | 版は指定していない（公開のたびに Ubuntu の標準の版が入る）。縮小のしかたは `_plugins/thumbnail.rb` の `OPTIONS` |

### いつ上げるか

サイトが動いていても、部品は古いままにしません。部品に見つかった弱点（脆弱性）は、新しい版で直されるからです。

- **年に1回、1〜2月に、サイトを直す担当者が Jekyll とプラグインを上げる。** ドメインの更新を確かめる時期（[第1部 4](1-handover.md#4-年間の予定)）と同じにして、新歓で人が来る前に済ませます。
- **部品の脆弱性が知らされたときは、時期を待たずに上げる。** GitHub からの知らせや、部品の公式サイトのお知らせなどで知ったときです。
- そのほか、Actions の実行結果に「deprecated」などの警告が出たとき、ビルドが通らなくなったとき、新しい機能が必要になったときにも上げます。

脆弱性への対応を除いて、行事の前（[第1部 4](1-handover.md#4-年間の予定)）は避けます。

### Jekyll とプラグインの上げ方

`Gemfile` は書き換えず、`Gemfile.lock` だけを変えます。上げる前と後でサイトを組み立てて、出来上がりを比べます。

1. 最新の main からブランチを作る（README の「変更から公開まで」の 1）。
2. 上げる前のサイトを組み立てる。
   ```bash
   bundle exec jekyll build -d ../site-before
   ```
3. 部品を上げる。
   ```bash
   bundle update
   ```
4. `git status` で、変わったのが `Gemfile.lock` だけであることを確かめる。`bundle lock --add-platform x86_64-linux` を行い、`Gemfile.lock` の `PLATFORMS` に `x64-mingw-ucrt` と `x86_64-linux` の両方が残っていることも確かめる。
5. 上げた後のサイトを組み立てて、比べる。
   ```bash
   bundle exec jekyll build -d ../site-after
   ```
   ```bash
   git diff --no-index --stat -I 'style\.css[?]v=' -I '<updated>' ../site-before ../site-after
   ```
   組み立てた時刻の入る行（CSS の URL の番号、`feed.xml` の更新時刻）は比べずに飛ばします。何も表示されなければ、出来上がりは変わっていません。差が出たら、その中身を見て、意図しない変化でないかを確かめます。
6. README の「変更から公開まで」の 4 から先と同じように、プルリクエストを作って公開する。

この手順の「年に1回、1〜2月」は、引き継ぐ人の負担が小さくなるように決めた目安です。会の都合に合わせて変えてかまいません。

## 5. AI（Claude Code）に作業を頼む場合

2026年の変更の多くは、Claude Code に頼んで行っています。そのための準備がリポジトリに入っています。

- `CLAUDE.md`: Claude Code が最初に読む決まり。決まりを変えたら、ここを直します。
- `.claude/skills/add-post/`: 活動記録を1本追加する手順。写真と原文を渡して「活動記録を追加して」と頼むと、プルリクエストの作成まで行います。マージは人が行います。
- プレビューの設定（`.claude/launch.json`）は、パソコンごとに違うのでリポジトリに入れていません。書き方は [補遺 7](3-appendix.md#7-claude-code-のプレビュー設定)。

GitHub CLI（`gh`）のログインに `workflow` の権限がないと、`.github/workflows/` を変えるプルリクエストを `gh` からマージできません。そのときは GitHub の画面の「Merge pull request」でマージします。

AI に頼んだ場合も、公開する前にプレビューで見た目を確かめ、プルリクエストの差分で活動記録の本文が原文のままであることを確かめます。
