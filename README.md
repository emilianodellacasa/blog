# emiliano.dellacasa.me

Source of [emiliano.dellacasa.me](https://emiliano.dellacasa.me): Google Cloud for AWS architects.
Built with [Bridgetown](https://www.bridgetownrb.com), served by nginx, deployed with [Kamal](https://kamal-deploy.org).

## Writing a post

Create `src/_posts/YYYY-MM-DD-slug.md`. The post is published at `/posts/slug/`.

```yaml
---
title: Google Cloud networking for AWS architects
description: One or two sentences used for SEO, social previews and the feed summary.
tags: [googlecloud, aws, networking]
syndication:
  devto: true
  devto_tags: [googlecloud, aws, networking, devops]   # dev.to accepts at most 4
  medium: true
  linkedin: |
    Text of the LinkedIn post.
  bluesky: |
    Text of the Bluesky post (max 300 characters, the link card is added automatically).
---
```

Use absolute URLs for images: the Markdown is republished as-is on dev.to.

Posts with a future date are not built: they go live on the first build after their date.

## Feed and syndication

`/feed.json` is a [JSON Feed 1.1](https://jsonfeed.org/version/1.1). Each item carries the raw Markdown in
`content_text` and the `syndication` front matter in the `_syndication` extension, which an external job reads
to republish the post on dev.to, LinkedIn and Bluesky and to remind about the manual Medium import.

## Development

```sh
bin/bridgetown start                                  # http://localhost:4000
BRIDGETOWN_ENV=production bin/bridgetown deploy       # build into output/
```

## Deployment

```sh
bundle exec kamal deploy
```

The blog runs as a second Kamal app next to another service on the same host and shares its kamal-proxy.
