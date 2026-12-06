import axios from 'axios'

// スネークケースをキャメルケースに変換する関数
const toCamelCase = (obj: unknown): unknown => {
  if (Array.isArray(obj)) {
    return obj.map((v) => toCamelCase(v))
  } else if (obj !== null && typeof obj === 'object' && obj.constructor === Object) {
    return Object.keys(obj).reduce(
      (result, key) => {
        const camelCaseKey = key.replace(/_([a-z])/g, (g) => g[1]!.toUpperCase())
        result[camelCaseKey] = toCamelCase((obj as Record<string, unknown>)[key])
        return result
      },
      {} as Record<string, unknown>
    )
  }
  return obj
}

/**
 * キャメルケースをスネークケースに変換する関数
 * @param {string} str - 変換するキャメルケースの文字列
 * @returns {string} - スネークケースに変換された文字列
 */
const toSnakeCase = (str: string): string => {
  return str.replace(/([A-Z])/g, '_$1').toLowerCase()
}

/**
 * オブジェクトのキーをキャメルケースからスネークケースに変換する関数
 * @param {unknown} obj - 変換するオブジェクト
 * @returns {unknown} - キーがスネークケースに変換されたオブジェクト
 */
const convertKeysToSnakeCase = (obj: unknown): unknown => {
  if (Array.isArray(obj)) {
    return obj.map((v) => convertKeysToSnakeCase(v))
  } else if (obj !== null && typeof obj === 'object' && obj.constructor === Object) {
    return Object.keys(obj).reduce(
      (result, key) => {
        const snakeCaseKey = toSnakeCase(key)
        result[snakeCaseKey] = convertKeysToSnakeCase((obj as Record<string, unknown>)[key])
        return result
      },
      {} as Record<string, unknown>
    )
  }
  return obj
}

/**
 * APIのベースURL
 * - 未指定: ローカル開発用の http://localhost:8080
 * - 空文字: 同一オリジン配信（Cloud Run で API とフロントを一緒に配信する場合）
 */
const apiBaseUrl: string = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080'

const instance = axios.create({
  baseURL: apiBaseUrl,
})

/*
 * Axiosインターセプター（リクエスト）の設定
 */
instance.interceptors.request.use(
  (config) => {
    if (config.data) {
      config.data = convertKeysToSnakeCase(config.data)
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

/*
 * Axiosインターセプター（レスポンス）の設定
 */
instance.interceptors.response.use(
  (response) => {
    response.data = toCamelCase(response.data)
    return response
  },
  (error) => {
    return Promise.reject(error)
  }
)

export const useAxiosService = () => ({ axios: instance })
