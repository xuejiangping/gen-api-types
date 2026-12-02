import { Registry } from "./registry";
import { Runner } from "./runner";
import { Scanner } from "./scanner";


export const scanner = new Scanner()
export const registry = new Registry()
export const runner = new Runner(registry)



