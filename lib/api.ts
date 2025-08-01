import axios from "axios"

const API_BASE_URL = "https://fe-test-api.nwappservice.com"

// Interfaces for filtering
interface RangedFilter {
  key: string
  start: any
  end: any
}

interface TodoFilters {
  isDone?: boolean
  priority?: string
  category?: string
  createdAt?: {
    start?: string
    end?: string
  }
}

interface SearchFilters {
  item?: string
  description?: string
}

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 30000, // 30 second timeout
})

// Request interceptor for debugging
api.interceptors.request.use(
  (config) => {
    console.log("🚀 API Request:", {
      method: config.method?.toUpperCase(),
      url: config.url,
      baseURL: config.baseURL,
      fullURL: `${config.baseURL}${config.url}`,
      data: config.data,
      headers: config.headers,
    })

    // Add auth token to requests
    if (typeof window !== "undefined") {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("auth-token="))
        ?.split("=")[1]

      console.log("🔍 Token search result:", {
        found: !!token,
        tokenPreview: token ? token.substring(0, 30) + "..." : "No token found",
        cookieExists: document.cookie.includes("auth-token="),
      })

      if (token) {
        config.headers.Authorization = `Bearer ${token}`
        console.log("✅ Added Authorization header:", `Bearer ${token.substring(0, 30)}...`)
      } else {
        console.warn("⚠️ No auth token found in cookies!")
      }
    }

    return config
  },
  (error) => {
    console.error("❌ Request Error:", error)
    return Promise.reject(error)
  },
)

// Response interceptor for debugging
api.interceptors.response.use(
  (response) => {
    console.log("✅ API Response:", {
      status: response.status,
      statusText: response.statusText,
      url: response.config.url,
      data: response.data,
    })
    return response
  },
  (error) => {
    console.error("❌ API Error:", {
      message: error.message,
      code: error.code,
      status: error.response?.status,
      statusText: error.response?.statusText,
      url: error.config?.url,
      requestData: error.config?.data,
      responseData: error.response?.data,
      headers: error.config?.headers,
      isNetworkError: !error.response,
      isTimeout: error.code === "ECONNABORTED",
    })

    // Enhanced error handling
    if (!error.response) {
      // Network error - no response received
      console.error("🌐 Network Error: No response received from server")
      error.message = "Network connection failed. Please check your internet connection and try again."
    } else if (error.response.status >= 500) {
      // Server error
      error.message = "Server error occurred. Please try again later."
    } else if (error.response.status === 404) {
      // Not found
      error.message = "API endpoint not found."
    } else if (error.response.status === 401) {
      // Unauthorized
      error.message = "Authentication failed. Please check your credentials."
    }

    return Promise.reject(error)
  },
)

// Test API connectivity
export const testApiConnection = async () => {
  try {
    console.log("🔍 Testing API connection to:", API_BASE_URL)
    const response = await fetch(API_BASE_URL, {
      method: "HEAD",
      mode: "cors",
    })
    console.log("✅ API connection test result:", {
      status: response.status,
      ok: response.ok,
      headers: Object.fromEntries(response.headers.entries()),
    })
    return response.ok
  } catch (error) {
    console.error("❌ API connection test failed:", error)
    return false
  }
}

// Auth API
export const authApi = {
  login: async (credentials: { email: string; password: string }) => {
    try {
      console.log("🔐 Attempting login with credentials:", {
        email: credentials.email,
        passwordLength: credentials.password.length,
      })

      // Test connection first
      const isConnected = await testApiConnection()
      if (!isConnected) {
        throw new Error("Cannot connect to API server. Please check your internet connection.")
      }

      const response = await api.post("/login", credentials)
      const responseData = response.data

      // Extract token and user from the content object
      const token = responseData?.content?.token
      const user = responseData?.content?.user
      const message = responseData?.message

      console.log("🔍 Login response parsing:", {
        hasContent: !!responseData?.content,
        hasToken: !!token,
        hasUser: !!user,
        message: message,
        tokenPreview: token ? token.substring(0, 50) + "..." : null,
        user: user,
      })

      if (!token) {
        throw new Error("Login successful but no authentication token received")
      }

      return {
        token: token,
        user: user,
        message: message,
        errors: responseData?.errors || [],
        fullResponse: responseData,
      }
    } catch (error: any) {
      console.error("❌ Login failed:", {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
        isNetworkError: !error.response,
      })

      // Re-throw with enhanced error message
      throw error
    }
  },

  register: async (userData: { fullName: string; email: string; password: string }) => {
    try {
      const response = await api.post("/register", userData)
      return response.data
    } catch (error: any) {
      console.error("❌ Registration failed:", error)
      throw error
    }
  },

  verifyToken: async (token: string) => {
    try {
      const response = await api.post("/verify-token", { token })
      return response.data
    } catch (error: any) {
      console.error("❌ Token verification failed:", error)
      throw error
    }
  },
}

