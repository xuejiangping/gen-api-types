import { pathToFileURL } from "node:url";

/**
 * 引入包含标记的方法的模块，触发装饰器执行，记录执行结果
 * @param modulePathSet 
 * @returns 
 */
export function importApiModule(modulePathSet: string[]) {
  return Promise.all(
    Array.from(modulePathSet).map(modulePath => import(pathToFileURL(modulePath).href))
  )

}