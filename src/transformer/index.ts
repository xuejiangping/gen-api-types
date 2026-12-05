import { DECO_NAME_C } from "../constant"
import { getFullMethodName, traverseSourceFiles } from "../generation/scanner"
import { ExecuteApiMethodResult, ScannerModuleMap } from "../generation/types"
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
 * 补全api方法签名返回类型
 * 
 * @description fullMethodName 非常重要，用来匹配模块中的方法
 * 由于 fullMethodName由 className+methodName 组成，所以如果不同模块下存在 同名类+同名方法，
 * 会导致匹配出错，比如：将A模块下classA.methodB的类型Type_A 写到B模块下 lassA.methodB
 */
export async function completeReturnTypeToApiMethod(scannerModuleMap: ScannerModuleMap, typeList: TypeList) {
  let savePromise: Promise<void> | undefined
  traverseSourceFiles([...scannerModuleMap.keys()], {
    onTraverseClass(cdl) {
      return Boolean(cdl.getDecorator(DECO_NAME_C))
    },
    onTraverseMethod(mdl, cdl) {
      const oldReturnTypeText = mdl?.getReturnType().getText()
      const isAsync = oldReturnTypeText?.startsWith('Promise<') || mdl?.isAsync()
      const fullMethodName = getFullMethodName(cdl, mdl)
      const typeName = typeList.find(item => item.fullMethodName === fullMethodName)?.typeName
      if (typeName) {
        mdl.setReturnType(isAsync ? `Promise<${typeName}>` : typeName)
      }
    },
    onTraverseEnd(project) {
      savePromise = project.save()
    }
  })

  if (!savePromise) {
    throw new Error('[completeReturnTypeToApiMethod] traverseModuleMap failed')
  }
  await savePromise
}