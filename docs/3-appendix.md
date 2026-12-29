# 補遺（第3部：必要になったときに読む）

[第1部](1-handover.md) と [第2部](2-developer.md) から参照される、詳細な情報です。

1. [現在の設定](#1-現在の設定)
2. [そう決めた理由](#2-そう決めた理由)
3. [しないと決めたこと](#3-しないと決めたこと)
4. [進行中と予定](#4-進行中と予定)
5. [事故への対応](#5-事故への対応)
6. [リポジトリの所有を会に移す](#6-リポジトリの所有を会に移す)
7. [Claude Code のプレビュー設定](#7-claude-code-のプレビュー設定)
8. [サイトを閉じるとき](#8-サイトを閉じるとき)
9. [この文書の保ち方](#9-この文書の保ち方)
10. [参考にした考え方](#10-参考にした考え方)

## 1. 現在の設定

2026-12-29 に確かめた値です。設定を変えたら、ここも直します。

**ドメイン**

| 項目 | 値 |
|---|---|
| 登録している会社 | お名前.com（GMO インターネットグループ） |
| 登録日と期限 | 2026-03-08 に登録。期限は 2027-03-08 |
| DNS の置き場所 | お名前.com（ネームサーバーは `01.dnsv.jp`〜`04.dnsv.jp`） |
| `sencha-ut.com` の A レコード | `185.199.108.153` `185.199.109.153` `185.199.110.153` `185.199.111.153`（GitHub Pages） |
| `www.sencha-ut.com` の CNAME レコード | `citrusml.github.io` |
| TXT レコード | `google-site-verification=…`（Google Search Console の所有確認。Bing Webmaster Tools も Search Console から取り込んで確認しているので、消すと両方の確認が外れるおそれがある） |

期限は、お名前.com の管理画面か、whois 検索（「sencha-ut.com whois」で探せます）で確かめられます。

**GitHub**

| 項目 | 値 |
|---|---|
| リポジトリ | `citrusml/sencha_ut`。公開。所有者は個人アカウント `citrusml` |
| main ブランチの保護 | なし（直接 push もできる） |
| Settings → Pages → Source | GitHub Actions |
| Settings → Pages → Custom domain | `sencha-ut.com` |
| Settings → Pages → Enforce HTTPS | オン。証明書は GitHub が自動で更新する（`sencha-ut.com` と `www.sencha-ut.com`） |
| IndexNow の鍵 | `28ccdd4363986894571253eb13378c86`。リポジトリ直下の同じ名前の `.txt` と、`.github/workflows/jekyll.yml` の `INDEXNOW_KEY` に同じ値を書く。公開してよいもので、期限はない |

**版**

| もの | 版 |
|---|---|
| Ruby | 4.0 系 |
| Bundler | 4.0.3 |
| Jekyll | 4.4.1 |
| jekyll-feed / jekyll-seo-tag / jekyll-sitemap | 0.17.0 / 2.8.0 / 1.4.0 |
| Bootstrap（CDN） | 5.3.8 |
| ImageMagick | 手元は 7 系。GitHub 上は指定なし（Ubuntu の標準の版） |

**URL の形**

| ページ | URL |
|---|---|
| 固定ページ | `/about/` `/gallery/` `/join/` |
| 記事 | `/YYYY/MM/DD/スラッグ/` |
| タグ別の一覧 | `/tags/shinkan/` `/tags/komabasai/` |
| 自動で作られるもの | `/feed.xml` `/sitemap.xml`、写真の縮小版 `/assets/thumbs/…` |
| 2026-12-07 より前の形 | 固定ページは `/about.html`（`/about` でも開けた）、記事は `/YYYY/MM/DD/スラッグ.html`。開くと 404 ページから今の URL へ移る（`assets/js/old-url.js`） |

URL の形は `_config.yml` の `permalink` の1行で決まっています。

## 2. そう決めた理由

| 決めたこと | 理由 | 記録 |
|---|---|---|
| サイトの組み立てを GitHub Actions で行う | GitHub の標準の組み立ては Jekyll 3.10 で、手元（4.4）と結果が違ってしまう。Actions なら `Gemfile.lock` どおりの版になり、手元と本番が同じになる | [#17](https://github.com/citrusml/sencha_ut/pull/17) |
| テーマを使わない | 以前入っていた標準テーマ（minima）は実際には使われておらず、不要なファイルの公開と、ビルドのたびの警告の原因になっていた | [#22](https://github.com/citrusml/sencha_ut/pull/22) |
| 写真のメタデータを、コミット前（フック）と GitHub 上（チェック）の2か所で確かめる | 公開リポジトリなので、一度入った位置情報は履歴から取り出せる。フックを設定していないパソコンから push された場合に備えて、GitHub 上でも確かめる | [#8](https://github.com/citrusml/sencha_ut/pull/8)、[#17](https://github.com/citrusml/sencha_ut/pull/17) |
| メタデータを消すツールを Perl で書いた | Git に付属の Perl で動くので、別のソフトを入れなくてよい | README |
| `_config.yml` に `timezone: Asia/Tokyo` を書く | 書かないと公開時の組み立てが UTC になり、当日の朝9時より前に公開した記事が「未来の記事」として出ない | [#23](https://github.com/citrusml/sencha_ut/pull/23) |
| `Gemfile` に `tzinfo` と `tzinfo-data` を入れる | Windows にはタイムゾーンのデータがなく、上の `timezone` が使えないため | [#23](https://github.com/citrusml/sencha_ut/pull/23) |
| 写真が複数枚の記事でも `image` に1枚目を書く | `image` がないと、X などで共有したときのカードに写真が出ない | [#23](https://github.com/citrusml/sencha_ut/pull/23) |
| `.gitattributes` で改行をそろえる | Windows と Mac で差分が出ないようにする。フックは LF でないと動かない | [#8](https://github.com/citrusml/sencha_ut/pull/8) |
| 公開のたびに IndexNow で Bing などへ更新を知らせる | Bing Webmaster Tools で「IndexNow が採用されていません」と指摘された。Bing の索引は Copilot や ChatGPT の検索にも使われる。鍵の値は `.github/workflows/jekyll.yml` の `INDEXNOW_KEY` と同じでなければならない | [#29](https://github.com/citrusml/sencha_ut/pull/29) |
| URL を末尾 `/` の形にそろえる | `/about`・`/about.html`・`/tags/shinkan/` の3種類が混ざっていた。古い URL の転送はプラグインを足さず、404 ページの数行の JS で行う。検索エンジンには古い `.html` が 404 に見えるが、新しい URL は sitemap と IndexNow で伝わる | [#34](https://github.com/citrusml/sencha_ut/pull/34) |
| トップ「活動内容」の写真の自動切り替えをやめ、並べて見せる。写真を押すと拡大する | 自動切り替えには止めるボタンがなく、点が小さかった。拡大はブラウザ標準の `<dialog>` で作り、外部の部品を足していない | [#36](https://github.com/citrusml/sencha_ut/pull/36) |
| カードなどの写真の縮小版を、ビルドのときに自動で作る（`_plugins/thumbnail.rb`） | 縮小版を手で作ってコミットすると、作り忘れや、写真を差し替えたときに古い縮小版が残ることが起きる。ImageMagick がなくても、元の写真で公開は続く | [#37](https://github.com/citrusml/sencha_ut/pull/37) |
| CSS の URL に、公開した時刻を付ける | 公開の直後、ブラウザに残った古い CSS が新しいページに当たって、トップの表示が崩れた | [#39](https://github.com/citrusml/sencha_ut/pull/39) |
| `_config.yml` の `exclude` に `tools/` と `docs/` などを書く | 書かないと、ツールや文書がサイトの一部として公開される | [#8](https://github.com/citrusml/sencha_ut/pull/8) |
| `_config.yml` の `formurl` というキーの名前を変えない | 記事 `2026-04-05-kengakuannai.md` の本文がこの名前を参照している | CLAUDE.md |
| 活動記録の本文を一字も変えない | 文責者（末尾のイニシャル）のいる文章だから | CLAUDE.md |
| 行事の直前に、構成を変える変更を公開しない | 検索での登録が入れ替わると、最も人が来る時期に見つけてもらいにくくなる | 2026-11 の計画 |

## 3. しないと決めたこと

2026-11 にサイト全体を見直したとき、保守と引継ぎのしやすさを優先して、次のことはしないと決めました。あらためて検討するのは自由ですが、同じ議論を繰り返さないために残します。

- サイトの全面的な書き直し
- Bootstrap を外すこと
- 写真の切り替えを、別のライブラリ（カルーセル）で作ること。2026-12 に、自動の切り替えそのものをやめた（[#36](https://github.com/citrusml/sencha_ut/pull/36)）
- CSS を複数のファイルに分けること
- 画像フォルダの組み替え
- トップページの「活動内容」をデータファイルにすること
- URL を変えたときの転送用ページを、プラグイン（`jekyll-redirect-from`）で作ること。`404.html` の数行（`old-url.js`）で足りている
- 写真の縮小版を手で作ってリポジトリに置くこと（ビルドのときに自動で作る）
- 記事ごとに `description`（検索結果の説明文）を書くこと。Bing に「説明文が短い」と指摘されたが、記事を書く手間を増やさないために見送った

新しいしくみ（プラグイン、全ファイルに書き足す記述など）を入れたくなったら、先に「それがなくても済む最小の方法」と比べます。しくみが1つ増えるたびに、次の担当者が覚えることが1つ増えます。

## 4. 進行中と予定

2026-12-29 時点の一覧です。終わったものは消し、新しく決まったものを足します。

**見届けること**（2026-12-07 の URL の変更のあと）

| 時期 | 見ること | 見つからないとき |
|---|---|---|
| 2026-12-21 ごろ | Search Console の「URL 検査」で、`/about/` と `/join/` が登録済みか | 「インデックス登録をリクエスト」を押す |
| 2027-01 下旬 | Search Console で、新しい URL の登録が増えているか | 様子を見る |
| 2027-02 末 | Google で「東京大学 煎茶」「薫風流煎茶同好会」と検索して、新しい URL が出るか | 合格発表（3月）の前に対処を考える |

古い `.html` の URL が「見つかりませんでした（404）」と出るのは想定どおりです。404 のページは時間がたてば検索から自然に外れるので、Search Console の「削除」ツールは使いません。

ほかに、Bing Webmaster Tools で IndexNow とタイトルの指摘が消えたかも、まだ見ていません。

**やること**

| 内容 | 状態 |
|---|---|
| 駒場祭の開催情報（回、日程、時間、場所、料金と予約）を、ページに文字で載せる | 2026 年の会期は過ぎた。2027 年の駒場祭の前に、会から開催情報を受け取ってから着手 |
| 駒場祭のお知らせの記事のタイトルに、回数（「第〇回」）を入れる | 2025 年と 2026 年が同じタイトル。過去の記事は変えず、2027 年の記事から |
| 入会案内に「よくあるご質問」を足す | 会員の確認待ち。作業中の版は担当者の手元にだけある |
| `_config.yml` の `organization` の設立年と活動場所 | 2026-10 に空欄のままにすると決めた。入れるときは会に確認する |

**素材が届いたら差し替える**

| 写真 | 理由 |
|---|---|
| 記事「師走茶会のお知らせ」（2026-10-31）の写真 | 幅 640px で粗い |
| トップ「活動内容」の製茶体験と駒場祭茶会 | 元の写真が小さく（幅 800px 前後）、拡大すると粗い |
| about の「お茶の種類1」「お茶の種類2」 | 説明のスライドを画像にしたもので、スマホでは文字が小さい。元の写真があれば、写真を分けて名前を文字で付ける |
| 記事「駒場祭茶会のおしらせ」（2026-11-13）の2枚目と3枚目 | 中央に「画像がありません」の薄い印がある |

**直す候補（急がない）**

- 画面の幅が 381〜382px のときだけ、ヘッダーの団体名の端が 1〜2px 切れる
- 活動記録一覧のページ番号が変わったことが、読み上げソフトに伝わらない（`gallery.html` の `#page-indicator` に `role="status"` を足せば直る）

**まだ確かめていないこと**

- iPhone の Safari での表示（Android の Chrome では確かめた）
- 写真の拡大表示を、スマホの実機で（Android の「戻る」で閉じる動きを含む）

## 5. 事故への対応

### 位置情報の付いた写真をコミットした

**まだ push していない場合**は、コミットを取り消し、README の「写真の準備」の 2 で消して、コミットし直します。外には出ていません。

```bash
git reset --soft HEAD~1
```

**push したあとの場合**（プルリクエスト用のブランチでも同じです。公開されています）:

1. 何が入っていたかを確かめる（`perl tools/strip_metadata.pl report ファイル`）。位置情報（GPS）ではなく撮影日時や機種名だけなら、消してコミットし直せば終わりです。
2. 位置情報だった場合は、まず消した写真をコミットして、いま公開されている版から取り除く。
3. 会の責任者と、撮った本人に知らせる。個人の家などが分かる場所かどうかで、次に進むかを決める。
4. 履歴からも消す場合は、履歴の書き換えと強制的な push、手元に取り出している全員の取り出し直し、GitHub サポートへの削除の依頼（プルリクエストに残る分）が必要です。手順は GitHub Docs の「[Removing sensitive data from a repository](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository)」にあります。

前例は CLAUDE.md の「画像」に記録があります。

### ドメインの期限が切れた

お名前.com にログインして、すぐに更新の手続きをします。期限のあとも、しばらくは元の持ち主が取り戻せますが、費用が増えることがあり、その期間を過ぎると第三者が取得できるようになります（期間と費用は お名前.com の案内で確かめます）。取り戻したら、GitHub の Settings → Pages で HTTPS が有効に戻っていることを確かめます。

### 公開の設定が外れた

Settings → Pages を [1. 現在の設定](#1-現在の設定) の値に戻します。操作できるのはリポジトリの所有者だけです。

### 所有者と連絡がつかない

書き込み権限のある人は、これまでどおり記事の追加や修正を公開できます。困るのは、設定を変える必要が出たときです。

その場合は、手元に取り出してあるリポジトリを、会の新しい場所（[6](#6-リポジトリの所有を会に移す) の Organization）に push して作り直せます。ドメインは お名前.com 側にあるので、DNS の向き先を新しい場所に変えれば、同じ sencha-ut.com で公開できます。古いリポジトリがドメインを使ったままで設定できないときは、新しい Organization でドメインの確認（[GitHub Docs](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages)）を行うか、GitHub サポートに相談します。

つまり、**ドメインを管理できていれば、GitHub 側は作り直せます。逆はできません。** お名前.com のログイン情報を最優先で引き継いでください。

## 6. リポジトリの所有を会に移す

まだ行っていません。会で決めることです。

**いまの状態**: 所有者は個人アカウント `citrusml`。個人のリポジトリでは、ほかの人に渡せるのは書き込み権限までで、設定の変更・所有の移譲・削除は所有者にしかできません。

| 案 | 内容 | 向いている場合 |
|---|---|---|
| A. そのままにする | 所有者と卒業後も連絡が取れるようにしておく。書き込み権限を持つ現役の会員を2人以上にする | 所有者と長く連絡が取れる見込みがある |
| B. 会の Organization に移す | GitHub に会の Organization（無料）を作り、所有者（Owner）を2人以上にして、リポジトリを移す。以後は代替わりのたびに Owner を入れ替える | 個人に頼らない形にしたい |

**B の手順のあらまし**

1. 会の Organization を作り、Owner を2人以上にする。
2. いまの所有者が、Settings → General → Danger Zone → Transfer ownership で Organization に移す。
3. 移したあと、Settings → Pages が [1. 現在の設定](#1-現在の設定) の値になっていることを確かめる。
4. お名前.com で、`www` の CNAME レコードを `（Organization の名前）.github.io` に変える。
5. Organization の設定でドメインの確認を行う（ほかの人のリポジトリが同じドメインを使えなくなる）。
6. README、この `docs/`、`.claude/skills/add-post/SKILL.md` にある `citrusml/sencha_ut` を新しい名前に書き換える。各自の手元では `git remote set-url origin 新しいURL` を行う。
7. https://sencha-ut.com と https://www.sencha-ut.com が開けることを確かめる。

行う時期は、行事の前（[第1部 4](1-handover.md#4-年間の予定)）を避けます。細かい操作は、行う時点の GitHub Docs（「Transferring a repository」）で確かめてください。

## 7. Claude Code のプレビュー設定

Claude Code がプレビューを起動するには、リポジトリの `.claude/launch.json` に次のように書きます（このファイルは各自のパソコンに作ります。リポジトリには入れません）。`add-post` の手順は、`jekyll` という名前の設定があることを前提にしています。

```json
{
  "version": "0.0.1",
  "configurations": [
    {
      "name": "jekyll",
      "runtimeExecutable": "C:\\Ruby40-x64\\bin\\ruby.exe",
      "runtimeArgs": ["C:\\Ruby40-x64\\bin\\bundle", "exec", "jekyll", "serve", "--livereload"],
      "port": 4000
    }
  ]
}
```

`C:\\Ruby40-x64` の部分は、Ruby を入れた場所に合わせます。

## 8. サイトを閉じるとき

ドメインの更新をやめるだけで終わりにしないでください。手放したドメインは第三者が取得でき、同じ名前で別のサイトを出せます。

1. X、Instagram、大学や連盟の団体紹介など、sencha-ut.com へのリンクを外してもらう。
2. GitHub の Settings → Pages で Custom domain を外す。
3. お名前.com で DNS のレコードを消す。
4. そのうえで、ドメインの更新をやめる。

サイトを残してドメインだけをやめる場合は、2 のあと `https://（所有者の名前）.github.io/sencha_ut/` で公開されますが、`_config.yml` の `url` と `baseurl`、`CNAME` を直す必要があります。

## 9. この文書の保ち方

- **書く場所を分ける。** 毎回使う手順は README、たまに使う手順は第2部の開発の手引き、決まりは CLAUDE.md、運用と引継ぎは第1部と補遺。詳しい分担は CLAUDE.md の「注意」にある。迷ったら、その手順をいちばん多く使う人が読む文書に置く（年度の更新は、ブラウザで直す人が使うので第1部にある）。同じことを2か所に書かず、リンクで示す。
- **変わりやすい値は1か所に。** 期限、版、予定は [1](#1-現在の設定) と [4](#4-進行中と予定) にだけ書き、確かめた日付を付ける。
- **個人の名前、連絡先、パスワードを書かない。** 役割で書く。
- **第1部は短く保つ。** 詳しいことは第2部か補遺に足し、第1部からはリンクする。
- **引継ぎのたびに試す。** 後任が手順を実際にやり、詰まった所をその場で直す（[第1部 8](1-handover.md#8-引継ぎチェックリスト)）。

## 10. 参考にした考え方

この文書の構成は、次の考え方と事例をもとにしています。

- [Diátaxis](https://diataxis.fr/): 文書を「作業の手順」「事実の一覧」「理由の説明」に分ける。この文書では、手順を第1部・第2部、事実と理由を補遺に置いた。
- [Write the Docs の原則](https://www.writethedocs.org/guide/writing/docs-principles/): 文書を対象の近くに置く、同じ情報を2か所で保守しない、拾い読みできるようにする。
- 米国の大学の役員交代ガイド（[Ohio University](https://www.ohio.edu/engagement/resources/officer-transition-guide)、[DePaul University](https://dehub.depaul.edu/OSI/officer-transitions/) など）: アカウントのログイン情報を記録する、新役員が就任する前に実際に使えることを確かめる、前任と後任が重なる期間を作る。
- 非営利団体のサイト担当交代の手引き（[Wired Impact](https://wiredimpact.com/blog/how-to-prepare-nonprofit-for-new-website-manager/)）: ドメインをはじめ外部のアカウントを一覧にする、個人のメールアドレスで登録しない、交代の準備を早く始める。
- [Student Robotics の runbook](https://studentrobotics.org/runbook/volunteering/offboarding-checklist/): ボランティアが抜けるときに、その人が個人で管理しているものを洗い出すチェックリスト。
- [18F の移行の教訓](https://blog.18f.org/2018/05/01/lessons-from-an-18f-product-transition/): 引継ぎは最後の日の作業ではなく、数か月かけて行う。
- ドメインの失効と廃止の危険（[JPRS](https://jprs.jp/tech/security/2025-01-21-danglingrecords.pdf) など）: 手放したドメインや残った DNS の設定は、第三者に使われることがある。
