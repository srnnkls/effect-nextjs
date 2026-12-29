import * as Effect from "effect/Effect";
import * as ManagedRuntime from "effect/ManagedRuntime";
const terminationSignals = ["SIGINT", "SIGTERM"];
const received = signal => Effect.callback(resume => {
  const listener = () => resume(Effect.succeed(signal));
  process.once(signal, listener);
  return Effect.sync(() => process.removeListener(signal, listener));
});
/** Closes the runtime once the process is told to end, then lets the signal end it. */
const closedOnTermination = /*#__PURE__*/Effect.fnUntraced(function* (runtime) {
  const signal = yield* Effect.raceAllFirst(terminationSignals.map(received));
  yield* runtime.disposeEffect.pipe(Effect.ignoreCause, Effect.timeoutOption("5 seconds"));
  yield* Effect.sync(() => process.kill(process.pid, signal));
});
const runtimesKey = /*#__PURE__*/Symbol.for("@mcrovero/effect-nextjs/NextRuntime");
const processWide = globalThis;
const runtimes = processWide[runtimesKey] ??= /*#__PURE__*/new Map();
/** The process's one runtime under `key`; a module evaluated again finds the one that already runs. */
export const make = (key, layer) => {
  const running = runtimes.get(key);
  if (running !== undefined) return running;
  const runtime = ManagedRuntime.make(layer);
  runtimes.set(key, runtime);
  Effect.runFork(closedOnTermination(runtime));
  return runtime;
};
//# sourceMappingURL=NextRuntime.js.map