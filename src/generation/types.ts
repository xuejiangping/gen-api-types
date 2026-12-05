


export type Task = CallableFunction

export type ApiMethod<T = any> = () => (T | PromiseLike<T>)


export type ExecuteApiMethodResult = {
  data?: any, typeName: string, fullMethodName: string, error?: any
}

/**
 *  类名+方法名, 
 * className.methodNams
 *  */
export type FullMethodName = string
export type ScannerModuleMap = Map<string, Set<FullMethodName>>