import { Project, SourceFile } from "ts-morph";

function inferType(value: any): string {
  if (Array.isArray(value)) {
    if (value.length === 0) return "any[]";
    // 取第一个元素类型，假设数组元素类型一致
    return `${inferType(value[0])}[]`;
  } else if (typeof value === "object" && value !== null) {
    const props = Object.entries(value).map(([k, v]) => `${k}: ${inferType(v)}`).join(";\n");
    return `{${props}}`;
  } else if (typeof value === "string") {
    return "string";
  } else if (typeof value === "number") {
    return "number";
  } else if (typeof value === "boolean") {
    return "boolean";
  } else if (value === null) {
    return "null";
  } else if (!value) {
    return "undefined";
  } else {
    return "any";
  }
}
export type SourceList = { value: any, typeName: string }[]


export class TypeTransformer {
  project: Project;
  sourceFile: SourceFile;
  isExported: boolean
  constructor({ projectOptions = {}, filePath = "types.d.ts", isExported = false } = {}) {
    this.project = new Project(projectOptions);
    this.sourceFile = this.createSourceFile(filePath);
    this.isExported = isExported
  }

  createSourceFile(filePath: string) {
    return this.project.createSourceFile(filePath, '', { overwrite: true });
  }


  async transform(sourceList: SourceList, isAsync = true) {
    this.sourceFile.addTypeAliases(
      sourceList.map(({ value, typeName }) => ({
        name: typeName,
        isExported: this.isExported,
        type: inferType(value)
      }))
    )
    await this.sourceFile.save();
  }

}