# カードなどに小さく出す写真の、軽い縮小版をビルドのときに自動で作る。
#
# - 使い方: {{ "/assets/images/slide/写真.jpg" | thumbnail | relative_url }}
#   縮小版のパス（/assets/thumbs/slide/写真.jpg）が返る。元の写真はそのまま残る
# - 作った縮小版は .jekyll-cache/ に取っておき、次からはそれを使う。写真か下の OPTIONS が変わると作り直す
# - ImageMagick がないときや縮小に失敗したときは、警告を出して元の写真を使う（重くなるだけで、写真は出る）

require "digest"
require "fileutils"

module Thumbnail
  # 幅 800px はカードの写真（幅 400px 弱）の約2倍。もともと小さい写真は拡大しない
  OPTIONS = %w[-resize 800x> -sampling-factor 4:2:0 -quality 75].freeze

  WARNED = [] # 同じ警告を、1回のビルドで何度も出さないため
  Jekyll::Hooks.register(:site, :after_reset) { WARNED.clear }

  def thumbnail(path)
    site = @context.registers[:site]
    thumb = path.sub("/assets/images/", "/assets/thumbs/")
    return thumb if site.static_files.any? { |file| file.relative_path == thumb } # ほかのカードで作成済み

    source = site.in_source_dir(path)
    return use_original(path, "写真が見つかりません: #{path}") unless File.file?(source)

    folder = File.join(site.cache_dir, "thumbs", Digest::SHA256.hexdigest(File.binread(source) + OPTIONS.join(" ")))
    unless File.exist?(File.join(folder, thumb))
      made = make(source, File.join(folder, thumb))
      return use_original(path, "ImageMagick がないので、縮小版の代わりに元の写真を使います") if made.nil?
      return use_original(path, "縮小版を作れなかったので、元の写真を使います: #{path}") unless made
    end

    # サイトに書き出すファイルに加える
    site.static_files << Jekyll::StaticFile.new(site, folder, File.dirname(thumb), File.basename(thumb))
    thumb
  end

  private

  # 成功なら true、失敗なら false、ImageMagick がなければ nil
  def make(source, output)
    FileUtils.mkdir_p(File.dirname(output))
    unfinished = File.join(File.dirname(output), "unfinished-#{File.basename(output)}") # 途中で止まったものを使わないため
    made = system("magick", source, *OPTIONS, unfinished)
    File.rename(unfinished, output) if made
    made
  end

  def use_original(path, message)
    Jekyll.logger.warn "Thumbnail:", message unless WARNED.include?(message)
    WARNED << message
    path
  end
end

Liquid::Template.register_filter(Thumbnail)
