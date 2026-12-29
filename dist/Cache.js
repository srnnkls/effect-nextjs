import { revalidatePath, revalidateTag } from "next/cache.js";
import * as RequestContext from "./RequestContext.js";
/**
 * Revalidate a specific path.
 *
 * @since 0.30.0
 * @category cache
 */
export const RevalidatePath = (...args) => RequestContext.sync(() => revalidatePath(...args));
/**
 * Revalidate a cache tag.
 *
 * @since 0.30.0
 * @category cache
 */
export const RevalidateTag = (...args) => RequestContext.sync(() => revalidateTag(...args));
//# sourceMappingURL=Cache.js.map