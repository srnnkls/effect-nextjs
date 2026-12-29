import { Effect, Layer } from "effect"
import { writeSync } from "node:fs"
import * as NextRuntime from "../../src/NextRuntime.js"

const signal = process.argv[2] as NodeJS.Signals

const say = (line: string) => writeSync(1, `${line}\n`)

const runtime = NextRuntime.make(
  "signal-probe",
  Layer.effectDiscard(Effect.acquireRelease(Effect.void, () => Effect.sync(() => say("released"))))
)

await runtime.runPromise(Effect.void)
process.kill(process.pid, signal)
setTimeout(() => {
  say("survived")
  process.exit(0)
}, 3_000)
