import * as Effect from "effect/Effect"
import type * as Layer from "effect/Layer"
import * as ManagedRuntime from "effect/ManagedRuntime"

const terminationSignals = ["SIGINT", "SIGTERM"] as const

type TerminationSignal = (typeof terminationSignals)[number]

const received = (signal: TerminationSignal): Effect.Effect<TerminationSignal> =>
  Effect.callback((resume) => {
    const listener = () => resume(Effect.succeed(signal))
    process.once(signal, listener)
    return Effect.sync(() => process.removeListener(signal, listener))
  })

/** Closes the runtime once the process is told to end, then lets the signal end it. */
const closedOnTermination = Effect.fnUntraced(function*(runtime: ManagedRuntime.ManagedRuntime<any, any>) {
  const signal = yield* Effect.raceAllFirst(terminationSignals.map(received))
  yield* runtime.disposeEffect.pipe(Effect.ignoreCause, Effect.timeoutOption("5 seconds"))
  yield* Effect.sync(() => process.kill(process.pid, signal))
})

const runtimesKey = Symbol.for("@mcrovero/effect-nextjs/NextRuntime")

const processWide = globalThis as typeof globalThis & {
  [runtimesKey]?: Map<string, ManagedRuntime.ManagedRuntime<any, any>>
}

const runtimes = (processWide[runtimesKey] ??= new Map())

/** The process's one runtime under `key`; a module evaluated again finds the one that already runs. */
export const make = <R, E>(key: string, layer: Layer.Layer<R, E>): ManagedRuntime.ManagedRuntime<R, E> => {
  const running = runtimes.get(key)
  if (running !== undefined) return running

  const runtime = ManagedRuntime.make(layer)
  runtimes.set(key, runtime)
  Effect.runFork(closedOnTermination(runtime))
  return runtime
}
