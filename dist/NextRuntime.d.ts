import type * as Layer from "effect/Layer";
import * as ManagedRuntime from "effect/ManagedRuntime";
/** The process's one runtime under `key`; a module evaluated again finds the one that already runs. */
export declare const make: <R, E>(key: string, layer: Layer.Layer<R, E>) => ManagedRuntime.ManagedRuntime<R, E>;
//# sourceMappingURL=NextRuntime.d.ts.map