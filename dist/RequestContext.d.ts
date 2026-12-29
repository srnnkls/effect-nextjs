import * as Context from "effect/Context";
import * as Effect from "effect/Effect";
/** Runs a function where Next.js finds the request being answered; `Next.build` provides it. */
export declare const RequestContext: Context.Reference<(<A>(evaluate: () => A) => A)>;
/** `Effect.sync` for a Next.js function that reads the current request, such as `updateTag`. */
export declare const sync: <A>(evaluate: () => A) => Effect.Effect<A>;
/** `Effect.promise` for a Next.js function that reads the current request, such as `connection`; the fiber goes on in the context of its request. */
export declare const promise: <A>(evaluate: () => PromiseLike<A>) => Effect.Effect<A>;
//# sourceMappingURL=RequestContext.d.ts.map