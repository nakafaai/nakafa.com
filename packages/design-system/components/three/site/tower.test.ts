// @vitest-environment node

import { describe, expect, it } from "@effect/vitest";
import {
  BAY,
  BOARD,
  bearerOf,
  deckBoards,
  HEAD,
  TUBE,
  towerTubes,
} from "@repo/design-system/components/three/site/tower";
import { Array as Arr } from "effect";

describe("a scaffold tower", () => {
  it("stands four standards from the ground to its full height", () => {
    const standards = Arr.filter(
      towerTubes(5),
      ([from, to]) => from[1] === 0 && to[1] === BAY.tall
    );
    expect(standards).toHaveLength(4);
  });

  it("carries the deck's boards on a ring a board and a tube under its surface", () => {
    expect(bearerOf(5)).toBeCloseTo(5 - BOARD.thick - TUBE, 10);
    const level = Arr.filter(
      towerTubes(5),
      ([from, to]) =>
        from[1] === to[1] && from[1] > 4.6 && from[1] < bearerOf(5)
    );
    expect(level).toHaveLength(0);
  });

  it("leaves the side the load comes in over open between the deck and the head ring", () => {
    const rails = Arr.filter(
      towerTubes(5),
      ([from, to]) => from[1] === to[1] && from[1] > 5 && from[1] < 5 + HEAD
    );
    expect(rails).toHaveLength(6);
    expect(
      Arr.some(
        rails,
        ([from, to]) => from[0] === BAY.wide && to[0] === BAY.wide
      )
    ).toBe(false);
    const head = Arr.filter(
      towerTubes(5),
      ([from, to]) => from[1] === 5 + HEAD && to[1] === 5 + HEAD
    );
    expect(head).toHaveLength(4);
  });

  it("boards the deck edge to edge inside the tower", () => {
    const boards = deckBoards();
    expect(boards.length).toBeGreaterThan(3);
    expect(Arr.every(boards, (z) => z - BOARD.wide / 2 > 0)).toBe(true);
    expect(Arr.every(boards, (z) => z + BOARD.wide / 2 < BAY.deep)).toBe(true);
  });
});
