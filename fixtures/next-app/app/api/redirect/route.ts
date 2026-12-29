import { Redirect } from "@mcrovero/effect-nextjs/Navigation"
import { BaseRoute } from "../../../lib/runtime"

export const dynamic = "force-dynamic"

export const GET = BaseRoute.build(() => Redirect("/redirect-target"))
