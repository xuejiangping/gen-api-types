import { Project } from "ts-morph";




const p=new Project({})

const ss= p.addSourceFilesAtPaths(
  ['test/api/index.ts']
)


let c=ss[0].getClass('SampleApi')
let m=c?.getMethod('getList')


let deco1 = m?.getDecorator('gen_type_m')


deco1?.remove()

m?.setReturnType('[fuck]')
ss[0].save()
// debugger
// for (const s of ss) {

  
  
// }