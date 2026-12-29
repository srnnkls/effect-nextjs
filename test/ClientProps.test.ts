import { describe, expect, it } from "@effect/vitest"
import { DateTime, Effect, HashSet, Option, Schema } from "effect"
import * as React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { expectTypeOf } from "vitest"
import * as ClientProps from "../src/ClientProps.js"

class Span extends Schema.Class<Span>("Span")({ from: Schema.String, to: Schema.String }) {
  get label() {
    return `${this.from} to ${this.to}`
  }
}

const PlanProps = Schema.Struct({
  arrival: Schema.Option(Schema.String),
  now: Schema.DateTimeUtc,
  span: Span,
  days: Schema.HashSet(Schema.Int)
})

const props: typeof PlanProps.Type = {
  arrival: Option.some("shift-7"),
  now: DateTime.makeUnsafe("2026-12-29T10:00:00Z"),
  span: new Span({ from: "Monday", to: "Friday" }),
  days: HashSet.make(1, 2)
}

const received: Array<typeof PlanProps.Type> = []

const Plan = ClientProps.component(PlanProps, ({ children, ...plan }) => {
  received.push(plan)
  return React.createElement("p", null, plan.span.label, ", ", Option.getOrNull(plan.arrival), children)
})

describe("ClientProps", () => {
  it("sends plain JSON", () => {
    const { encoded } = ClientProps.encode(PlanProps, props)

    expect(JSON.parse(JSON.stringify(encoded))).toStrictEqual(encoded)
  })

  it("gives the component Effect's own types back", () => {
    received.length = 0
    const markup = renderToStaticMarkup(
      React.createElement(Plan, ClientProps.encode(PlanProps, props), " and a child")
    )

    expect(markup).toBe("<p>Monday to Friday, shift-7 and a child</p>")
    expect(received).toStrictEqual([props])
    expect(received[0].span).toBeInstanceOf(Span)
  })

  it.effect("refuses props the schema does not allow as a defect of the page", () =>
    Effect.gen(function*() {
      const exit = yield* Effect.exit(
        Effect.sync(() => ClientProps.encode(Schema.Struct({ count: Schema.Int }), { count: 0.5 }))
      )

      expect(exit._tag).toBe("Failure")
    }))

  it("accepts only props encoded with the component's schema", () => {
    const Other = Schema.Struct({ arrival: Schema.String })
    type PlanComponentProps = React.ComponentProps<typeof Plan>

    expectTypeOf(ClientProps.encode(PlanProps, props)).toExtend<PlanComponentProps>()
    expectTypeOf(ClientProps.encode(Other, { arrival: "x" })).not.toExtend<PlanComponentProps>()
  })
})
