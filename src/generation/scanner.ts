import { ClassDeclaration, MethodDeclaration, Project, SourceFile } from "ts-morph";
import { DECO_NAME_C, DECO_NAME_M } from "../constant";
import { ScannerModuleMap } from "./types";


interface TraverseHooks<T1 = any, T2 = any, T3 = any> {
  onTraverseSourceFile?(sf: SourceFile): T1
  onTraverseClass?(cdl: ClassDeclaration, sf: SourceFile, lastResult?: T1): T2
  onTraverseMethod?(mdl: MethodDeclaration, cdl: ClassDeclaration, sf: SourceFile, lastResult?: T2): T3
  onTraverseEnd?(project: Project): void
}



export class Scanner {
  constructor(public ts_config_path?: string) { }


  public cacheResult: ScannerModuleMap | null = null



  /** 
   * 扫描指定的源文件路径，查找被装饰器标记的类和方法，并返回一个映射，键为模块路径，值为该模块中被标记的方法集合。
   * @param sourceFilesGlob 
   * @returns modulepath -> methods
   */
  scan(sourceFilesGlob: string[]) {
    const moduleMap: ScannerModuleMap = new Map()

    traverseSourceFiles(sourceFilesGlob, {
      onTraverseClass(cdl) {
        return Boolean(cdl.getDecorator(DECO_NAME_C))
      },
      onTraverseMethod(mdl, cdl, sf) {
        const m_deco = mdl.getDecorator(DECO_NAME_M)
        if (!m_deco) return false
        const fullMethodName = getFullMethodName(cdl, mdl);
        const modulePath = sf.getFilePath()
        const methods = moduleMap.get(modulePath) ?? new Set()
        methods.add(fullMethodName)
        moduleMap.set(modulePath, methods)
      },
    })

    this.cacheResult = moduleMap
    return moduleMap
  }




  get methods() {
    return Array.from(this.cacheResult?.values()!).flatMap(item => [...item])
  }



}

export function getFullMethodName(cdl: ClassDeclaration, mdl: MethodDeclaration) {
  return `${cdl.getNameOrThrow()}.${mdl.getName()}`;
}

export function traverseSourceFiles(sourceFilesGlob: string[], hooks: TraverseHooks) {
  const project = new Project();
  project.addSourceFilesAtPaths(sourceFilesGlob);
  const sfs = project.getSourceFiles()
  for (const sf of sfs) {
    const result_1 = hooks.onTraverseSourceFile?.(sf)
    if (result_1 === false) continue
    const classes = sf.getClasses();
    for (const cdl of classes) {
      const result_2 = hooks.onTraverseClass?.(cdl, sf, result_1)
      if (result_2 === false) continue
      const methods = cdl.getMethods();
      for (const mdl of methods) {
        hooks.onTraverseMethod?.(mdl, cdl, sf, result_2)
      }
    }
  }

  hooks.onTraverseEnd?.(project)
}

