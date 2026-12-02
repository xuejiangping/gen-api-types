// import 'reflect-metadata';

import { registry } from "../generation/index.ts";
import { createClassDecorator, createMethodDecorator } from "../utils/decoratorHelper.ts";



export interface GenTypeOptions {
  args?: any[];
  typeName?: string;
}




export const gen_type_c = createClassDecorator((ctx, options) => {
  // console.log(new Error())
})

export const gen_type_m = createMethodDecorator(async (
  { target, propertyKey, descriptor },
  { typeName, args }: GenTypeOptions = { args: [] }
) => {
  const className = typeof target == 'function' ? target.name : target.constructor.name
  const fullMethodName = `${className}.${propertyKey}`
  typeName ??= `Response_${className}_${propertyKey}`
  const handler = () => (descriptor.value).apply(target, args)
  registry.register({
    key: descriptor.value,
    meta: { typeName, name: fullMethodName, handler }
  })
})

