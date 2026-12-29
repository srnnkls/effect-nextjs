---
"@mcrovero/effect-nextjs": minor
---

Keep each request's async context, share one runtime per process, and pass Effect's own types to client components.

- Fixed: `Headers`, `Cookies`, `DraftMode`, `Navigation` and `Cache` could act on another request. A fiber that resumed from something requests share, such as the first start of the runtime, ran in the async context of the request that released it, so concurrent requests during a cold start all read the headers of the first one.
- Fixed: a route handler that used `Navigation` failed `next build` on Next.js 16 with `MODULE_UNPARSABLE`.
- `RequestContext.sync` and `RequestContext.promise` run any other Next.js function that reads the request.
- `NextRuntime.make(key, layer)` keeps one `ManagedRuntime` per process across route bundles and hot reloads, and closes it on `SIGINT` and `SIGTERM`.
- `ClientProps.encode` and `ClientProps.component` carry props through a schema from a server component to a client component. `react` is now a peer dependency.
