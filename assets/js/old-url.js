// 404 ページ（404.html）で、古い URL を今の URL へ移す。
//
// 2026年12月に、ページの URL を .html で終わる形から / で終わる形にそろえた
// （/about.html → /about/、/2026/07/04/karigane.html → /2026/07/04/karigane/）。
// 前に共有されたリンクや検索結果から古い URL を開くと 404 ページが出るので、ここで受ける。
// 記事やページを足すときに、ここを直す必要はない。

const url = new URL(location.href); // ?tag= などのクエリと # は、そのまま引き継がれる

// 移った先もないときは / で終わる URL で 404 ページが出るので、移動は繰り返されない
if (url.pathname.endsWith('.html') && url.pathname !== '/404.html') {
  url.pathname = url.pathname.replace(/\.html$/, '/');
  location.replace(url);
}
