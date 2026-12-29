import * as Context from "effect/Context"
import * as Effect from "effect/Effect"

/** Runs a function where Next.js finds the request being answered; `Next.build` provides it. */
export const RequestContext: Context.Reference<<A>(evaluate: () => A) => A> = Context.Reference(
  "@mcrovero/effect-nextjs/RequestContext",
  { defaultValue: () => (evaluate) => evaluate() }
)

/** `Effect.sync` for a Next.js function that reads the current request, such as `updateTag`. */
export const sync = <A>(evaluate: () => A): Effect.Effect<A> =>
  Effect.flatMap(RequestContext, (inRequest) => Effect.sync(() => inRequest(evaluate)))

/** `Effect.promise` for a Next.js function that reads the current request, such as `connection`; the fiber goes on in the context of its request. */
export const promise = <A>(evaluate: () => PromiseLike<A>): Effect.Effect<A> =>
  Effect.flatMap(RequestContext, (inRequest) =>
    Effect.callback((resume) => {
      inRequest(() =>
        (async () => evaluate())().then(
          (value) => resume(Effect.succeed(value)),
          (defect) => resume(Effect.die(defect))
        )
      )
    }))
