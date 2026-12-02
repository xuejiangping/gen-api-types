



interface MethodContext {
  target: any,
  propertyKey: string,
  descriptor: PropertyDescriptor
}


export function createMethodDecorator<Options>(
  handler: (methodContext: MethodContext, options?: Options) => any,
  defaultOptions?: Options
) {

  return (options?: Options) =>
    (target: any, propertyKey: string, descriptor: PropertyDescriptor) =>
      handler({ target, propertyKey, descriptor }, options ?? defaultOptions)
}


interface ClassContext {
  target: any
}


export function createClassDecorator<Options>(
  handler: (ctx: ClassContext, options?: Options,) => any,
  defaultOptions?: Options
) {

  return (options?: Options) => (target: any) => handler({ target }, options ?? defaultOptions)

}



