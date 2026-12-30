import React, { lazy, Suspense } from 'react'
import { createRouter, createRoute, createRootRoute, Outlet } from '@tanstack/react-router'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from '@/lib/queryClient'
import HomePage from '@/src/pages/HomePage'
import { z } from 'zod'
import '@/src/styles/globals.css'

const VenueDetailPage = lazy(() => import('@/src/pages/VenueDetailPage'))
const VenuesListPage = lazy(() => import('@/src/pages/VenuesListPage'))

const ReactQueryDevtools = import.meta.env.DEV
  ? lazy(() =>
      import('@tanstack/react-query-devtools').then((mod) => ({
        default: mod.ReactQueryDevtools,
      }))
    )
  : () => null

export const venueSearchSchema = z.object({
  area: z.string().optional().catch('all'),
  vibe: z.string().optional().catch('all'),
  price_range: z.string().optional().catch('all'),
  category: z.string().optional(),
})

export type VenueSearch = z.infer<typeof venueSearchSchema>

const PageFallback = () => (
  <div className="min-h-screen bg-background flex items-center justify-center font-mono text-xs uppercase tracking-widest text-muted-foreground">
    Loading Cairo bars...
  </div>
)

const rootRoute = createRootRoute({
  component: () => (
    <React.StrictMode>
      <QueryClientProvider client={queryClient}>
        <Suspense fallback={<PageFallback />}>
          <Outlet />
        </Suspense>
        {import.meta.env.DEV && (
          <Suspense fallback={null}>
            <ReactQueryDevtools initialIsOpen={false} />
          </Suspense>
        )}
      </QueryClientProvider>
    </React.StrictMode>
  ),
})

export const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  validateSearch: (search: Record<string, unknown>) => venueSearchSchema.parse(search),
  component: HomePage,
})

export const venuesListRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/venues',
  component: VenuesListPage,
})

export const venueDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/venue/$slug',
  component: VenueDetailPage,
})

const routeTree = rootRoute.addChildren([indexRoute, venuesListRoute, venueDetailRoute])

export const router = createRouter({ routeTree })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
