import { assert, describe, it } from "@effect/vitest"
import { Context, Effect, Layer, Queue } from "effect"
import { AsyncLocalStorage } from "node:async_hooks"
import { vi } from "vitest"
import * as Headers from "../src/Headers.js"
import * as Navigation from "../src/Navigation.js"
import * as Next from "../src/Next.js"
import * as NextMiddleware from "../src/NextMiddleware.js"

const request = vi.hoisted(() => ({ current: (): string => "outside a request" }))

vi.mock("next/headers.js", () => ({
  headers: () => Promise.resolve(new globalThis.Headers({ "x-request-id": request.current() }))
}))

vi.mock("next/dist/client/components/navigation.react-server.js", () => ({
  redirect: (path: string) => {
    throw new Error(`${path} for ${request.current()}`)
  }
}))

const requests = new AsyncLocalStorage<string>()
request.current = () => requests.getStore() ?? "outside a request"

const ids = Array.from({ length: 8 }, (_, index) => `request-${index}`)

const answersTo = <A>(handler: () => Promise<A>) =>
  Effect.promise(() => Promise.all(ids.map((id) => requests.run(id, handler))))

const requestId = Effect.map(Headers.Headers, (headers) => headers.get("x-request-id"))

describe("a request that resumes in another request's async context", () => {
  it.effect("reads its own headers while the runtime is still starting", () =>
    Effect.gen(function*() {
      const page = Next.make("ColdStart", Layer.effectDiscard(Effect.promise(() => Promise.resolve())))

      assert.deepStrictEqual(yield* answersTo(page.build(() => requestId)), ids)
    }))

  it.effect("reads its own headers after waiting for something the requests share", () =>
    Effect.gen(function*() {
      class Connections extends Context.Service<Connections, Queue.Queue<string>>()("Connections") {
        static readonly layer = Layer.effect(
          this,
          Effect.tap(Queue.unbounded<string>(), (free) => Queue.offer(free, "the only connection"))
        )
      }
      const page = Next.make("Pool", Connections.layer)

      const answers = yield* answersTo(page.build(() =>
        Effect.gen(function*() {
          const connections = yield* Connections
          const connection = yield* Queue.take(connections)
          yield* Effect.promise(() => Promise.resolve())
          yield* Queue.offer(connections, connection)
          return yield* requestId
        })
      ))

      assert.deepStrictEqual(answers, ids)
    }))

  it.effect("is admitted by middleware as itself", () =>
    Effect.gen(function*() {
      class CurrentUser extends Context.Service<CurrentUser, string | null>()("CurrentUser") {}
      class Access extends NextMiddleware.Tag<Access>()("Access", { provides: CurrentUser }) {
        static readonly layer = Layer.effect(
          this,
          Effect.as(Effect.promise(() => Promise.resolve()), this.of(() => requestId))
        )
      }
      const page = Next.make("Access", Access.layer).middleware(Access)

      assert.deepStrictEqual(yield* answersTo(page.build(() => CurrentUser)), ids)
    }))

  it.effect("goes on in its own context once it has read its request", () =>
    Effect.gen(function*() {
      const page = Next.make("Resumed", Layer.effectDiscard(Effect.promise(() => Promise.resolve())))

      assert.deepStrictEqual(
        yield* answersTo(page.build(() => Effect.map(Headers.Headers, () => request.current()))),
        ids
      )
    }))

  it.effect("redirects itself", () =>
    Effect.gen(function*() {
      const page = Next.make("Redirect", Layer.effectDiscard(Effect.promise(() => Promise.resolve())))
      const redirected = page.build(() => Navigation.Redirect("/sign-in"))

      assert.deepStrictEqual(
        yield* answersTo(() => redirected().catch((error: Error) => error.message)),
        ids.map((id) => `/sign-in for ${id}`)
      )
    }))
})
