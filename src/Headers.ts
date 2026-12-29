/**
 * @since 0.30.0
 */
import type { Effect } from "effect"
import { cookies, draftMode, headers } from "next/headers.js"
import * as RequestContext from "./RequestContext.js"

/**
 * Access request cookies.
 *
 * @since 0.30.0
 * @category request
 */
export const Cookies: Effect.Effect<Awaited<ReturnType<typeof cookies>>, never, never> = RequestContext.promise(() =>
  cookies()
)

/**
 * Access request headers.
 *
 * @since 0.30.0
 * @category request
 */
export const Headers: Effect.Effect<Awaited<ReturnType<typeof headers>>, never, never> = RequestContext.promise(() =>
  headers()
)

/**
 * Access draft mode helpers.
 *
 * @since 0.30.0
 * @category request
 */
export const DraftMode: Effect.Effect<Awaited<ReturnType<typeof draftMode>>, never, never> = RequestContext.promise(
  () => draftMode()
)
