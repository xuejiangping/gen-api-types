// import 'reflect-metadata';

import { registry } from "../generation/index.ts";
import { createClassDecorator, createMethodDecorator } from "../utils/decoratorHelper.ts";

// 定义一个唯一的metadata key


export interface GenTypeOptions {
  args?: any[];
  typeName?: string;
}






export const gen_type_c = createClassDecorator((ctx, options) => {

})
import.meta.url
export const gen_type_m = createMethodDecorator(async (
  { target, propertyKey, descriptor },
  { typeName, args }: GenTypeOptions = { args: [] }
) => {
  const className = typeof target == 'function' ? target.name : target.constructor.name
  const fullMethodName = `${className}.${propertyKey}`
  typeName ??= `Response_${className}_${propertyKey}`
  const handler = () => (descriptor.value).apply(target, args)
  registry.register({
    key: `${import.meta.url}-${fullMethodName}`,
    meta: { typeName, name: fullMethodName, handler }
  })
})

