import { promiseWithResolvers } from "../utils/index.ts"

export type ExecuteApiMethodResult = {
  data?: any, typeName: string, fullMethodName: string, error?: any
}






export class ExecuteState {
  private resultList: ExecuteApiMethodResult[] = []
  private taskList: string[] = []
  private readonly promiseWithResolvers = promiseWithResolvers<ExecuteApiMethodResult[]>()

  addTask(taskName: string) {
    this.taskList.push(taskName)
  }

  complete(result: ExecuteApiMethodResult) {
    this.resultList.push(result)
    if (this.resultList.length === this.taskList.length) {
      this.promiseWithResolvers.resolve(this.resultList)
    }
  }

  get promise() {
    return this.promiseWithResolvers.promise
  }

}

export const executeState = new ExecuteState()
