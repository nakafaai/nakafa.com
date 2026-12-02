import { describe, expect, it } from "@effect/vitest";
import type { IsomerCompound } from "@repo/design-system/components/contents/chemistry/isomer/model";
import {
  isUnsaturated,
  labelAnchors,
  moleculeOf,
  stemTarget,
} from "@repo/design-system/components/contents/chemistry/isomer/model";
import { Array as Arr } from "effect";

const COMPOUNDS: readonly IsomerCompound[] = [
  "butane",
  "methylpropane",
  "but1ene",
  "but2ene",
];

/** The lengths of a molecule's bonds between two atoms of the given elements, in angstrom. */
function lengthsOf(compound: IsomerCompound, first: string, second: string) {
  const molecule = moleculeOf(compound);
  return Arr.flatMap(molecule.bonds, (bond) => {
    const from = molecule.atoms[bond.from];
    const to = molecule.atoms[bond.to];
    if (
      from === undefined ||
      to === undefined ||
      from.element !== first ||
      to.element !== second
    ) {
      return [];
    }
    return [
      {
        length: Math.hypot(
          from.at[0] - to.at[0],
          from.at[1] - to.at[1],
          from.at[2] - to.at[2]
        ),
        order: bond.order,
      },
    ];
  });
}

describe("alkane alkene isomer model", () => {
  it("distinguishes saturated C4 alkanes from unsaturated C4 alkenes", () => {
    expect(isUnsaturated("butane")).toBe(false);
    expect(isUnsaturated("methylpropane")).toBe(false);
    expect(isUnsaturated("but1ene")).toBe(true);
    expect(isUnsaturated("but2ene")).toBe(true);
  });

  it("gives each isomer its molecular formula", () => {
    const count = (compound: IsomerCompound, element: string) =>
      Arr.filter(moleculeOf(compound).atoms, (atom) => atom.element === element)
        .length;
    expect(count("butane", "C")).toBe(4);
    expect(count("butane", "H")).toBe(10);
    expect(count("methylpropane", "H")).toBe(10);
    expect(count("but1ene", "H")).toBe(8);
    expect(count("but2ene", "H")).toBe(8);
  });

  it("draws real bond lengths, the double bond shortest", () => {
    expect(
      Arr.map(lengthsOf("butane", "C", "C"), (bond) => bond.length)
    ).toEqual([
      expect.closeTo(1.53, 5),
      expect.closeTo(1.53, 5),
      expect.closeTo(1.53, 5),
    ]);
    expect(
      Arr.map(lengthsOf("methylpropane", "C", "C"), (bond) => bond.length)
    ).toEqual([
      expect.closeTo(1.53, 5),
      expect.closeTo(1.53, 5),
      expect.closeTo(1.53, 5),
    ]);
    expect(lengthsOf("but1ene", "C", "C")).toEqual([
      { length: expect.closeTo(1.34, 5), order: 2 },
      { length: expect.closeTo(1.5, 5), order: 1 },
      { length: expect.closeTo(1.53, 5), order: 1 },
    ]);
    expect(lengthsOf("but2ene", "C", "C")[1]).toEqual({
      length: expect.closeTo(1.34, 5),
      order: 2,
    });
    expect(lengthsOf("butane", "C", "H")[0]?.length).toBeCloseTo(1.09, 2);
  });

  it("bends the chain by its real angles", () => {
    const [first, second, third] = moleculeOf("but2ene").atoms;
    const bend = (compound: IsomerCompound) => {
      const [a, b, c] = moleculeOf(compound).atoms;
      if (a === undefined || b === undefined || c === undefined) {
        return 0;
      }
      const toA = [a.at[0] - b.at[0], a.at[1] - b.at[1]] as const;
      const toC = [c.at[0] - b.at[0], c.at[1] - b.at[1]] as const;
      return (
        (Math.acos(
          (toA[0] * toC[0] + toA[1] * toC[1]) /
            (Math.hypot(...toA) * Math.hypot(...toC))
        ) *
          180) /
        Math.PI
      );
    };
    expect(first?.element).toBe("C");
    expect(second?.element).toBe("C");
    expect(third?.element).toBe("C");
    expect(bend("butane")).toBeCloseTo(112, 5);
    expect(bend("but2ene")).toBeCloseTo(124, 5);
  });

  it("anchors the brass stem inside a real carbon atom for every isomer", () => {
    for (const compound of COMPOUNDS) {
      const target = stemTarget(compound);
      const carbons = Arr.filter(
        moleculeOf(compound).atoms,
        (atom) => atom.element === "C"
      );
      expect(
        Arr.some(
          carbons,
          (atom) =>
            Math.hypot(
              atom.at[0] - target[0],
              atom.at[1] - target[1],
              atom.at[2] - target[2]
            ) < 1e-9
        )
      ).toBe(true);
    }
  });

  it("places label anchors on separated real atoms and the featured bond", () => {
    for (const compound of COMPOUNDS) {
      const anchors = labelAnchors(compound);
      const molecule = moleculeOf(compound);
      expect(
        Arr.some(
          molecule.atoms,
          (atom) =>
            atom.element === "C" &&
            Math.hypot(
              atom.at[0] - anchors.carbon[0],
              atom.at[1] - anchors.carbon[1],
              atom.at[2] - anchors.carbon[2]
            ) < 1e-9
        )
      ).toBe(true);
      expect(
        Arr.some(
          molecule.atoms,
          (atom) =>
            atom.element === "H" &&
            Math.hypot(
              atom.at[0] - anchors.hydrogen[0],
              atom.at[1] - anchors.hydrogen[1],
              atom.at[2] - anchors.hydrogen[2]
            ) < 1e-9
        )
      ).toBe(true);
      expect(anchors.hydrogen[0]).toBeGreaterThan(anchors.carbon[0]);
      expect(anchors.bond[0]).toBeGreaterThan(-2.5);
      expect(anchors.bond[0]).toBeLessThan(2.5);
    }
  });
});
