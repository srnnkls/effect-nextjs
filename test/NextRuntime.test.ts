import { describe, expect, it } from "@effect/vitest"
import { Context, Effect, Layer } from "effect"
import { spawn } from "node:child_process"
import { once } from "node:events"
import { fileURLToPath } from "node:url"
import { vi } from "vitest"

const signals = ["SIGINT", "SIGTERM"] as const

const listenerCounts = () => signals.map((signal) => process.listenerCount(signal))

class Counter extends Context.Service<Counter, { readonly started: number }>()("Counter") {}

const evaluated = async () => {
  vi.resetModules()
  return import("../src/NextRuntime.js")
}

const probe = async (signal: NodeJS.Signals) => {
  const child = spawn(process.execPath, [
    "--import",
    "tsx",
    fileURLToPath(new URL("./fixtures/signal-probe.ts", import.meta.url)),
    signal
  ])
  let output = ""
  child.stdout.on("data", (chunk: Buffer) => {
    output += chunk.toString()
  })
  const [status, endedBy] = await once(child, "close")
  return { output, status, endedBy }
}

describe("NextRuntime.make", () => {
  it("starts a layer once, however often its module is evaluated", async () => {
    let started = 0
    const layer = Layer.effect(Counter, Effect.sync(() => ({ started: ++started })))
    const before = listenerCounts()

    const first = (await evaluated()).make("one-per-key", layer)
    const second = (await evaluated()).make("one-per-key", layer)

    expect(second).toBe(first)
    expect(await second.runPromise(Counter)).toStrictEqual({ started: 1 })
    expect(listenerCounts()).toStrictEqual(before.map((count) => count + 1))
  })

  it("keeps runtimes under different keys apart", async () => {
    const { make } = await evaluated()

    expect(make("left", Layer.empty)).not.toBe(make("right", Layer.empty))
  })

  it.each(signals)("releases what the layer holds on %s and lets the process end", async (signal) => {
    expect(await probe(signal)).toStrictEqual({ output: "released\n", status: null, endedBy: signal })
  }, 20_000)
})
