# @mcrovero/effect-nextjs

[![npm version](https://img.shields.io/npm/v/%40mcrovero%2Feffect-nextjs.svg?logo=npm&label=npm)](https://www.npmjs.com/package/@mcrovero/effect-nextjs)
[![license: MIT](https://img.shields.io/badge/license-MIT-yellow.svg)](LICENSE)

Write your Next.js App Router pages, layouts, server components, routes, and actions with Effect without losing the Next.js developer experience.

- **End-to-end Effect**: Write your app logic as Effect while keeping familiar Next.js ergonomics.
- **Composable middlewares**: Add auth and other cross‑cutting concerns in a clear, reusable way.
- **Works with Next.js**: `redirect`, `notFound`, and other control‑flow behaviors just work. Also provides Effect versions of the utilities.
- **Safe routing**: Decode route params and search params with Effect Schema for safer handlers.
- **Typed client props**: Pass `Option`, `DateTime` and schema classes from server to client components.
- **Cache‑ready**: Plays well with `@mcrovero/effect-react-cache` (react-cache wrapper) across pages, layouts, and components.

> [!WARNING]
> This library is in early alpha and is not ready for production use.

### Example app

A complete Next.js application exercising every wrapper lives in [`examples/showcase`](examples/showcase). It covers pages, layouts, route handlers, all three middleware shapes, and each helper module, using Effect data structures throughout.

```sh
pnpm install && pnpm build
pnpm --filter effect-nextjs-showcase dev
```

### Getting Started

1. Install `effect@4` and the library in an existing Next.js 15+ application

```sh
pnpm add @mcrovero/effect-nextjs effect@beta
```

or create a new Next.js application first:

```sh
pnpx create-next-app@latest
```

> [!IMPORTANT]
> This library requires `effect >= 4.0.0-beta.102` and is ESM-only, matching Effect v4. For the Effect v3 line, use `@mcrovero/effect-nextjs@0.32.x`.

2. Define Next effect runtime

```ts
// lib/runtime.ts
import { Next } from "@mcrovero/effect-nextjs"
import { Layer } from "effect"

const layerApp = Layer.empty // Your stateless layers
export const BasePage = Next.make("BasePage", layerApp)
```

> [!WARNING]
> It is important that all layers passed to the runtime are stateless. If you need to use a stateful layer like a database connection read below. (see [Stateful layers](#stateful-layers))

3. Write your first page

```ts
// app/page.tsx
import { BasePage } from "@/lib/runtime"
import { Effect } from "effect"

const HomePage = Effect.fn("HomePage")(function* () {
  return <div>Hello World</div>
})

export default BasePage.build(HomePage)
```

When using Effect.fn you'll get automatic telemetry spans for the page load and better stack traces.

4. Define a middleware

```ts
// lib/auth-runtime.ts
import { Next, NextMiddleware } from "@mcrovero/effect-nextjs"
import { Layer, Schema } from "effect"
import * as Context from "effect/Context"
import * as Effect from "effect/Effect"

export class CurrentUser extends Context.Service<CurrentUser, { id: string; name: string }>()("CurrentUser") {}

// Middleware that provides CurrentUser and can fail with a string
export class AuthMiddleware extends NextMiddleware.Tag<AuthMiddleware>()("AuthMiddleware", {
  provides: CurrentUser,
  failure: Schema.String
}) {}

export const layerAuth = Layer.succeed(
  AuthMiddleware,
  AuthMiddleware.of(() => Effect.succeed({ id: "123", name: "Ada" }))
)

// Create a typed page handler
export const AuthenticatedPage = Next.make("BasePage", layerAuth).middleware(AuthMiddleware)
```

5. Use the middleware in a page and get the CurrentUser value

```ts
// app/page.tsx
import { AuthenticatedPage, CurrentUser } from "@/lib/auth-runtime" // wherever you defined it
import { Effect } from "effect"

const HomePage = () =>
  Effect.gen(function* () {
    const user = yield* CurrentUser
    return <div>Hello {user.name}</div>
  })

export default AuthenticatedPage.build(HomePage)
```

You can provide as many middlewares as you want.

```ts
const HomePage = AuthenticatedPage.middleware(LocaleMiddleware).middleware(TimezoneMiddleware).build(HomePage)
```

> [!WARNING]
> The middleware order is important. The middleware will be executed in the order they are provided from left to right.

### Effect Next.js utilities

When you need to use nextjs utilities like redirect, notFound, etc. you need to call them using Effect.sync. Code with side effects should always be lazy in Effect.

```ts
import { Effect } from "effect"
import { redirect } from "next/navigation"

const HomePage = Effect.fn("HomePage")(function* () {
  yield* Effect.sync(() => redirect("/somewhere"))
})
export default BasePage.build(HomePage)
```

Or you can use the Effect version of the utility functions like `Redirect` or `NotFound`.

```ts
import { Effect } from "effect"
import { Redirect } from "@mcrovero/effect-nextjs/Navigation"

const HomePage = Effect.fn("HomePage")(function* () {
  yield* Redirect("/somewhere")
})
export default BasePage.build(HomePage)
```

Navigation:

```ts
import { Redirect, PermanentRedirect, NotFound } from "@mcrovero/effect-nextjs/Navigation"

const HomePage = Effect.fn("HomePage")(function* () {
  yield* Redirect("/somewhere")
  yield* PermanentRedirect("/somewhere")
  yield* NotFound
})
```

Cache:

```ts
import { RevalidatePath, RevalidateTag } from "@mcrovero/effect-nextjs/Cache"

const HomePage = Effect.fn("HomePage")(function* () {
  yield* RevalidatePath("/")
  yield* RevalidateTag("tag")
})
```

The cache facade currently wraps the stable cache helpers available in the tested Next 15.5 setup used by this repo. If you are targeting a newer Next release and want newer helpers like `updateTag`, `refresh`, or a profile argument for `revalidateTag`, use the corresponding Next.js helper directly until this package adds first-class wrappers.

Headers:

```ts
import { Headers, Cookies, DraftMode } from "@mcrovero/effect-nextjs/Headers"

const HomePage = Effect.fn("HomePage")(function* () {
  const headers = yield* Headers
  const cookies = yield* Cookies
  const draftMode = yield* DraftMode

  const requestId = headers.get("x-request-id")
  const session = cookies.get("session")?.value

  return { requestId, session, isDraft: draftMode.isEnabled }
})
```

`Headers` follows Next.js semantics directly:

- `Headers` is readonly.
- `Cookies` can always be read, but can only be mutated inside Server Actions or Route Handlers.
- `DraftMode` returns the live helper object, so `enable()` / `disable()` keep Next.js' normal phase restrictions.

### Params and Search Params

You should always validate the params and search params with Effect Schema.

```ts
import { BasePage } from "@/lib/runtime"
import { decodeParamsUnknown, decodeSearchParamsUnknown, type UncheckedParams } from "@mcrovero/effect-nextjs/Params"
import { Effect, Schema } from "effect"

const HomePage = Effect.fn("HomePage")((props: { params: UncheckedParams; searchParams: UncheckedParams }) =>
  Effect.all([
    decodeParamsUnknown(Schema.Struct({ id: Schema.optional(Schema.String) }))(props.params),
    decodeSearchParamsUnknown(Schema.Struct({ name: Schema.optional(Schema.String) }))(props.searchParams)
  ]).pipe(
    Effect.map(([params, searchParams]) => (
      <div>
        Id: {params.id} Name: {searchParams.name}
      </div>
    )),
    Effect.catch(() => Effect.succeed(<div>Error decoding params</div>))
  )
)

export default BasePage.build(HomePage)
```

### Wrapped middlewares

You can use wrapped middlewares (`wrap: true`) to run before and after the handler.

```ts
import * as Context from "effect/Context"
import * as Effect from "effect/Effect"
import { Layer, Schema } from "effect"
import { Next, NextMiddleware } from "@mcrovero/effect-nextjs"

export class CurrentUser extends Context.Service<CurrentUser, { id: string; name: string }>()("CurrentUser") {}

export class Wrapped extends NextMiddleware.Tag<Wrapped>()("Wrapped", {
  provides: CurrentUser,
  failure: Schema.String,
  wrap: true
}) {}

const layerWrapped = Layer.succeed(
  Wrapped,
  Wrapped.of(({ next }) =>
    Effect.gen(function* () {
      yield* Effect.log("before")
      // pre logic...
      const out = yield* Effect.provideService(next, CurrentUser, { id: "u1", name: "Ada" })
      // post logic...
      yield* Effect.log("after")
      return out
    })
  )
)

const layerApp = Layer.mergeAll(layerWrapped)
const Page = Next.make("Home", layerApp).middleware(Wrapped)
```

### Stateful layers

`NextRuntime.make` keeps one runtime per process for layers that hold something open, such as a connection pool. Next.js evaluates a module once per route bundle and again on every hot reload; each evaluation finds the runtime that already runs under the key. When the process receives `SIGINT` or `SIGTERM` the runtime closes, and the signal then ends the process.

```ts
import { Next, NextRuntime } from "@mcrovero/effect-nextjs"
import { Context, Effect, Layer } from "effect"

export class StatefulService extends Context.Service<StatefulService, object>()("app/StatefulService", {
  make: Effect.gen(function* () {
    yield* Effect.log("StatefulService scoped")
    yield* Effect.addFinalizer(() => Effect.log("StatefulService finalizer"))
    return {}
  })
}) {}

export const statefulRuntime = NextRuntime.make("app", Layer.effect(StatefulService, StatefulService.make))

export const BasePage = Next.makeWithRuntime("BasePage", statefulRuntime)
```

A changed stateful layer takes effect when the process restarts. A layer that takes its context from the stateful runtime reloads with its module:

```ts
const EphemeralLayer = Layer.effectContext(statefulRuntime.contextEffect)

export const BasePage = Next.make("BasePage", EphemeralLayer)
```

### Request context

Next.js finds the current request through `AsyncLocalStorage`. A fiber that waits for something requests share, such as the start of the runtime or a pooled connection, resumes in the async context of the request that released it. A direct call to `headers()` there answers for that other request.

`Next.build` keeps the context each request arrived in, and `Headers`, `Navigation` and `Cache` read from it. After `yield* Cookies` or `yield* Headers` the fiber is back in its own request, so a `cookies.set` that follows directly is safe. Call any other Next.js function that reads the request through `RequestContext`:

```ts
import { RequestContext } from "@mcrovero/effect-nextjs"
import { updateTag } from "next/cache"
import { connection } from "next/server"

const refresh = Effect.fn("refresh")(function* () {
  yield* RequestContext.promise(() => connection())
  yield* RequestContext.sync(() => updateTag("plan"))
})
```

### Client components

React sends plain data from a server component to a client component. An instance of a schema class is refused. An `Option`, a `HashSet` or a `DateTime` is sent as its JSON, so the client component receives a lookalike or a string where its type promises the real thing.

`ClientProps` carries such props through a schema. It lives in a module of its own, because the exports of a `"use client"` module are references on the server, not values.

```ts
// app/plan/plan-props.ts
import { Schema } from "effect"

export const PlanProps = Schema.Struct({
  arrival: Schema.Option(Schema.String),
  now: Schema.DateTimeUtc
})
```

```tsx
// app/plan/plan.tsx
"use client"

import * as ClientProps from "@mcrovero/effect-nextjs/ClientProps"
import { DateTime, Option } from "effect"
import { PlanProps } from "./plan-props"

export const Plan = ClientProps.component(PlanProps, ({ arrival, now }) => (
  <p>
    {DateTime.formatIsoDateUtc(now)} {Option.getOrElse(arrival, () => "nothing")}
  </p>
))
```

```tsx
// app/plan/page.tsx
import * as ClientProps from "@mcrovero/effect-nextjs/ClientProps"

const PlanPage = Effect.fn("PlanPage")(function* () {
  const now = yield* DateTime.now
  return <Plan {...ClientProps.encode(PlanProps, { arrival: Option.some("shift-7"), now })} />
})

export default BasePage.build(PlanPage)
```

A component accepts only props encoded with its own schema. The decoded props keep their identity until the server sends new ones, so they are safe as hook dependencies. Import `ClientProps` by its path in client modules; the index is for the server. For state that lives in the client, use `@effect/atom-react`.

### Next.js Route Props Helpers Integration

With Next.js 15.5, you can now use the globally available `PageProps` and `LayoutProps` types for fully typed route parameters without manual definitions. You can use them with this library as follows:

```ts
import * as Effect from "effect/Effect"
import { Next } from "@mcrovero/effect-nextjs"

// Page with typed route parameters
const BlogPage = Effect.fn("BlogHandler")(function* (props: PageProps<"/blog/[slug]">) {
  const { slug } = yield* Effect.promise(() => props.params)
  return (
    <article>
      <h1>Blog Post: {slug}</h1>
      <p>Content for {slug}</p>
    </article>
  )
})

export default Next.make("BlogPage", layerApp).build(BlogPage)

// Layout with parallel routes support
const DashboardLayout = Effect.fn("DashboardLayout")(function* (props: LayoutProps<"/dashboard">) {
  // Fully typed parallel route slots
  return (
    <div>
      {props.children}
      {props.analytics} {/* Fully typed */}
      {props.team} {/* Fully typed */}
    </div>
  )
})
export default Next.make("DashboardLayout", layerApp).build(DashboardLayout)
```

See the official documentation: - [Next.js 15.5 – Route Props Helpers](https://nextjs.org/docs/app/getting-started/layouts-and-pages#route-props-helpers)

### OpenTelemetry

Setup nextjs telemetry following official documentation: - [OpenTelemetry](https://nextjs.org/docs/app/guides/open-telemetry)

Then install @effect/opentelemetry

```sh
pnpm add @effect/opentelemetry
```

Create the tracer layer

```ts
import { Tracer as OtelTracer, Resource } from "@effect/opentelemetry"
import { Effect, Layer, Option } from "effect"

export const layerTracer = OtelTracer.layerGlobal.pipe(
  Layer.provide(
    Layer.unwrap(
      Effect.gen(function* () {
        const resource = yield* Effect.serviceOption(Resource.Resource)
        if (Option.isSome(resource)) {
          return Layer.succeed(Resource.Resource, resource.value)
        }
        return Resource.layerFromEnv()
      })
    )
  )
)
```

and provide it to the Next runtime

```ts
export const layerAppWithTracer = layerApp.pipe(Layer.provideMerge(layerTracer))
```

```ts
export const BasePage = Next.make("BasePage", layerAppWithTracer)
```
