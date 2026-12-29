import * as Next from "@mcrovero/effect-nextjs/Next"
import * as NextRuntime from "@mcrovero/effect-nextjs/NextRuntime"
import * as Effect from "effect/Effect"
import * as Layer from "effect/Layer"

const slowRuntime = NextRuntime.make("fixtures/next-app/slow", Layer.effectDiscard(Effect.sleep("500 millis")))

export const SlowRoute = Next.makeWithRuntime("fixtures/next-app/SlowRoute", slowRuntime)
