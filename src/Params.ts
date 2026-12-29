import { Effect, Schema } from "effect"

/** What Next.js passes a page as `params` and `searchParams`: text nobody has checked. */
export type UncheckedParams = Promise<
  Record<string, string | Array<string> | undefined>
>

/**
 * @since 0.30.0
 * @category params
 */
export const decodeParamsUnknown =
  <S extends Schema.Codec<any, any, any, any>, P extends UncheckedParams>(schema: S) => (params: P) =>
    Effect.promise(() => params).pipe(
      Effect.flatMap(Schema.decodeUnknownEffect(schema))
    )

/**
 * @since 0.30.0
 * @category params
 */
export const decodeSearchParamsUnknown =
  <S extends Schema.Codec<any, any, any, any>, P extends UncheckedParams>(schema: S) => (searchParams: P) =>
    Effect.promise(() => searchParams).pipe(
      Effect.flatMap(Schema.decodeUnknownEffect(schema))
    )

/**
 * @since 0.30.0
 * @category params
 */
export const decodeParams = <S extends Schema.Codec<any, any, any, any>>(schema: S) =>
(
  params: Promise<S["Encoded"]>
) =>
  Effect.promise(() => params).pipe(
    Effect.flatMap(Schema.decodeEffect(schema))
  )
