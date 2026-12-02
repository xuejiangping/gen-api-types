#!/usr/bin/env tsx


import * as path from 'path';
import { isExported, output_dir, output_file, positionals } from '../argv';
import { registry, runner, scanner } from '../generation';
import { importApiModule } from '../generation/moduleLoader';
import { createDeclarationFile } from '../transformer';
import { formatResultList, getSourceFilesGlobFromEntrances, logResultList } from '../utils';



async function main() {


  try {

    const sourceFilesGlob = getSourceFilesGlobFromEntrances(positionals)
    console.log('sourceFilesGlob', sourceFilesGlob,)

    const modules = scanner.scan(sourceFilesGlob)
    if (modules.size === 0) {
      console.warn('⚠️ 未找到需要转换的API,请检查api_dir 和 gen_type装饰器标注是否正确!')
      process.exit(0)
    }

    await importApiModule(Array.from(modules.keys()))
    registry.taskeys

    modules
    const executeResultList = await runner.run()

    const { successList: executeSuccessList, errorList: executeErrorList } = formatResultList(executeResultList)
    if (executeErrorList.length) logResultList('请求结果：', executeSuccessList, executeErrorList)

    const out_put_target = path.resolve(output_dir, output_file)
    const transformList = await createDeclarationFile(executeSuccessList, out_put_target, isExported)
    const { successList: transformSuccessList, errorList: transformErrorList } = formatResultList(transformList)

    if (transformErrorList.length) logResultList('转换结果：', transformSuccessList, transformErrorList)

    if (transformSuccessList.length) console.log('✅ API 类型生成完成：', out_put_target);
  } catch (error) {
    console.error('❌ 出错了', error)
    process.exitCode = 1
  }

}

main()
