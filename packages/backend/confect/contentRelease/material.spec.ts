import { FunctionSpec, GroupSpec } from "@confect/core";
import { ContentAuthorSchema } from "@nakafa/aksara-contracts/content";
import { ReleaseError } from "@repo/backend/confect/contentRelease/error";
import {
  materialModelValidator,
  materialNavigationValidator,
} from "@repo/backend/confect/contentRelease/material/spec";
import { appLocaleValidator } from "@repo/backend/confect/contentRelease/spec";
import { publicHeadValidator } from "@repo/backend/content/publication/spec";
import { Schema, Struct } from "effect";

const materialSummaryValidator = Schema.Struct({
  authors: ContentAuthorSchema.pipe(Schema.Array, Schema.mutable),
  // Aksara's date fields add calendar checks, which a return must not add.
  dateModified: Schema.optionalKey(Schema.String),
  datePublished: Schema.String,
  description: Schema.optionalKey(Schema.String),
  publicPath: Schema.String,
  sourcePath: Schema.String,
  title: Schema.String,
});
const materialDiscoveryValidator = Schema.Struct({
  activeReleaseId: Schema.Union([Schema.String, Schema.Null]),
  managed: Schema.Boolean,
  materials: materialSummaryValidator.pipe(Schema.Array, Schema.mutable),
});
const materialBucketValidator = Schema.Struct({
  activeReleaseId: Schema.Union([Schema.String, Schema.Null]),
  managed: Schema.Boolean,
  materials: Schema.Union([
    materialSummaryValidator.pipe(Schema.Array, Schema.mutable),
    Schema.Null,
  ]),
});
const materialBucketsValidator = Schema.Struct({
  activeReleaseId: Schema.Union([Schema.String, Schema.Null]),
  buckets: Schema.String.pipe(Schema.Array, Schema.mutable),
  managed: Schema.Boolean,
  materialCount: Schema.Finite,
});
const materialSitemapValidator = Schema.Union([
  Schema.Null,
  Schema.Struct({
    routes: Schema.Struct({
      contentKey: Schema.String,
      formerPaths: Schema.String.pipe(Schema.Array, Schema.mutable),
      lastModified: Schema.String,
      publicPath: Schema.String,
    }).pipe(Schema.Array, Schema.mutable),
  }),
]);

/** Delivers the signed lesson while navigation uses a reusable group query. */
export default GroupSpec.make()
  .addFunction(
    FunctionSpec.publicQuery({
      name: "lesson",
      args: () => ({
        appLocale: appLocaleValidator,
        publicPath: Schema.String,
      }),
      returns: () =>
        Schema.Struct({
          delivery: Schema.NullOr(publicHeadValidator),
          materialKey: Schema.Union([Schema.String, Schema.Null]),
          model: materialModelValidator.mapFields(Struct.omit(["siblingJson"])),
        }),
      error: () => ReleaseError,
    })
  )
  .addFunction(
    FunctionSpec.publicQuery({
      name: "navigation",
      args: () => ({
        appLocale: appLocaleValidator,
        expectedActiveReleaseId: Schema.String,
        materialKey: Schema.String,
      }),
      returns: () => materialNavigationValidator,
      error: () => ReleaseError,
    })
  )
  .addFunction(
    FunctionSpec.publicQuery({
      name: "bucket",
      args: () => ({
        appLocale: appLocaleValidator,
        bucket: Schema.String,
      }),
      returns: () => materialBucketValidator,
      error: () => ReleaseError,
    })
  )
  .addFunction(
    FunctionSpec.publicQuery({
      name: "latest",
      args: () => ({
        appLocale: appLocaleValidator,
        limit: Schema.Finite,
      }),
      returns: () => materialDiscoveryValidator,
      error: () => ReleaseError,
    })
  )
  .addFunction(
    FunctionSpec.publicQuery({
      name: "publication",
      args: () => ({
        appLocale: appLocaleValidator,
        expectedActiveReleaseId: Schema.optionalKey(
          Schema.Union([Schema.String, Schema.Null])
        ),
        publicPath: Schema.String,
      }),
      returns: () => materialModelValidator,
      error: () => ReleaseError,
    })
  )
  .addFunction(
    FunctionSpec.publicQuery({
      name: "sitemapBuckets",
      args: () => ({
        appLocale: appLocaleValidator,
      }),
      returns: () => materialBucketsValidator,
      error: () => ReleaseError,
    })
  )
  .addFunction(
    FunctionSpec.publicQuery({
      name: "sitemapPage",
      args: () => ({
        appLocale: appLocaleValidator,
        bucket: Schema.String.pipe(Schema.Array, Schema.mutable),
      }),
      returns: () => materialSitemapValidator,
      error: () => ReleaseError,
    })
  );
