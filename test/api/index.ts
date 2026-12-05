
import { gen_type_c, gen_type_m } from "gen-api-types";

const asleep = (t = 1000) => new Promise(r => setTimeout(r, t))
const aa = 99
@gen_type_c()
export class SampleApi {
  @gen_type_m({
    args: [aa],
    typeName: "GetListResult"
  })

  getList(id: number): Promise<GetListResult> {
    return asleep(1000).then(() => {
      return ({ name: "zs", id })
    })
  }

  @gen_type_m()
  static async getWeather(): Promise<Response_SampleApi_getWeather> {
    return fetch('http://t.weather.sojson.com/api/weather/city/101030100').then(r => r.json())
  }

  @gen_type_m({ args: [true] })
  testError(arg1: any): Response_SampleApi_testError {
    return ({ name: "zs", arg1 })
  }
}

//=================================================

/**
 * 
 * @type weather
 * 类型为 Response_SampleApi_getWeather
 * weather
 * 
 */
const weather = await SampleApi.getWeather()

/**
 * @type weather.cityInfo 
 * 类型为 Response_SampleApi_getWeather['cityInfo']
 * cityInfo: {
 *  city: string;
 *  citykey: string;
 *  parent: string;
 *  updateTime: string
 * }
 */
const cityInfo = weather.cityInfo

// 