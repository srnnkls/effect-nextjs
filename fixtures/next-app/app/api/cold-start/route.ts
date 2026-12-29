import * as RequestState from "@mcrovero/effect-nextjs/Headers"
import * as Effect from "effect/Effect"
import { SlowRoute } from "../../../lib/slow-runtime"

export const dynamic = "force-dynamic"

export const GET = SlowRoute.build(() =>
  Effect.map(RequestState.Headers, (headers) => Response.json({ requestId: headers.get("x-request-id") }))
)
