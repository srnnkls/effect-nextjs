import * as ClientProps from "@mcrovero/effect-nextjs/ClientProps"
import * as DateTime from "effect/DateTime"
import * as Effect from "effect/Effect"
import * as Option from "effect/Option"
import { PlanProps, Span } from "../../lib/plan-props"
import { BasePage } from "../../lib/runtime"
import { Plan } from "./plan"

export const dynamic = "force-dynamic"

export default BasePage.build(() =>
  Effect.succeed(
    <Plan
      {...ClientProps.encode(PlanProps, {
        arrival: Option.some("shift-7"),
        now: DateTime.makeUnsafe("2026-12-29T10:00:00Z"),
        span: new Span({ from: "Monday", to: "Friday" })
      })}
    />
  )
)
