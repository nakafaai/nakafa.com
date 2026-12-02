import { providerCompatibleObjectSchema } from "@repo/backend/confect/nina/contract/provider";
import { createEffectSchema } from "@repo/backend/confect/nina/contract/sdk";
import { MathAlgebraInputSchema } from "@repo/math/schema/tool/algebra";
import { MathArithmeticInputSchema } from "@repo/math/schema/tool/arithmetic";
import { MathCalculusInputSchema } from "@repo/math/schema/tool/calculus";
import { MathDiscreteInputSchema } from "@repo/math/schema/tool/discrete";
import { MathEquationInputSchema } from "@repo/math/schema/tool/equation";
import { MathGeometryInputSchema } from "@repo/math/schema/tool/geometry";
import { MathMatrixInputSchema } from "@repo/math/schema/tool/matrix";
import { MathProbabilityInputSchema } from "@repo/math/schema/tool/probability";
import { MathSeriesInputSchema } from "@repo/math/schema/tool/series";
import { MathStatisticsInputSchema } from "@repo/math/schema/tool/statistics";
import { Result } from "effect";

export const mathArithmeticInput = createEffectSchema(
  MathArithmeticInputSchema
);
export const mathAlgebraInput = createEffectSchema(
  MathAlgebraInputSchema,
  MathAlgebraInputSchema.pipe(providerCompatibleObjectSchema, Result.getOrThrow)
);
export const mathEquationInput = createEffectSchema(
  MathEquationInputSchema,
  MathEquationInputSchema.pipe(
    providerCompatibleObjectSchema,
    Result.getOrThrow
  )
);
export const mathCalculusInput = createEffectSchema(MathCalculusInputSchema);
export const mathSeriesInput = createEffectSchema(
  MathSeriesInputSchema,
  MathSeriesInputSchema.pipe(providerCompatibleObjectSchema, Result.getOrThrow)
);
export const mathMatrixInput = createEffectSchema(
  MathMatrixInputSchema,
  MathMatrixInputSchema.pipe(providerCompatibleObjectSchema, Result.getOrThrow)
);
export const mathStatisticsInput = createEffectSchema(
  MathStatisticsInputSchema,
  MathStatisticsInputSchema.pipe(
    providerCompatibleObjectSchema,
    Result.getOrThrow
  )
);
export const mathProbabilityInput = createEffectSchema(
  MathProbabilityInputSchema,
  MathProbabilityInputSchema.pipe(
    providerCompatibleObjectSchema,
    Result.getOrThrow
  )
);
export const mathGeometryInput = createEffectSchema(
  MathGeometryInputSchema,
  MathGeometryInputSchema.pipe(
    providerCompatibleObjectSchema,
    Result.getOrThrow
  )
);
export const mathDiscreteInput = createEffectSchema(
  MathDiscreteInputSchema,
  MathDiscreteInputSchema.pipe(
    providerCompatibleObjectSchema,
    Result.getOrThrow
  )
);
