import { env } from 'cloudflare:workers'
import mime from 'mime'
import { createError, defineHandler, getRequestHeader, getRouterParam } from 'nuxt/server'

const CACHE_CONTROL = 'public, max-age=31536000, immutable'

export default defineHandler(async (event) => {
  const pathname = getRouterParam(event, 'pathname')
  if (!pathname) {
    throw createError({
      status: 400,
      message: 'Invalid path',
    })
  }

  let key: string
  try {
    key = decodeURIComponent(pathname)
  }
  catch {
    throw createError({
      status: 400,
      message: 'Invalid path',
    })
  }

  const object = await env.BLOB.get(key)
  if (!object) {
    throw createError({
      status: 404,
      message: 'Asset not found',
    })
  }

  const etag = object.httpEtag
  const ifNoneMatch = getRequestHeader(event, 'if-none-match')
  const isNotModified = ifNoneMatch && (ifNoneMatch === '*' || ifNoneMatch.split(',').some(tag => tag.trim() === etag))

  if (isNotModified) {
    return new Response(null, {
      status: 304,
      headers: {
        'cache-control': CACHE_CONTROL,
        'etag': etag,
      },
    })
  }

  const headers = new Headers()
  object.writeHttpMetadata(headers)
  headers.set('content-length', object.size.toString())
  headers.set('content-type', object.httpMetadata?.contentType || mime.getType(key) || 'application/octet-stream')
  headers.set('cache-control', CACHE_CONTROL)
  headers.set('etag', etag)

  return new Response(object.body, { headers })
})
