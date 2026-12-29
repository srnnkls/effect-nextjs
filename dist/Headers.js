import { cookies, draftMode, headers } from "next/headers.js";
import * as RequestContext from "./RequestContext.js";
/**
 * Access request cookies.
 *
 * @since 0.30.0
 * @category request
 */
export const Cookies = /*#__PURE__*/RequestContext.promise(() => cookies());
/**
 * Access request headers.
 *
 * @since 0.30.0
 * @category request
 */
export const Headers = /*#__PURE__*/RequestContext.promise(() => headers());
/**
 * Access draft mode helpers.
 *
 * @since 0.30.0
 * @category request
 */
export const DraftMode = /*#__PURE__*/RequestContext.promise(() => draftMode());
//# sourceMappingURL=Headers.js.map