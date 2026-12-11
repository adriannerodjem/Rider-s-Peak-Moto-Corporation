/**
 * Rider's Peak Service Worker
 * Caches essential app resources for offline use and installability.
 */
const CACHE_NAME = 'riders-peak-v2'
const OFFLINE_URL = '/offline.html'

// Essential assets to cache on install
const PRECACHE_ASSETS = [
  '/',
  '/offline.html',
  '/favicon.svg',
  '/manifest.json',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
  '/icons/apple-icon-180x180.png',
]

// Runtime cache strategies
const API_CACHE_NAME = 'riders-peak-api-v2'
const MAX_AGE_MS = 24 * 60 * 60 * 1000 // 24 hours

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_ASSETS))
  )
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME && key !== API_CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  )
  self.clients.claim()
})

// Helper: is navigation request
function isNavigationRequest(request) {
  return request.mode === 'navigate' || (request.method === 'GET' && request.destination === 'document')
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)

  // Skip non-GET requests and chrome-extension
  if (request.method !== 'GET' || !url.protocol.startsWith('http')) {
    return
  }

  // API requests: try network first, fall back to cache, do not pretend writes succeeded
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(request).then((response) => {
        if (response.ok && request.method === 'GET') {
          const clone = response.clone()
          caches.open(API_CACHE_NAME).then((cache) => cache.put(request, clone))
        }
        return response
      }).catch(() => caches.match(request))
    )
    return
  }

  // Navigation requests: network first, then the cached app shell, and only
  // then the offline page — so a reload offline still opens the workspace.
  if (isNavigationRequest(request)) {
    event.respondWith(
      fetch(request).catch(() =>
        caches
          .match(request)
          .then((cached) => cached || caches.match('/'))
          .then((cached) => cached || caches.match(OFFLINE_URL)),
      )
    )
    return
  }

  // Static assets: cache first, then network
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached
      return fetch(request).then((response) => {
        if (response.ok) {
          const clone = response.clone()
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone))
        }
        return response
      })
    })
  )
})

// Listen for messages from the client (e.g., skipWaiting on update)
self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') {
    self.skipWaiting()
  }
})
