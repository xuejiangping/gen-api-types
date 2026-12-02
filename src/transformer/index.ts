import { Project } from "ts-morph"
import { ExecuteApiMethodResult, ScanModuleMap } from "../generation/types"
import { SourceList, TypeTransformer } from "./typeTransformer"



/**
 * 生成类型文件
 * @param isExported 生成类型是否导出
 */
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
 * 自动补全api方法返回类型
 * 
 * @description fullMethodName 非常重要，用来匹配模块中的方法
 * 由于 fullMethodName由 className+methodName 组成，所以如果不同模块下存在 同名类+同名方法，
 * 会导致匹配出错，比如：将A模块下classA.methodB的类型Type_A 写到B模块下 lassA.methodB
 */
export async function completeReturnTypeToApiMethod(moduleMap: ScanModuleMap, typeList: TypeList) {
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