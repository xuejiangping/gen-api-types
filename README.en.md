# gen-api-types

#### Introduction

🚀 A CLI tool for automatically generating API response types

In TypeScript projects, you often need to write API response types. Manually referring to API documentation can be tedious, especially when working with third-party APIs or incomplete documentation that requires debugging the endpoint before its response type can be written.

With this tool, you can mark API classes and methods with TypeScript decorators, call the marked methods, and convert the returned data into type definition files for use in your project.

> Note:
>
> 1. Because this tool uses TypeScript method decorators, APIs must be written as **API classes + API methods**.
> 2. The CLI dynamically imports modules containing marked methods. Module-level code runs during import; decorators only register tasks, and the CLI calls the registered API methods afterward.
> 3. API methods are executed for real in the CLI process. Make sure required environment variables, network access, and authentication are available.

#### Installation

1. npm installation

```shell
npm install gen-api-types -D
```

#### Usage

##### 1. Mark API classes and methods

```ts
import { gen_type_c, gen_type_m } from 'gen-api-types'

const asleep = (t = 1000) => new Promise(r => setTimeout(r, t))
const aa = 99

@gen_type_c()
export class SampleApi {
	@gen_type_m({
		args: [aa],
		typeName: 'GetListResult',
	})
	/** Simulated async request */
	getList(id: number) {
		return asleep(1000).then(() => {
			return { name: 'zs', id }
		})
	}

	@gen_type_m()
	/** Real async request */
	static async getWeather() {
		return fetch('http://t.weather.sojson.com/api/weather/city/101030100').then(r => r.json())
	}
}
```

As shown in the code above:

- `@gen_type_c()` marks an API class.
- `@gen_type_m()` marks a method to execute and convert. The decorator registers the task; the Runner invokes the API method after the CLI has loaded the modules. Both static and non-static methods are supported.
- `args: any[]` contains the arguments passed to the method.
- `typeName: string` is the generated type name. If omitted, it defaults to `Response_${ClassName}_${MethodName}`.
- The marked class is only a decorator carrier; the Runner does not instantiate it. Non-static methods must not depend on `this` or instance fields.

> Note:

If TypeScript reports the decorator error "The runtime will invoke the decorator with 2 arguments, but the decorator expects 3", set `compilerOptions.experimentalDecorators` to `true` in `tsconfig.json`.

The CLI applies a default 5-second execution timeout to each API method. Timeouts, synchronous exceptions, and rejected promises are reported as execution failures. A timeout stops waiting for the result but cannot cancel an underlying request that has already started.

##### 2. Execute command (`gen-api-types`, `gat`)

```shell
npx gen-api-types -o output_dir -O output_file_name ./api_dir1 ./api_dir2
```

Parameter description:

```shell
Usage: npx gen-api-types [options] [api_dirs...]

Options:
  -h, --help                  Output help information
  -r, --project_root <path>   Project root directory
  -O, --output_file <path>    Output file name
  -o, --output_dir <path>     Output directory
  -t, --ts_config_path <path> Path to tsconfig.json file
  --isExported                Generate exported type declarations
```

You can also use it by configuring scripts in package.json:

```json
{
	"scripts": {
		"gat": "gat -o output_dir -O output_file_name ./api_dir1 ./api_dir2"
	}
}
```

Available commands:

```json
"bin": {
  "gen-api-types": "bin/index.js",
  "gat": "bin/index.js"
},
```

The CLI scans `.ts` files in the input directories to find marked classes, methods, and their modules. It then imports those modules so decorators can register tasks. After all modules have loaded, the Runner invokes the registered API methods and converts successful results into a type declaration file. Each API method has a default execution timeout of 5 seconds; registered methods run concurrently.

After generating the declaration file, the CLI also completes the return type annotations of successful API methods using their generated type names. For example, an async method is updated to return `Promise<Response_TestApi_getWeather>`, while a synchronous method is updated to return `Response_TestApi_getList`. Methods whose requests fail are not modified.

This step modifies the API source files directly. Review the changes with `git diff` after generation to verify the completed annotations.

