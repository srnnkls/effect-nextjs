"use client"

import * as ClientProps from "@mcrovero/effect-nextjs/ClientProps"
import * as DateTime from "effect/DateTime"
import * as Option from "effect/Option"
import { PlanProps } from "../../lib/plan-props"

export const Plan = ClientProps.component(PlanProps, ({ arrival, now, span }) => (
  <pre id="payload">
    {JSON.stringify({
      arrival: Option.match(arrival, { onNone: () => "None", onSome: (shift) => `Some(${shift})` }),
      day: DateTime.formatIsoDateUtc(now),
      span: span.label
    })}
  </pre>
))
