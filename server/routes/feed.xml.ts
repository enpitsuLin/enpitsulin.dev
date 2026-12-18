import { queryCollection } from '@nuxt/content/server'
import { Feed } from 'feed'
import { defineHandler, useAppConfig } from 'nuxt/server'

export default defineHandler(async (event) => {
  const posts = await queryCollection(event, 'blog')
    .order('publishedAt', 'DESC')
    .all()

  const { title, description, siteUrl, author } = useAppConfig()
  const feedAuthor = { name: author }

  const feed = new Feed({
    title,
    description,
    id: siteUrl,
    link: siteUrl,
    language: 'zh-Hans',
    // image: `${siteUrl}/twitter-card.png`,
    favicon: `${siteUrl}/favicon.svg`,
    copyright: `All rights reserved ${new Date().getFullYear()}, enpitsulin`,
    feedLinks: {
      rss: `${siteUrl}/feed.xml`,
    },
    author: feedAuthor,
  })

  posts.forEach((post) => {
    const link = new URL(post.path, siteUrl).toString()
    feed.addItem({
      title: post.title ?? 'Untitled Post',
      description: post.description,
      id: link,
      date: new Date(post.publishedAt),
      link,
      author: [feedAuthor],
      category: post.tags?.map((tag: string) => ({ name: tag })) || [],
    })
  })

  event.res.headers.set('Content-Type', 'application/rss+xml; charset=utf-8')
  return feed.rss2()
})
