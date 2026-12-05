import { DECO_NAME_C, DECO_NAME_M, removeDecoratorsFromModulePaths } from "../src";



removeDecoratorsFromModulePaths(['test/api/*.ts'], {
  classDecos: [DECO_NAME_C],
  methodDecos: [DECO_NAME_M]
})


