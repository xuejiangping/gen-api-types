import { EXEC_TIMEOUT } from "../constant"
import { executeApiMethod } from "../utils"
import { Registry } from "./registry"


export class Runner {
  constructor(private registry: Registry) {
  }

  run() {
    return Promise.all(
      this.registry.taskMetas.map(async ({ name: fullMethodName, handler, typeName }) => {
        try {
          const data = await executeApiMethod({ timeout: EXEC_TIMEOUT, method: handler })
          return { data, typeName, fullMethodName }
        } catch (error) {
          console.error(`❌ ${fullMethodName} execute error:`, error)
          return { error, fullMethodName, typeName }
        } finally {
          // executeState.complete(resultInfo!)
        }
      })

    )
  }
}