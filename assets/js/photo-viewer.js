// 写真の拡大表示。写真を押すと、暗い背景の上に画面いっぱいに出す。
//
// - 対象は下の PHOTOS。記事と固定ページの写真は、class="photo-item" が付いていれば自動で対象になる
// - 自動で作った縮小版（assets/thumbs/。_plugins/thumbnail.rb）は、拡大するときに元の写真（assets/images/ の同じ名前）に替える
// - トップのいちばん上の大きな写真と、記事カードの写真（押すと記事へ移る）は対象にしない
// - 画面のどこかを押すか、Esc キーか、スマホの「戻る」で閉じる（Esc と「戻る」はブラウザの <dialog> の機能）

const PHOTOS = '.photo-item, .activity-photos img';

const viewer = document.createElement('dialog');
viewer.className = 'photo-viewer';
viewer.setAttribute('aria-label', '写真の拡大表示');
viewer.innerHTML = '<button type="button" class="btn-close btn-close-white" aria-label="閉じる"></button>';
viewer.addEventListener('click', () => viewer.close());
document.body.append(viewer);

function open(photo) {
  const largePhoto = new Image();
  largePhoto.src = photo.src.replace('/assets/thumbs/', '/assets/images/');
  largePhoto.alt = photo.alt;
  const setRatio = image => largePhoto.style.setProperty('--ratio', image.naturalWidth / image.naturalHeight);
  if (photo.naturalWidth) setRatio(photo);
  else largePhoto.onload = () => setRatio(largePhoto); // 押した写真がまだ届いていないとき
  largePhoto.style.backgroundImage = `url("${photo.src}")`; // 元の写真を読み込む間は、押した写真を出しておく

  viewer.querySelector('img')?.remove(); // 前に開いた写真
  viewer.append(largePhoto);
  viewer.showModal();
}

document.querySelectorAll(PHOTOS).forEach(photo => {
  // キーボードや読み上げソフトでも、押せるものとして扱えるようにする
  photo.tabIndex = 0;
  photo.setAttribute('role', 'button');
  photo.setAttribute('aria-haspopup', 'dialog');
  photo.setAttribute('aria-label', `${photo.alt}（写真を拡大）`);

  photo.addEventListener('click', () => open(photo));
  photo.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault(); // スペースキーでページが動かないようにする
    open(photo);
  });
});
