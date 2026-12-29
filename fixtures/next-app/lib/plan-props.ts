import * as Schema from "effect/Schema"

export class Span extends Schema.Class<Span>("Span")({ from: Schema.String, to: Schema.String }) {
  get label() {
    return `${this.from} to ${this.to}`
  }
}

export const PlanProps = Schema.Struct({
  arrival: Schema.Option(Schema.String),
  now: Schema.DateTimeUtc,
  span: Span
})
