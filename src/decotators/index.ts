// import 'reflect-metadata';

import { registry } from "../generation/index.ts";
import { traverseSourceFiles } from "../generation/scanner.ts";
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





interface DecoratorsToRemove {
  classDecos?: string[]
  methodDecos?: string[]
}
/**
 * 删除模块中的装饰器
 * @param decoratorsToRemove 需要删除的装饰器
 */
export async function removeDecoratorsFromModulePaths(
  modulePaths: string[],
  decoratorsToRemove: DecoratorsToRemove = {}
): Promise<void> {
  let savePromise: Promise<void> | undefined

  traverseSourceFiles(modulePaths, {
    onTraverseClass(cdl) {
      decoratorsToRemove.classDecos?.forEach(decoName => cdl.getDecorator(decoName)?.remove())
    },
    onTraverseMethod(mdl) {
      decoratorsToRemove.methodDecos?.forEach(decoName => mdl.getDecorator(decoName)?.remove())
    },
    onTraverseEnd(project) {
      savePromise = project.save()
    }
  })

  if (!savePromise) {
    throw new Error('[removeDecoratorsFromModulePaths] project traversal did not complete')
  }

  await savePromise
}