> Note: The completion logic uses `fullMethodName` (`ClassName.methodName`) to match execution results back to API methods. It does not currently include the module path, so every `ClassName.methodName` pair across the scanned modules must be unique. If different modules contain a class and method with the same names, a type may be written to the wrong method. Avoid such duplicates or carefully review the generated source changes.

Command output:

```shell
# When there are no errors
sourceFilesGlob [ 'src\\**\\*.ts' ]
✅ API type generation completed: /path/to/api-types.d.ts

# If a request fails, that method is skipped; types are generated only for successful requests.
sourceFilesGlob [ 'test/api/**/*.ts' ]
❌ SampleApi.testError execute error: ReferenceError: arg is not defined

Request results:
  ┌───────────┬──────────────────────────────────────────┐
  │ (index)   │ Values                                   │
  ├───────────┼──────────────────────────────────────────┤
  │ ✔️ Success │ 'SampleApi.getWeather SampleApi.getList' │
  │ ❌ Error  │ 'SampleApi.testError'                    │
  └───────────┴──────────────────────────────────────────┘
✅ API type generation completed: /path/to/api-types.d.ts
```

##### 3. Automatically complete API method return types

After type generation, the CLI automatically adds return type annotations to the API methods. You do not need to add them manually.

```ts
import { gen_type_c, gen_type_m } from 'gen-api-types'

const asleep = (t = 1000) => new Promise(r => setTimeout(r, t))
const aa = 99

@gen_type_c()
export class SampleApi {
	@gen_type_m({
		args: [aa],
		typeName: 'GetListResult',
	})
	/** Simulated async request */
	getList(id: number): Promise<GetListResult> {
		return asleep(1000).then(() => {
			return { name: 'zs', id }
		})
	}

	@gen_type_m()
	/** Real async request */
	static async getWeather(): Promise<Response_SampleApi_getWeather> {
		return fetch('http://t.weather.sojson.com/api/weather/city/101030100').then(r => r.json())
	}
}

const weather = await SampleApi.getWeather()
// weather has type Response_SampleApi_getWeather

const cityInfo = weather.cityInfo
// cityInfo has type Response_SampleApi_getWeather['cityInfo']:
// {
//   city: string;
//   citykey: string;
//   parent: string;
//   updateTime: string;
// }
```

The return-type completion logic works as follows:

```ts
/**
 * Automatically completes API method return types.
 */
export async function completeReturnTypeToApiMethod(moduleMap: ScanModuleMap, typeList: TypeList) {
	const p = new Project()
	moduleMap.forEach((fullMethods, modulePath) => {
		const sf = p.addSourceFileAtPath(modulePath)
		fullMethods.forEach(fullMethodName => {
			const [className, methodName] = fullMethodName.split('.')
			const cs = sf.getClass(className)
			const m = cs?.getMethod(methodName)
			const oldReturnTypeText = m?.getReturnType().getText()
			const isAsync = oldReturnTypeText?.startsWith('Promise<') || m?.isAsync()

			const typeName = typeList.find(item => item.fullMethodName === fullMethodName)?.typeName
			if (m && typeName) {
				m?.setReturnType(isAsync ? `Promise<${typeName}>` : typeName)
			}
		})
	})
	return p.save()
}
```

###### About `fullMethodName`

`fullMethodName` (`className.methodName`) must be unique across all scanned modules. Otherwise, a generated `typeName` may be matched to the wrong method. When `gen_type_m` registers an API method, the module path is not available, so `fullMethodName` is currently used as the identifier. Different modules can therefore contain the same `fullMethodName`.

The current decorator registration looks like this:

```ts
export const gen_type_m = createMethodDecorator(async ({ target, propertyKey, descriptor }, { typeName, args }: GenTypeOptions = { args: [] }) => {
	const className = typeof target == 'function' ? target.name : target.constructor.name
	const fullMethodName = `${className}.${propertyKey}`
	typeName ??= `Response_${className}_${propertyKey}`
	const handler = () => descriptor.value.apply(target, args)
	registry.register({
		key: descriptor.value,
		meta: { typeName, name: fullMethodName, handler },
	})
})
```

It may be possible to infer the source module from `Error.stack`, but this approach is not used for now:

```ts
export const gen_type_c = createClassDecorator((ctx, options) => {
	console.log(new Error())
})
```

