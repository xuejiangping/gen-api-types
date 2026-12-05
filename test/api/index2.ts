import { gen_type_c, gen_type_m } from "gen-api-types";
@gen_type_c()
class A {

  test() {

  }
  @gen_type_m({ typeName: 'xjp' })
  async test2(): Promise<xjp> {
    return Promise.resolve({ aa: 2 })
  }
}