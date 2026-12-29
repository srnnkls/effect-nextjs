import * as Schema from "effect/Schema"
import type { FunctionComponent, ReactNode } from "react"
import { createElement, useMemo } from "react"

type PropsSchema = Schema.Codec<object, unknown, never, never>

declare const SchemaOf: unique symbol

/** Props as `encode` prepares them, which only the component made with the same schema accepts. */
export interface Encoded<S extends PropsSchema> {
  readonly encoded: Schema.Json
  readonly [SchemaOf]?: (_: S) => S
}

/** What a client component made with `component` accepts. */
export interface ComponentProps<S extends PropsSchema> extends Encoded<S> {
  readonly children?: ReactNode
}

/** Prepares props on the server: `<Plan {...ClientProps.encode(PlanProps, { arrival })} />`. */
export const encode = <S extends PropsSchema>(schema: S, props: S["Type"]): Encoded<S> => ({
  encoded: Schema.encodeSync(Schema.toCodecJson(schema))(props)
})

/** A client component whose props are the schema's own types, the same ones until the server sends new ones. */
export const component = <S extends PropsSchema>(
  schema: S,
  Component: FunctionComponent<S["Type"] & { readonly children?: ReactNode }>
): FunctionComponent<ComponentProps<S>> => {
  const decode = Schema.decodeUnknownSync(Schema.toCodecJson(schema))
  return function DecodedProps({ children, encoded }) {
    const props = useMemo(() => decode(encoded), [encoded])
    return createElement(Component, props, children)
  }
}