// Todo API with enhanced filtering
export const todoApi = {
  getTodos: async (params?: {
    page?: number
    rows?: number
    search?: string
    status?: string
    priority?: string
    orderKey?: string
    orderRule?: "asc" | "desc"
    filters?: TodoFilters
    searchFilters?: SearchFilters
    rangedFilters?: RangedFilter[]
  }) => {
    console.log("📋 Getting todos with params:", params)

    const queryParams: any = {}

    // Add pagination
    if (params?.page) queryParams.page = params.page
    if (params?.rows) queryParams.rows = params.rows

    // Add ordering
    if (params?.orderKey) queryParams.orderKey = params.orderKey
    if (params?.orderRule) queryParams.orderRule = params.orderRule

    // Build filters object
    const filters: Record<string, any> = {}

    // Add status filter
    if (params?.status && params?.status !== "all") {
      if (params.status === "completed") {
        filters.isDone = true
      } else if (params.status === "pending") {
        filters.isDone = false
      }
    }

    // Add priority filter
    if (params?.priority && params.priority !== "all") {
      filters.priority = params.priority
    }

    // Add custom filters
    if (params?.filters) {
      Object.assign(filters, params.filters)
    }

    // Stringify filters if not empty
    if (Object.keys(filters).length > 0) {
      queryParams.filters = JSON.stringify(filters)
    }

    // Build search filters
    const searchFilters: Record<string, any> = {}

    // Add search query
    if (params?.search) {
      searchFilters.item = params.search
    }

    // Add custom search filters
    if (params?.searchFilters) {
      Object.assign(searchFilters, params.searchFilters)
    }

    // Stringify search filters if not empty
    if (Object.keys(searchFilters).length > 0) {
      queryParams.searchFilters = JSON.stringify(searchFilters)
    }

    // Add ranged filters
    if (params?.rangedFilters && params.rangedFilters.length > 0) {
      queryParams.rangedFilters = JSON.stringify(params.rangedFilters)
    }

    console.log("🔍 Final query params:", queryParams)

    // Build request URL
    const baseURL = "/todos"
    const stringifiedFilters = queryParams.filters || ""
    const stringifiedSearchFilters = queryParams.searchFilters || ""
    const stringifiedRangedFilters = queryParams.rangedFilters || ""

    const requestURL = `${baseURL}?${new URLSearchParams({
      ...queryParams,
      ...(stringifiedFilters && { filters: stringifiedFilters }),
      ...(stringifiedSearchFilters && { searchFilters: stringifiedSearchFilters }),
      ...(stringifiedRangedFilters && { rangedFilters: stringifiedRangedFilters }),
    }).toString()}`

    console.log("🌐 Request URL:", requestURL)

    try {
      const response = await api.get(requestURL)
      const responseData = response.data

      console.log("📋 Raw todos response:", responseData)

      // Transform the response to match expected structure
      // API returns: { content: { entries: [...], total: number } }
      // We need: { data: [...], total: number }
      const transformedResponse = {
        data: responseData?.content?.entries || [],
        total: responseData?.content?.total || 0,
        message: responseData?.message,
        errors: responseData?.errors || [],
        originalResponse: responseData,
      }

      console.log("🔄 Transformed todos response:", transformedResponse)

      return transformedResponse
    } catch (error: any) {
      console.error("❌ Get todos failed:", error)
      throw error
    }
  },

  createTodo: async (todoData: { item: string; priority?: string; description?: string }) => {
    console.log("🔄 API: Creating todo with data:", todoData)

    try {
      const response = await api.post("/todos", todoData)
      console.log("✅ API: Todo created successfully:", response.data)

      // Extract the actual todo data from the content field
      const responseData = response.data
      const createdTodo = responseData?.content

      if (!createdTodo) {
        throw new Error("No todo data in response")
      }

      console.log("📦 Extracted todo data:", createdTodo)

      // Return the response in the expected format
      return {
        ...responseData,
        data: createdTodo, // Add the todo data directly for easier access
      }
    } catch (error: any) {
      console.error("❌ API: Create todo failed:", {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        requestData: todoData,
      })

      throw error
    }
  },

  markTodo: async (id: string, action: "DONE" | "UNDONE") => {
    try {
      const response = await api.put(`/todos/${id}/mark`, { action })
      return response.data
    } catch (error: any) {
      console.error("❌ Mark todo failed:", error)
      throw error
    }
  },

  updateTodo: async (
    id: string,
    updates: { item?: string; description?: string; priority?: string; dueDate?: string },
  ) => {
    try {
      const response = await api.put(`/todos/${id}`, updates)
      return response.data
    } catch (error: any) {
      console.error("❌ Update todo failed:", error)
      throw error
    }
  },

  deleteTodo: async (id: string) => {
    try {
      const response = await api.delete(`/todos/${id}`)
      return response.data
    } catch (error: any) {
      console.error("❌ Delete todo failed:", error)
      throw error
    }
  },
}

export default api
