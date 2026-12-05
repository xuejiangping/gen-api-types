// import 'reflect-metadata';

import { registry } from "../generation/index.ts";
import { traverseSourceFiles } from "../generation/scanner.ts";
import { ScannerModuleMap } from "../generation/types.ts";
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
  classDecos: string[]
  methodDecos: string[]
}
/**
 * 删除 scannerModuleMap 模块的装饰器
 */
export function removeDecorators(scannerModuleMap: ScannerModuleMap, decoratorsToRemove: DecoratorsToRemove) {

  traverseSourceFiles([...scannerModuleMap.keys()], {
    onTraverseClass(cdl) {
      decoratorsToRemove.classDecos.forEach(decoName => cdl.getDecorator(decoName)?.remove())

    },
    onTraverseMethod(mdl) {
      decoratorsToRemove.methodDecos.forEach(decoName => mdl.getDecorator(decoName)?.remove())
    },
    onTraverseEnd(project) {
      project.save().catch(err => console.error('[removeDecorators] project save failed'))
    }
  })
}
