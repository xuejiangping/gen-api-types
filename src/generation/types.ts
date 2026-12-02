


export type Task = CallableFunction

export type ApiMethod<T = any> = () => (T | PromiseLike<T>)


export type ExecuteApiMethodResult = {
  data?: any, typeName: string, fullMethodName: string, error?: any
}


export type ScanModuleMap = Map<string, Set<string>>