The stack trace includes a frame from the API module (for example, `project/test/api/index.ts`). However, parsing stack traces to obtain a file path is not preferred at this time.

###### How async return types are determined

The generated type is wrapped in `Promise<${typeName}>` if either condition is true:

1. TypeScript resolves the method's existing return type to a Promise, such as `Promise<SomeType>` (`oldReturnTypeText` starts with `Promise<`).
2. The method is declared with the `async` keyword (`m?.isAsync()` is `true`).

##### 4. Using the types

By default, a type definition file api-types.d.ts is generated, and the type declarations are not exported:

```ts
type XXX = { name: string };
type Response_TestApi_getWeather = {...}
```

You can include it in `tsconfig.json`:

```json
// tsconfig.json
{
	"include": ["path/to/api-types.d.ts"]
}
```

Or reference it at the top of a module:

```ts
/// <reference path="./api-types.d.ts" />
export class TestApi {
	@gen_type_m()
	static getWeather(): Promise<Response_TestApi_getWeather> {
		return fetch('http://t.weather.sojson.com/api/weather/city/101030100').then(r => r.json())
	}
}

// data is now typed as Response_TestApi_getWeather
const data = await TestApi.getWeather()
```

To generate exported type declarations, use the `--isExported` CLI option:

```shell
npx gen-api-types --isExported -o output_dir -O output_file_name ./api_dir1 ./api_dir2
```

Generated output:

```ts
export type XXX = { name: string };
export type Response_TestApi_getWeather = {...}
```

##### 5. Vite plugin

The decorators are intended for type generation and should not affect application code. In a Vite project, use the `removeGatDecorators` plugin to remove `gen_type_c` and `gen_type_m` from source code during production builds:

```ts
// vite.config.ts
import { defineConfig } from 'vite'
import { removeGatDecorators } from 'gen-api-types'

export default defineConfig({
	plugins: [removeGatDecorators()],
})
```

The plugin processes `.ts` files and currently removes decorators named `gen_type_c` and `gen_type_m`.

#### VS Code Extension

If you use `gen-api-types` in VS Code, you can install the companion extension [gen-api-types-vsce](https://github.com/xuejiangping/gen-api-types-vsce) to generate API return types from the context menu.

![alt text](docs/images/image.png)

The extension does not bundle the CLI. It invokes the version of `gen-api-types` installed locally in the current project.

After installing the extension, right-click in a `.ts` file containing the decorated APIs and select `Generate API Return Types (gen-api-types)`. By default, the extension will:

- Use the directory containing the current TypeScript file as the `api_dirs` argument
- Generate the type file in the same directory as the current TypeScript file
- Use `api-types.d.ts` as the default output file name
- Ask for confirmation before overwriting an existing output file

You can configure the CLI arguments in the VS Code settings:

| Extension setting            | CLI argument           | Default behavior                                      |
| ---------------------------- | ---------------------- | ----------------------------------------------------- |
| `gen-api-types.projectRoot`  | `-r, --project_root`   | Workspace root containing the current TypeScript file |
| `gen-api-types.outputFile`   | `-O, --output_file`    | `api-types.d.ts`                                      |
| `gen-api-types.outputDir`    | `-o, --output_dir`     | Directory containing the current TypeScript file      |
| `gen-api-types.tsConfigPath` | `-t, --ts_config_path` | Not passed; the CLI uses its default value            |
| `gen-api-types.isExported`   | `--isExported`         | `false`                                               |

The extension is essentially a VS Code entry point for the CLI. Type analysis, API execution, and type-file generation are still handled by `gen-api-types`.

#### Common errors

##### ❌ `TypeError: Function expected`

Check your `tsconfig.json` configuration. This TypeScript tool uses decorators, so make sure the decorator-related options `emitDecoratorMetadata` and `experimentalDecorators` are configured as required.

##### ❌ `Error [ERR_PACKAGE_PATH_NOT_EXPORTED]: No "exports" main defined in ...`

The package currently provides only an `import` condition in `exports`, so it may fail in a CommonJS environment. Make sure your project uses ESM; for example, check the `type` field in `package.json`.

```json
{
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.js"
    }
  }
}
```
