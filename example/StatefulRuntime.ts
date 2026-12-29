import { Context, Effect, Layer } from "effect"
import * as Next from "../src/Next.js"
import * as NextRuntime from "../src/NextRuntime.js"

export class StatefulService extends Context.Service<StatefulService, object>()("app/StatefulService", {
  make: Effect.gen(function*() {
    yield* Effect.addFinalizer(() => Effect.log("StatefulService finalizer"))
    return {}
  })
}) {}

export const statefulRuntime = NextRuntime.make("app", Layer.effect(StatefulService, StatefulService.make))

export const BasePage = Next.makeWithRuntime("BasePage", statefulRuntime)

export const EphemeralLayer = Layer.effectContext(statefulRuntime.contextEffect)

export const EphemeralPage = Next.make("EphemeralPage", EphemeralLayer)
