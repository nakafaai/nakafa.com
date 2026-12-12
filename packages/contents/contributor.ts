import { Schema, Struct } from "effect";

const UrlStringSchema = Schema.String.pipe(
  Schema.check(
    Schema.makeFilter((value) => URL.canParse(value), {
      message: "Expected a valid URL.",
    })
  )
);
const CONTRIBUTOR_TYPES = ["official", "former-official", "community"] as const;

/** A line a person gives about themself: trimmed, never empty. */
const ContributorTextSchema = Schema.Trimmed.check(Schema.isNonEmpty());

/** One short paragraph about a person in each language of the site, written or approved by them. */
const ContributorBioSchema = Schema.Struct({
  de: ContributorTextSchema,
  en: ContributorTextSchema,
  id: ContributorTextSchema,
  ms: ContributorTextSchema,
});

const ContributorSchema = Schema.Struct({
  name: Schema.String,
  username: Schema.String,
  type: Schema.Literals(CONTRIBUTOR_TYPES),
  /** Who the person is and what they bring to the lessons, shown on the contributors page. */
  bio: Schema.optional(ContributorBioSchema),
  /** Degrees, posts or certificates that qualify the person, each as its holder writes it, such as "B.Sc. Physics, Universitas Indonesia". */
  credentials: ContributorTextSchema.pipe(Schema.Array, Schema.optional),
  /** The subjects whose lessons the person checks before they are published, by material domain, such as `physics`. */
  reviews: Schema.String.pipe(Schema.Array, Schema.optional),
  social: Schema.optional(
    Schema.Struct({
      twitter: Schema.optional(UrlStringSchema),
      github: Schema.optional(UrlStringSchema),
      linkedin: Schema.optional(UrlStringSchema),
    }).pipe((schema) => schema.mapFields(Struct.map(Schema.mutableKey)))
  ),
}).pipe((schema) => schema.mapFields(Struct.map(Schema.mutableKey)));
export type Contributor = typeof ContributorSchema.Type;
