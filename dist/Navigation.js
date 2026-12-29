import { notFound, permanentRedirect, redirect } from "next/dist/client/components/navigation.react-server.js";
import * as RequestContext from "./RequestContext.js";
/**
 * Redirect to another route. This never returns.
 *
 * @since 0.30.0
 * @category navigation
 */
export const Redirect = (...args) => RequestContext.sync(() => redirect(...args));
/**
 * Permanent redirect (308). This never returns.
 *
 * @since 0.30.0
 * @category navigation
 */
export const PermanentRedirect = (...args) => RequestContext.sync(() => permanentRedirect(...args));
/**
 * Render the 404 page. This never returns.
 *
 * @since 0.30.0
 * @category navigation
 */
export const NotFound = /*#__PURE__*/RequestContext.sync(() => notFound());
//# sourceMappingURL=Navigation.js.map