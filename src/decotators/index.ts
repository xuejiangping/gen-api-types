// import 'reflect-metadata';

import { executeState } from "../state/index.ts";
import { createClassDecorator, createMethodDecorator } from "../utils/decoratorHelper.ts";
import { executeApiMethod } from "../utils/index.ts";

// 定义一个唯一的metadata key


export interface GenTypeOptions {
  args?: any[];
  typeName?: string;
}


const EXEC_TIMEOUT = 5_000




export const gen_type_c = createClassDecorator((ctx, options) => {

})

export const gen_type_m = createMethodDecorator(async (
  { target, propertyKey, descriptor },
  { typeName, args }: GenTypeOptions = { args: [] }
) => {
  const className = typeof target == 'function' ? target.name : target.constructor.name
  const fullMethodName = `${className}.${propertyKey}`
  console.log('fullMethodName', fullMethodName)
  typeName ??= `Response_${className}_${propertyKey}`
  let resultInfo = null
  try {
    const apiMethod = descriptor.value as Function
    // console.log(`🔍 Calling ${fullMethodName} with args:`, args);

    const data = await executeApiMethod({
      timeout: EXEC_TIMEOUT,
      method: () => apiMethod.apply(target, args)
    })

    resultInfo = { data, typeName, fullMethodName }
  } catch (error) {
    console.error(`❌ ${fullMethodName} execute error:`, error)
    resultInfo = { error, fullMethodName, typeName }
  } finally {
    executeState.complete(resultInfo!)
  }
})

// export const gen_type_c = GatDecorator[DECO_NAME_C]
// export const gen_type_m = GatDecorator[DECO_NAME_M]