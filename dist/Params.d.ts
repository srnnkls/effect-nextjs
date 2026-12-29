import { Effect, Schema } from "effect";
/** What Next.js passes a page as `params` and `searchParams`: text nobody has checked. */
export type UncheckedParams = Promise<Record<string, string | Array<string> | undefined>>;
/**
 * @since 0.30.0
 * @category params
 */
export declare const decodeParamsUnknown: <S extends Schema.Codec<any, any, any, any>, P extends UncheckedParams>(schema: S) => (params: P) => Effect.Effect<S["Type"], Schema.SchemaError, S["DecodingServices"]>;
/**
 * @since 0.30.0
 * @category params
 */
export declare const decodeSearchParamsUnknown: <S extends Schema.Codec<any, any, any, any>, P extends UncheckedParams>(schema: S) => (searchParams: P) => Effect.Effect<S["Type"], Schema.SchemaError, S["DecodingServices"]>;
/**
 * @since 0.30.0
 * @category params
 */
export declare const decodeParams: <S extends Schema.Codec<any, any, any, any>>(schema: S) => (params: Promise<S["Encoded"]>) => Effect.Effect<S["Type"], Schema.SchemaError, S["DecodingServices"]>;
//# sourceMappingURL=Params.d.ts.map