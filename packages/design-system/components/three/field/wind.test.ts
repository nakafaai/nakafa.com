import { describe, expect, it } from "@effect/vitest";
import {
  WIND_HEADING,
  WIND_SHADER,
} from "@repo/design-system/components/three/field/wind";

describe("WIND_SHADER", () => {
  it("blows along a unit heading and declares the wind a shader reads", () => {
    expect(Math.hypot(...WIND_HEADING)).toBeCloseTo(1, 6);
    expect(WIND_SHADER).toContain(
      "const vec2 WIND_HEADING = vec2(0.8000, 0.6000);"
    );
    expect(WIND_SHADER).toContain("float windAt(vec2 place, float time)");
    expect(WIND_SHADER).toContain(
      "1.7000 * sin(across * 0.1300 + time * 0.2100)"
    );
    expect(WIND_SHADER).toContain("return 0.1800 + 0.8200 * push;");
  });
});
