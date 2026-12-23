import { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router";
import {
  Plus,
  Trash2,
  Check,
  Clock,
  AlertTriangle,
  Calendar,
  Search,
  X,
  ListTodo,
  CheckCircle2,
  Hourglass,
  AlertCircle,
} from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const emptySummary = {
  totalTasks: 0,
  completedCount: 0,
  pendingCount: 0,
  overdueCount: 0,
};

const FILTERS = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "completed", label: "Completed" },
  { key: "overdue", label: "Overdue" },
];

export default function Dashboard() {
  const { user } = useAuth();
  const { searchQuery, setSearchQuery } = useOutletContext();
  const today = new Date().toLocaleDateString("en-CA");

  const [tasks, setTasks] = useState([]);
  const [recentlyAdded, setRecentlyAdded] = useState([]);
  const [summary, setSummary] = useState(emptySummary);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeFilter, setActiveFilter] = useState("all");
  const [isMobileFormOpen, setIsMobileFormOpen] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    targetDate: "",
  });
  const [creating, setCreating] = useState(false);

  const fetchTasks = async () => {
    try {
      setError("");
      const { data } = await api.get("/tasks");
      setTasks(data.tasks || []);
      setRecentlyAdded(data.recentlyAdded || []);
      setSummary(data.summary || emptySummary);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const filteredTasks = useMemo(() => {
    const q = (searchQuery || "").trim().toLowerCase();

    return tasks.filter((task) => {
      const matchesFilter =
        activeFilter === "all" ||
        (activeFilter === "pending" && !task.completed) ||
        (activeFilter === "completed" && task.completed) ||
        (activeFilter === "overdue" && task.isOverdue);

      const matchesSearch =
        !q ||
        task.title.toLowerCase().includes(q) ||
        task.description.toLowerCase().includes(q);

      return matchesFilter && matchesSearch;
    });
  }, [tasks, activeFilter, searchQuery]);

  const filterCounts = {
    all: summary.totalTasks,
    pending: summary.pendingCount,
    completed: summary.completedCount,
    overdue: summary.overdueCount,
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) return;

    if (form.targetDate && form.targetDate < today) {
      setError("Target date cannot be in the past");
      return;
    }

    setCreating(true);
    setError("");
    try {
      await api.post("/tasks", {
        title: form.title,
        description: form.description,
        targetDate: form.targetDate || null,
      });
      setForm({ title: "", description: "", targetDate: "" });
      setIsMobileFormOpen(false);
      await fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create task");
    } finally {
      setCreating(false);
    }
  };

  const handleToggle = async (task) => {
    try {
      await api.patch(`/tasks/${task._id}`, { completed: !task.completed });
      await fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update task");
    }
  };

  const handleDelete = async (taskId) => {
    try {
      await api.delete(`/tasks/${taskId}`);
      await fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete task");
    }
  };

  const clearFilters = () => {
    setSearchQuery("");
    setActiveFilter("all");
  };

  return (
    <div className="space-y-3 sm:space-y-8">
      {/* Compact Header */}
      <div className="flex items-baseline justify-between gap-2">
        <div>
          <p className="hidden sm:block text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-1">
            Workspace
          </p>
          <h1 className="text-lg sm:text-3xl font-semibold tracking-tight text-slate-900">
            Hello, {user?.name}
          </h1>
          <p className="hidden sm:block text-sm sm:text-base text-slate-500 mt-1">
            Manage your tasks, deadlines, and overdue items.
          </p>
        </div>
        <span className="sm:hidden text-[11px] font-medium text-slate-400">
          {summary.pendingCount} left
        </span>
      </div>

      {/* Compact 2x2 KPI Grid on Mobile */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-5">
        <StatCard
          label="Total"
          value={summary.totalTasks}
          icon={ListTodo}
          accent="text-slate-900"
          iconBg="bg-slate-100 text-slate-700"
        />
        <StatCard
          label="Completed"
          value={summary.completedCount}
          icon={CheckCircle2}
          accent="text-emerald-700"
          iconBg="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          label="Pending"
          value={summary.pendingCount}
          icon={Hourglass}
          accent="text-indigo-700"
          iconBg="bg-indigo-50 text-indigo-600"
        />
        <StatCard
          label="Overdue"
          value={summary.overdueCount}
          icon={AlertCircle}
          accent="text-red-700"
          iconBg="bg-red-50 text-red-600"
        />
      </div>

      {error && (
        <div className="rounded-xl sm:rounded-2xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs sm:text-sm text-red-700 flex items-center justify-between gap-3">
          <span>{error}</span>
          <button
            onClick={() => setError("")}
            className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Desktop Add Task Card */}
      <section className="hidden md:block bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6 sm:p-7">
        <h2 className="text-base font-semibold text-slate-900 mb-5">
          Add New Task
        </h2>
        <TaskForm
          form={form}
          setForm={setForm}
          today={today}
          creating={creating}
          onSubmit={handleCreate}
        />
      </section>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-8">
        {/* Tasks Column */}
        <section className="lg:col-span-2 space-y-2.5 sm:space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-4">
            <h2 className="text-sm sm:text-lg font-semibold text-slate-900">
              Your Tasks
            </h2>

            {/* Desktop Search Input (mobile search is in Navbar) */}
            <div className="hidden md:block relative w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tasks..."
                className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-white pl-9 pr-8 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                  title="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-0.5">
            {FILTERS.map((f) => {
              const isActive = activeFilter === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setActiveFilter(f.key)}
                  className={`shrink-0 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium cursor-pointer transition-all border ${
                    isActive
                      ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                      : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  {f.label}{" "}
                  <span
                    className={`ml-0.5 ${
                      isActive ? "text-indigo-100" : "text-slate-400"
                    }`}
                  >
                    {filterCounts[f.key]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Task Card Blocks */}
          {loading ? (
            <div className="bg-white border border-slate-200/80 rounded-xl sm:rounded-2xl p-5 text-sm text-slate-500">
              Loading tasks...
            </div>
          ) : tasks.length === 0 ? (
            <div className="bg-white border border-slate-200/80 rounded-xl sm:rounded-2xl p-7 text-center text-sm text-slate-500">
              No tasks yet. Tap the{" "}
              <span className="font-medium text-indigo-600">+</span> button to
              add your first task.
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="bg-white border border-slate-200/80 rounded-xl sm:rounded-2xl p-7 text-center text-sm text-slate-500 space-y-2.5">
              <p>No tasks match your current search or filter.</p>
              <button
                type="button"
                onClick={clearFilters}
                className="px-4 py-2 rounded-xl bg-indigo-50 text-indigo-700 font-medium hover:bg-indigo-100 cursor-pointer transition-colors"
              >
                Clear search & filters
              </button>
            </div>
          ) : (
            <div className="space-y-2.5 sm:space-y-4">
              {filteredTasks.map((task) => (
                <article
                  key={task._id}
                  className={`group bg-white border rounded-xl sm:rounded-2xl p-3 sm:p-6 flex items-start justify-between gap-2.5 sm:gap-4 shadow-sm transition-all duration-200 hover:shadow-md sm:hover:-translate-y-0.5 ${
                    task.isOverdue
                      ? "border-red-200 bg-red-50/20 hover:border-red-300"
                      : "border-slate-200/80 hover:border-indigo-200"
                  }`}
                >
                  <div className="flex items-start gap-2.5 sm:gap-4 min-w-0">
                    <button
                      type="button"
                      onClick={() => handleToggle(task)}
                      aria-label={
                        task.completed ? "Mark incomplete" : "Mark complete"
                      }
                      className={`mt-0.5 w-5 h-5 sm:w-6 sm:h-6 rounded-full border-2 flex items-center justify-center shrink-0 cursor-pointer transition-all duration-200 active:scale-90 ${
                        task.completed
                          ? "bg-emerald-500 border-emerald-500 text-white shadow-sm"
                          : "border-slate-300 text-transparent hover:border-indigo-500 hover:bg-indigo-50"
                      }`}
                    >
                      <Check
                        className={`w-3 h-3 sm:w-3.5 sm:h-3.5 stroke-[3] transition-transform duration-200 ${
                          task.completed ? "scale-100" : "scale-0"
                        }`}
                      />
                    </button>

                    <div className="min-w-0 space-y-0.5 sm:space-y-1.5">
                      <h3
                        className={`text-sm sm:text-base font-semibold leading-snug tracking-tight transition-colors ${
                          task.completed
                            ? "line-through text-slate-400"
                            : "text-slate-900"
                        }`}
                      >
                        {task.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-500 leading-relaxed line-clamp-2 sm:line-clamp-none">
                        {task.description}
                      </p>

                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 pt-1 sm:pt-2 text-[10px] sm:text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded-md sm:rounded-lg bg-slate-50 border border-slate-200/70">
                          <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-400" />
                          {task.daysAgoLabel}
                          <span className="hidden sm:inline">
                            · {task.createdDate} {task.createdTime}
                          </span>
                        </span>

                        {task.targetDate && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded-md sm:rounded-lg bg-indigo-50/70 border border-indigo-100 text-indigo-700">
                            <Calendar className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                            {new Date(task.targetDate).toLocaleDateString(
                              "en-CA",
                            )}
                          </span>
                        )}

                        {task.isOverdue && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded-md sm:rounded-lg bg-red-50 border border-red-200 text-red-700 font-medium">
                            <AlertTriangle className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                            {task.daysOverdue}d overdue
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDelete(task._id)}
                    className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center rounded-lg sm:rounded-xl bg-red-50/70 text-red-500 hover:bg-red-100 hover:text-red-700 active:scale-95 transition-all cursor-pointer shrink-0"
                    title="Delete task"
                    aria-label="Delete task"
                  >
                    <Trash2 className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Recently Added Card */}
        <aside className="space-y-2.5 sm:space-y-4">
          <h2 className="text-sm sm:text-lg font-semibold text-slate-900">
            Recently Added
          </h2>
          <div className="bg-white border border-slate-200/80 rounded-xl sm:rounded-2xl shadow-sm divide-y divide-slate-100 overflow-hidden">
            {recentlyAdded.length === 0 ? (
              <p className="p-4 sm:p-6 text-xs sm:text-sm text-slate-500">
                Nothing added yet.
              </p>
            ) : (
              recentlyAdded.map((item) => (
                <div
                  key={item._id}
                  className="p-3 sm:p-5 hover:bg-slate-50/70 transition-colors"
                >
                  <p className="text-xs sm:text-sm font-semibold text-slate-800 truncate">
                    {item.title}
                  </p>
                  <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
                    <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-400" />
                    {item.daysAgoLabel} · {item.createdTime}
                  </p>
                </div>
              ))
            )}
          </div>
        </aside>
      </div>

      {/* Mobile Floating Action Button (FAB) */}
      <button
        type="button"
        onClick={() => setIsMobileFormOpen(true)}
        aria-label="Add new task"
        className="md:hidden fixed bottom-20 right-4 z-40 w-12 h-12 rounded-2xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white shadow-lg shadow-indigo-600/30 flex items-center justify-center cursor-pointer transition-all"
      >
        <Plus className="w-6 h-6 stroke-[2.5]" />
      </button>

      {/* Centered Mobile Modal — clicks outside close it */}
      {isMobileFormOpen && (
        <div
          onClick={() => setIsMobileFormOpen(false)}
          className="md:hidden fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-[2px] p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-white rounded-2xl border border-slate-200 shadow-2xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">
                Add New Task
              </h2>
              <button
                type="button"
                onClick={() => setIsMobileFormOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded-xl bg-slate-100 text-slate-600 cursor-pointer"
                aria-label="Close form"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <TaskForm
              form={form}
              setForm={setForm}
              today={today}
              creating={creating}
              onSubmit={handleCreate}
              mobile
            />
          </div>
        </div>
      )}
    </div>
  );
}

function TaskForm({
  form,
  setForm,
  today,
  creating,
  onSubmit,
  mobile = false,
}) {
  return (
    <form
      onSubmit={onSubmit}
      className={
        mobile
          ? "flex flex-col gap-3"
          : "grid grid-cols-1 md:grid-cols-12 gap-4"
      }
    >
      <input
        type="text"
        required
        placeholder="Task title"
        value={form.title}
        onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
        className={`${
          mobile ? "w-full" : "md:col-span-4"
        } min-h-[42px] rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500`}
      />
      <input
        type="text"
        required
        placeholder="Short description"
        value={form.description}
        onChange={(e) =>
          setForm((p) => ({ ...p, description: e.target.value }))
        }
        className={`${
          mobile ? "w-full" : "md:col-span-4"
        } min-h-[42px] rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500`}
      />
      <input
        type="date"
        min={today}
        value={form.targetDate}
        onChange={(e) => setForm((p) => ({ ...p, targetDate: e.target.value }))}
        className={`${
          mobile ? "w-full" : "md:col-span-2"
        } min-h-[42px] rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500`}
      />
      <button
        type="submit"
        disabled={creating}
        className={`${
          mobile ? "w-full" : "md:col-span-2"
        } min-h-[42px] flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] disabled:opacity-60 text-white text-sm font-medium py-2 px-4 cursor-pointer transition-all shadow-sm`}
      >
        <Plus className="w-4 h-4" />
        {creating ? "Adding..." : "Add Task"}
      </button>
    </form>
  );
}

function StatCard({ label, value, icon: Icon, accent, iconBg }) {
  return (
    <div className="bg-white border border-slate-200/80 rounded-xl sm:rounded-2xl px-3 py-2 sm:p-6 shadow-sm flex items-center justify-between gap-2 sm:gap-4 hover:shadow-md transition-shadow">
      <div className="min-w-0">
        <p className="text-[10px] sm:text-xs font-medium uppercase tracking-wide text-slate-500 truncate">
          {label}
        </p>
        <p
          className={`text-lg sm:text-3xl font-semibold leading-tight tracking-tight mt-0.5 sm:mt-1.5 ${accent}`}
        >
          {value}
        </p>
      </div>
      <div
        className={`w-7 h-7 sm:w-11 sm:h-11 rounded-lg sm:rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}
      >
        <Icon className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
      </div>
    </div>
  );
}
