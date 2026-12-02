import { ApiMethod } from "./types"

type Task = {
  key: string | symbol | object
  meta: {
    name: string
    handler: ApiMethod
    typeName: string
  }
}

export class Registry {
  private _taskMap: Map<Task['key'], Task['meta']> = new Map()
  get taskMetas() {
    return Array.from(this._taskMap.values())
  }
  get taskeys() {
    return Array.from(this._taskMap.keys())
  }

  register(task: Task) {
    this._taskMap.set(task.key, task.meta)
  }

}