"use client"

import { useState, useEffect } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Star, X, Check, Search, ChevronLeft, Home, Menu } from "lucide-react"
import { toast } from "sonner"
import clsx from "clsx"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { todoApi } from "@/lib/api"
import { useAuthStore } from "@/lib/store"
import { logoutAction } from "@/lib/auth-actions"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"

const createTodoSchema = z.object({
  item: z.string().min(1, "Item is required"),
})

type CreateTodoForm = z.infer<typeof createTodoSchema>

// Admin Dashboard Component
function AdminDashboard() {
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const { user, token, logout } = useAuthStore()
  const router = useRouter()
  const queryClient = useQueryClient()

  // Fetch ALL todos using real API (no pagination)
  const {
    data: todosData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["admin-todos", searchQuery, statusFilter],
    queryFn: async () => {
      // Build filters for API
      const filters: any = {}

      // Add status filter
      if (statusFilter === "completed") {
        filters.isDone = true
      } else if (statusFilter === "pending") {
        filters.isDone = false
      }

      const result = await todoApi.getTodos({
        page: 1,
        rows: 1000, // Get a large number to fetch all todos
        search: searchQuery || undefined,
        filters: Object.keys(filters).length > 0 ? filters : undefined,
        orderKey: "createdAt",
        orderRule: "desc",
      })
      return result
    },
    enabled: !!token,
  })

  const handleLogout = async () => {
    try {
      logout()
      queryClient.clear()
      await logoutAction()
    } catch (error) {
      window.location.href = "/auth/login"
    }
  }

  const handleSearch = () => {
    refetch()
  }

  const handleFilterChange = () => {
    refetch()
  }

  // Calculate total items for display
  const totalItems = todosData?.data?.length || 0

  return (
    
    <div className="flex min-h-screen bg-gray-50">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-30 w-64 bg-white border-r border-gray-200 flex flex-col transform transition-transform duration-300 ease-in-out
  ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-gray-900">Nodewave</h1>
          <button
            className="text-gray-500 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-600 p-1 rounded"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 p-4">
          <div className="flex items-center space-x-3 px-3 py-2 bg-gray-100 rounded-lg">
            <Home className="h-4 w-4 text-gray-600" />
            <span className="text-sm font-medium text-gray-900">To do</span>
          </div>
        </nav>
      </div>

      {/* Desktop Spacer */}
      <div className={`hidden md:block transition-all duration-300 ${sidebarOpen ? "w-64" : "w-0"}`} />

      {/* Main Content */}
      <div className="flex-1 min-w-0 transition-all duration-300">
        {/* Top Bar */}
        <div className="flex items-center justify-between p-4 bg-white border-b border-gray-200">
          {/* Toggle Button - Both Mobile and Desktop */}
          <button
            className="text-gray-500 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-600 p-2 rounded"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Desktop Title */}
          <div className="flex-1 text-center">
            <h1 className="text-lg font-semibold text-gray-900"></h1>
          </div>

          {/* User Menu */}
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-gray-700 hidden sm:block">{user?.fullName || "Ahmad Akbar"}</span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="w-8 h-8 rounded-full overflow-hidden border-2 border-gray-300">
                  <img
                    src="/placeholder.svg?height=32&width=32&text=AA"
                    alt="User Avatar"
                    className="w-full h-full object-cover"
                  />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={handleLogout} className="text-red-600 cursor-pointer">
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 md:p-8">
          <div className="max-w-6xl mx-auto">
            <h1 className="text-xl md:text-2xl font-semibold text-gray-900 mb-6 md:mb-8">To Do</h1>

            {/* Enhanced Search and Filter - Mobile Responsive */}
            <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6 md:mb-8">
              <div className="flex flex-col sm:flex-row items-center mb-4 space-y-4 sm:space-y-0 sm:space-x-2 w-full">
                <div className="relative flex-1 sm:flex-none sm:w-64">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 w-full"
                    onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                  />
                </div>
                <Button
                  onClick={handleSearch}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 w-full sm:w-auto"
                >
                  Search
                </Button>

                <Select
                  value={statusFilter}
                  onValueChange={(value) => {
                    setStatusFilter(value)
                    handleFilterChange()
                  }}
                >
                <SelectTrigger className="w-full sm:w-40">
                    <SelectValue placeholder="Filter by Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Filter by Status</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Results Info */}
              <div className="mb-4">
                <div className="text-sm text-gray-700">
                  {isLoading ? (
                    "Loading..."
                  ) : totalItems > 0 ? (
                    <>
                      Showing {totalItems} result{totalItems !== 1 ? "s" : ""}
                      {(searchQuery || statusFilter !== "all") && <span className="text-gray-500"> (filtered)</span>}
                    </>
                  ) : (
                    "No results found"
                  )}
                </div>
              </div>

              {/* Mobile Card View / Desktop Table */}
              <div className="overflow-hidden">
                {/* Desktop Table View */}
                <div className="hidden md:block">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Name</th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">To do</th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {isLoading ? (
                        <tr>
                          <td colSpan={3} className="px-6 py-8 text-center text-gray-500">
                            Loading todos...
                          </td>
                        </tr>
                      ) : error ? (
                        <tr>
                          <td colSpan={3} className="px-6 py-8 text-center text-red-500">
                            Error loading todos. Please try again.
                          </td>
                        </tr>
                      ) : !todosData?.data || todosData.data.length === 0 ? (
                        <tr>
                          <td colSpan={3} className="px-6 py-8 text-center text-gray-500">
                            No todos found
                          </td>
                        </tr>
                      ) : (
                        todosData.data.map((todo: any) => (
                          <tr key={todo.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 text-sm text-gray-900">{user?.fullName || "Ahmad Akbar"}</td>
                            <td className="px-6 py-4 text-sm text-gray-900">{todo.item}</td>
                            <td className="px-6 py-4">
                              <Badge
                                className={clsx(
                                  "px-3 py-1 text-xs font-medium rounded-full",
                                  todo.isDone ? "bg-green-500 text-white" : "bg-red-500 text-white",
                                )}
                              >
                                {todo.isDone ? "Success" : "Pending"}
                              </Badge>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Card View */}
                <div className="md:hidden">
                  {/* Mobile Header */}
                  <div className="bg-gray-50 border-b border-gray-200 p-4">
                    <div className="grid grid-cols-3 gap-4">
                      <span className="text-sm font-medium text-gray-900">Name</span>
                      <span className="text-sm font-medium text-gray-900">To do</span>
                      <span className="text-sm font-medium text-gray-900">Status</span>
                    </div>
                  </div>

                  {isLoading ? (
                    <div className="p-6 text-center text-gray-500">Loading todos...</div>
                  ) : error ? (
                    <div className="p-6 text-center text-red-500">Error loading todos. Please try again.</div>
                  ) : !todosData?.data || todosData.data.length === 0 ? (
                    <div className="p-6 text-center text-gray-500">No todos found</div>
                  ) : (
                    <div className="divide-y divide-gray-200">
                      {todosData.data.map((todo: any) => (
                        <div key={todo.id} className="p-4 hover:bg-gray-50">
                          <div className="grid grid-cols-3 gap-4 items-center">
                            <span className="text-sm text-gray-900 truncate">{user?.fullName || "Ahmad Akbar"}</span>
                            <span className="text-sm text-gray-700 truncate">{todo.item}</span>
                            <div className="flex justify-start">
                              <Badge
                                className={clsx(
                                  "px-2 py-1 text-xs font-medium rounded-full",
                                  todo.isDone ? "bg-green-500 text-white" : "bg-red-500 text-white",
                                )}
                              >
                                {todo.isDone ? "Success" : "Pending"}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Test User Dashboard Component
function TestUserDashboard() {
  const [selectedTodos, setSelectedTodos] = useState<string[]>([])
  const { user, token, logout } = useAuthStore()
  const router = useRouter()
  const queryClient = useQueryClient()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateTodoForm>({
    resolver: zodResolver(createTodoSchema),
  })

  // Fetch todos
  const {
    data: todosData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["todos"],
    queryFn: async () => {
      const result = await todoApi.getTodos({
        page: 1,
        rows: 1000, // Get all todos
        orderKey: "createdAt",
        orderRule: "desc",
      })
      return result
    },
    enabled: !!token,
  })

  // Create todo mutation
  const createTodoMutation = useMutation({
    mutationFn: async (todoData: { item: string }) => {
      const result = await todoApi.createTodo(todoData)
      return result
    },
    onSuccess: (response) => {
      toast.success("Todo added successfully!")
      reset()
      queryClient.invalidateQueries({ queryKey: ["todos"] })
    },
    onError: (err: any) => {
      toast.error("Failed to create todo")
    },
  })

  // Toggle todo status mutation
  const toggleTodoMutation = useMutation({
    mutationFn: ({ id, completed }: { id: string; completed: boolean }) =>
      todoApi.markTodo(id, completed ? "UNDONE" : "DONE"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] })
    },
    onError: () => {
      toast.error("Failed to update todo")
    },
  })

  // Delete single todo mutation
  const deleteTodoMutation = useMutation({
    mutationFn: (todoId: string) => todoApi.deleteTodo(todoId),
    onSuccess: () => {
      toast.success("Todo deleted!")
      queryClient.invalidateQueries({ queryKey: ["todos"] })
    },
    onError: () => {
      toast.error("Failed to delete todo")
    },
  })

  // Delete selected todos mutation
  const deleteSelectedMutation = useMutation({
    mutationFn: async (todoIds: string[]) => {
      await Promise.all(todoIds.map((id) => todoApi.deleteTodo(id)))
    },
    onSuccess: () => {
      setSelectedTodos([])
      toast.success("Selected todos deleted!")
      queryClient.invalidateQueries({ queryKey: ["todos"] })
    },
    onError: () => {
      toast.error("Failed to delete selected todos")
    },
  })

  const handleLogout = async () => {
    try {
      logout()
      queryClient.clear()
      await logoutAction()
    } catch (error) {
      window.location.href = "/auth/login"
    }
  }

  const onSubmit = (data: CreateTodoForm) => {
    createTodoMutation.mutate({ item: data.item })
  }

  const handleToggleTodo = (id: string, completed: boolean) => {
    toggleTodoMutation.mutate({ id, completed })
  }

  const handleDeleteTodo = (todoId: string) => {
    deleteTodoMutation.mutate(todoId)
  }

  const handleSelectTodo = (todoId: string, checked: boolean) => {
    if (checked) {
      setSelectedTodos([...selectedTodos, todoId])
    } else {
      setSelectedTodos(selectedTodos.filter((id) => id !== todoId))
    }

    // Toggle todo status when checkbox is clicked
    const todo = todosData?.data?.find((t: any) => t.id === todoId)
    if (todo) {
      handleToggleTodo(todoId, todo.isDone)
    }
  }

  const handleDeleteSelected = () => {
    if (selectedTodos.length > 0) {
      deleteSelectedMutation.mutate(selectedTodos)
    }
  }

  return (
    <div className="relative min-h-screen bg-gray-300 flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8 overflow-hidden">
      {/* White shape background */}
      <div
        className="absolute top-[5%] left-[51%] transform -translate-x-1/2 -translate-y-1/2 rotate-[4deg] w-[1335px] h-[500px] bg-white rounded-[4rem] border border-gray-300 z-0"
        style={{ borderWidth: "0px" }}
      ></div>
      
      {/* Top Bar */}
      <div className="fixed top-0 left-0 w-full z-50 bg-white p-4 px-6 flex items-center justify-between shadow">
        <div className="flex items-center space-x-2">
          <Star className="h-4 w-4 text-gray-400" />
          <span className="text-sm text-gray-500">Search (Ctrl+/)</span>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-sm font-medium text-gray-700">{user?.fullName || "Ahmad Akbar"}</span>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="w-8 h-8 rounded-full overflow-hidden border-2 border-gray-300">
                <img
                  src="/placeholder.svg?height=32&width=32&text=AA"
                  alt="User Avatar"
                  className="w-full h-full object-cover"
                />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={handleLogout} className="text-red-600 cursor-pointer">
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Main Content */}
      <div className="mb-12 mt-20 max-w-xl w-full px-0 relative z-10">
        <div className="w-full max-w-2xl">
          <h1 className="text-4xl font-bold text-blue-900 text-center mb-12">To Do</h1>

          <div className="bg-white rounded-2xl shadow-lg p-8">
            {/* Add New Task */}
            <div className="mb-8">
              <p className="text-gray-600 text-sm mb-4">Add a new task</p>
              <form onSubmit={handleSubmit(onSubmit)} className="flex space-x-3">
                <Input
                  {...register("item")}
                  placeholder="Enter task..."
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg"
                />
                <Button
                  type="submit"
                  disabled={createTodoMutation.isPending}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg"
                >
                  Add Todo
                </Button>
              </form>
              {errors.item && <p className="text-red-500 text-sm mt-1">{errors.item.message}</p>}
            </div>

            {/* Todo List */}
            <div className="space-y-4 mb-8">
              {isLoading ? (
                <div className="text-center py-8 text-gray-500">Loading...</div>
              ) : !todosData?.data || todosData.data.length === 0 ? (
                <div className="text-center py-8 text-gray-500">No todos found</div>
              ) : (
                todosData.data.map((todo: any) => (
                  <div
                    key={todo.id}
                    className="flex items-center justify-between py-3 border-b-2 border-gray-200 last:border-b-0"
                  >
                    <div className="flex items-center space-x-4">
                      <Checkbox
                        checked={selectedTodos.includes(todo.id)}
                        onCheckedChange={(checked) => handleSelectTodo(todo.id, !!checked)}
                        className="w-4 h-4 data-[state=checked]:bg-green-500 data-[state=checked]:border-green-500"
                      />

                      <span className={clsx("text-lg", todo.isDone ? "text-gray-500 line-through" : "text-gray-900")}>
                        {todo.item}
                      </span>
                    </div>

                    <div className="flex items-center space-x-2">
                      {/* Status indicator moved to right */}
                      {todo.isDone ? (
                        <div className="w-6 h-6 bg-green-500 rounded flex items-center justify-center">
                          <Check className="h-4 w-4 text-white" />
                        </div>
                      ) : (
                        <button
                          onClick={() => handleDeleteTodo(todo.id)}
                          className="w-6 h-6 bg-red-500 rounded flex items-center justify-center hover:bg-red-600"
                        >
                          <X className="h-4 w-4 text-white" />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Deleted Selected Button */}
            {selectedTodos.length > 0 && (
              <Button
                onClick={handleDeleteSelected}
                disabled={deleteSelectedMutation.isPending}
                className="bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-lg"
              >
                Deleted Selected
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// Main Dashboard Component
export default function DashboardPage() {
  const { user, token } = useAuthStore()
  const router = useRouter()

  useEffect(() => {
    if (!token) {
      router.push("/auth/login")
      return
    }
  }, [token, router])

  if (!token) {
    return null
  }

  const isAdmin = user?.role === "admin" || user?.email?.includes("admin")

  return isAdmin ? <AdminDashboard /> : <TestUserDashboard />
}
