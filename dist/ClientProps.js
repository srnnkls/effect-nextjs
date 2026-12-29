import * as Schema from "effect/Schema";
import { createElement, useMemo } from "react";
/** Prepares props on the server: `<Plan {...ClientProps.encode(PlanProps, { arrival })} />`. */
export const encode = (schema, props) => ({
  encoded: Schema.encodeSync(Schema.toCodecJson(schema))(props)
});
/** A client component whose props are the schema's own types, the same ones until the server sends new ones. */
export const component = (schema, Component) => {
  const decode = Schema.decodeUnknownSync(Schema.toCodecJson(schema));
  return function DecodedProps({
    children,
    encoded
  }) {
    const props = useMemo(() => decode(encoded), [encoded]);
    return createElement(Component, props, children);
  };
};
//# sourceMappingURL=ClientProps.js.map