import { Schema, Struct } from "effect";

const UrlStringSchema = Schema.String.pipe(
  Schema.check(
    Schema.makeFilter((value) => URL.canParse(value), {
      message: "Expected a valid URL.",
    })
  )
);
const CONTRIBUTOR_TYPES = ["official", "former-official", "community"] as const;

/** One short paragraph about a person in each language of the site, written or approved by them. */
const ContributorBioSchema = Schema.Struct({
  de: Schema.Trimmed.check(Schema.isNonEmpty()),
  en: Schema.Trimmed.check(Schema.isNonEmpty()),
  id: Schema.Trimmed.check(Schema.isNonEmpty()),
  ms: Schema.Trimmed.check(Schema.isNonEmpty()),
});

const ContributorSchema = Schema.Struct({
  name: Schema.String,
  username: Schema.String,
  type: Schema.Literals(CONTRIBUTOR_TYPES),
  /** Who the person is and what they bring to the lessons, shown on the contributors page. */
  bio: Schema.optional(ContributorBioSchema),
  /** Degrees, posts or certificates that qualify the person, each as its holder writes it, such as "B.Sc. Physics, Universitas Indonesia". */
  credentials: Schema.optional(
    Schema.Array(Schema.Trimmed.check(Schema.isNonEmpty()))
  ),
  /** The subjects whose lessons the person checks before they are published, by material domain, such as `physics`. */
  reviews: Schema.optional(Schema.Array(Schema.String)),
  social: Schema.optional(
    Schema.Struct({
      twitter: Schema.optional(UrlStringSchema),
      github: Schema.optional(UrlStringSchema),
      linkedin: Schema.optional(UrlStringSchema),
    }).pipe((schema) => schema.mapFields(Struct.map(Schema.mutableKey)))
  ),
}).pipe((schema) => schema.mapFields(Struct.map(Schema.mutableKey)));
export type Contributor = typeof ContributorSchema.Type;
