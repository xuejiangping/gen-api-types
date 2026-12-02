import { Project } from "ts-morph"
import { ExecuteApiMethodResult, ScanModuleMap } from "../generation/types"
import { SourceList, TypeTransformer } from "./typeTransformer"

export async function createDeclarationFile(executeList: ExecuteApiMethodResult[], out_put_target: string, isExported: boolean) {




  const ttf = new TypeTransformer({ filePath: out_put_target, isExported })

  const sourceList: SourceList = executeList.map(({ data, typeName }) => ({ value: data, typeName }))
  await ttf.transform(sourceList)

}

type TypeList = {
  fullMethodName: string
  typeName: string
}[]


/**
 * 自动补全api模块中标记类的类型
 */
export async function completeTypeToApiMethod(moduleMap: ScanModuleMap, typeList: TypeList) {
  const p = new Project()
  moduleMap.forEach((fullMethods, modulePath) => {
    const sf = p.addSourceFileAtPath(modulePath)
    fullMethods.forEach(fullMethodName => {
      const [className, methodName] = fullMethodName.split('.')
      const cs = sf.getClass(className)
      const m = cs?.getMethod(methodName)
      const oldReturnTypeText = m?.getReturnType().getText()
      const isAsync = oldReturnTypeText?.startsWith('Promise<') || m?.isAsync()
      const typeName = typeList.find(item => item.fullMethodName === fullMethodName)?.typeName
      if (m && typeName) {
        m?.setReturnType(isAsync ? `Promise<${typeName}>` : typeName)
      }


    })
  })
  return p.save()
}