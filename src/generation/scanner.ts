import { Project } from "ts-morph";
import { DECO_NAME_C, DECO_NAME_M } from "../constant";
import { ScanModuleMap } from "./types";




export class Scanner {
  constructor(public ts_config_path?: string) { }
  public cacheResult: ScanModuleMap | null = null
  /** 
   * 扫描指定的源文件路径，查找被装饰器标记的类和方法，并返回一个映射，键为模块路径，值为该模块中被标记的方法集合。
   * @param sourceFilesGlob 
   * @returns modulepath -> methods
   */
  scan(sourceFilesGlob: string[]) {
    const moduleMap: ScanModuleMap = new Map()
    const project = new Project({ tsConfigFilePath: this.ts_config_path, });
    project.addSourceFilesAtPaths(sourceFilesGlob);
    project.createWriter()
    for (const sourceFile of project.getSourceFiles()) {
      const classes = sourceFile.getClasses();
      for (const classDeclaration of classes) {
        const c_deco = classDeclaration.getDecorator(DECO_NAME_C)
        if (!c_deco) continue
        const methods = classDeclaration.getMethods();
        for (const method of methods) {
          const m_deco = method.getDecorator(DECO_NAME_M)
          if (!m_deco) continue
          const className = classDeclaration.getName()!;
          const methodName = method.getName();
          const fullMethodName = `${className}.${methodName}`;
          const modulePath = sourceFile.getFilePath()
          const methods = moduleMap.get(modulePath) ?? new Set()
          methods.add(fullMethodName)
          moduleMap.set(modulePath, methods)
        }
      }
    }
    this.cacheResult = moduleMap
    return moduleMap
  }

  get methods() {
    return Array.from(this.cacheResult?.values()!).flatMap(item => [...item])
  }




}