import { Scanner } from "../../src/generation/scanner";



// const ts_config_path = './tsconfig.json'



const scanner = new Scanner();


const result = scanner.scan(['./test/api/**/*.ts'])


console.log('result', result)
debugger