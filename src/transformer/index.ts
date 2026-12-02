import { ExecuteApiMethodResult } from "../generation/types"
import { TypeTransformer } from "./typeTransformer"

export function createDeclarationFile(executeList: ExecuteApiMethodResult[], out_put_target: string, isExported: boolean) {
  const ttf = new TypeTransformer({ filePath: out_put_target, isExported })
  const tasks = executeList.map(async ({ data, typeName, fullMethodName }) => {
    try {
      await ttf.transform(data, typeName)
      return { fullMethodName }
    } catch (error) {
      console.error('transform error', error)
      return { fullMethodName, error }
    }
  })
  return Promise.all(tasks)
}

