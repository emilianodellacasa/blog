class JSONFeed
  VERSION_URL = "https://jsonfeed.org/version/1.1".freeze

  def initialize(site)
    @site = site
  end

  def to_h
    {
      version: VERSION_URL,
      title: metadata.title,
      description: metadata.description,
      home_page_url: @site.config.url,
      feed_url: "#{@site.config.url}/feed.json",
      language: metadata.locale,
      authors: [{ name: metadata.author, url: @site.config.url }],
      items: posts.map { |post| item(post) }
    }
  end

  private

  def metadata = @site.metadata

  def posts
    @site.collections.posts.resources.sort_by(&:date).reverse
  end

  def item(post)
    {
      id: post.absolute_url,
      url: post.absolute_url,
      title: post.data.title,
      summary: post.data.description,
      content_text: post.untransformed_content,
      date_published: post.date.iso8601,
      tags: Array(post.data.tags),
      _syndication: syndication(post)
    }.compact
  end

  def syndication(post)
    settings = post.data.syndication || {}
    {
      devto: settings["devto"] == true,
      devto_tags: Array(settings["devto_tags"]).first(4),
      medium: settings["medium"] == true,
      linkedin: settings["linkedin"]&.strip,
      bluesky: settings["bluesky"]&.strip
    }.compact
  end
end
