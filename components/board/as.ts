import type { AsMap, Kind } from "./types";

/**
 * Builds a figure's object map from block-id patterns: the first pattern that matches a block's id
 * decides which object it is drawn as. Blocks that name their own `kind` keep it.
 * Define the result at module level so the Board doesn't redraw on every render.
 */
export function objects(rules: Array<[RegExp, Kind]>): AsMap {
  return (b) => rules.find(([re]) => re.test(b.id))?.[1];
}
