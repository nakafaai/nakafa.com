import { FunctionSpec, GroupSpec } from "@confect/core";
import { ReleaseError } from "@repo/backend/confect/contentRelease/error";
import { appLocaleValidator } from "@repo/backend/confect/contentRelease/spec";
import { Schema } from "effect";

const programCatalogValidator = Schema.Struct({
  activeManifestHash: Schema.Union([Schema.String, Schema.Null]),
  activeReleaseId: Schema.Union([Schema.String, Schema.Null]),
  managed: Schema.Boolean,
  programJson: Schema.String.pipe(Schema.Array, Schema.mutable),
  routeJson: Schema.String.pipe(Schema.Array, Schema.mutable),
  snapshotId: Schema.Union([Schema.String, Schema.Null]),
  sourceRevision: Schema.Union([Schema.String, Schema.Null]),
});
const programRouteValidator = Schema.Struct({
  activeManifestHash: Schema.Union([Schema.String, Schema.Null]),
  activeReleaseId: Schema.Union([Schema.String, Schema.Null]),
  alternateJson: Schema.String.pipe(Schema.Array, Schema.mutable),
  ancestorJson: Schema.String.pipe(Schema.Array, Schema.mutable),
  childJson: Schema.String.pipe(Schema.Array, Schema.mutable),
  contextJson: Schema.String.pipe(Schema.Array, Schema.mutable),
  groupJson: Schema.String.pipe(Schema.Array, Schema.mutable),
  managed: Schema.Boolean,
  materialJson: Schema.String.pipe(Schema.Array, Schema.mutable),
  programJson: Schema.Union([Schema.String, Schema.Null]),
  routeJson: Schema.Union([Schema.String, Schema.Null]),
  snapshotId: Schema.Union([Schema.String, Schema.Null]),
  sourceRevision: Schema.Union([Schema.String, Schema.Null]),
});
const programPlacementValidator = Schema.Struct({
  ancestorJson: Schema.String.pipe(Schema.Array, Schema.mutable),
  groupJson: Schema.String,
  mappingJson: Schema.String,
  parentJson: Schema.String,
  resolvedCanonicalPath: Schema.String,
});
const programPathValidator = Schema.Struct({
  managed: Schema.Boolean,
  routeJson: Schema.Union([Schema.String, Schema.Null]),
});
const programBucketsValidator = Schema.Struct({
  buckets: Schema.String.pipe(Schema.Array, Schema.mutable),
  managed: Schema.Boolean,
  routeCount: Schema.Finite,
});
const programSitemapValidator = Schema.Union([
  Schema.Null,
  Schema.Struct({
    routes: Schema.Struct({
      publicPath: Schema.String,
    }).pipe(Schema.Array, Schema.mutable),
  }),
]);

/** Returns the bounded learning-program catalog and localized root routes. */
export default GroupSpec.make()
  .addFunction(
    FunctionSpec.publicQuery({
      name: "catalog",
      args: () => ({
        appLocale: appLocaleValidator,
      }),
      returns: () => programCatalogValidator,
      error: () => ReleaseError,
    })
  )
  .addFunction(
    FunctionSpec.publicQuery({
      name: "placements",
      args: () => ({
        expectedActiveReleaseId: Schema.optionalKey(
          Schema.Union([Schema.String, Schema.Null])
        ),
        appLocale: appLocaleValidator,
        contentKey: Schema.String,
        materialKey: Schema.String,
        parentPath: Schema.String,
        publicPath: Schema.String,
      }),
      returns: () =>
        programPlacementValidator.pipe(Schema.Array, Schema.mutable),
      error: () => ReleaseError,
    })
  )
  .addFunction(
    FunctionSpec.publicQuery({
      name: "path",
      args: () => ({
        appLocale: appLocaleValidator,
        publicPath: Schema.String,
      }),
      returns: () => programPathValidator,
      error: () => ReleaseError,
    })
  )
  .addFunction(
    FunctionSpec.publicQuery({
      name: "route",
      args: () => ({
        appLocale: appLocaleValidator,
        publicPath: Schema.String,
      }),
      returns: () => programRouteValidator,
      error: () => ReleaseError,
    })
  )
  .addFunction(
    FunctionSpec.publicQuery({
      name: "sitemapBuckets",
      args: () => ({
        appLocale: appLocaleValidator,
      }),
      returns: () => programBucketsValidator,
      error: () => ReleaseError,
    })
  )
  .addFunction(
    FunctionSpec.publicQuery({
      name: "sitemapPage",
      args: () => ({
        appLocale: appLocaleValidator,
        bucket: Schema.String,
      }),
      returns: () => programSitemapValidator,
      error: () => ReleaseError,
    })
  );
