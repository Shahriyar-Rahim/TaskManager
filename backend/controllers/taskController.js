import Task from "../models/Task.js";

const DAY_MS = 1000 * 60 * 60 * 24;


const isPastDate = (date) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const checkDate = new Date(date);
  checkDate.setHours(0, 0, 0, 0);

  return checkDate < today;
};

const formatTask = (taskDoc) => {
  const task = taskDoc.toObject ? taskDoc.toObject() : taskDoc;
  const now = new Date();
  const createdAt = new Date(task.createdAt);

  const diffMs = now - createdAt;
  const daysAgo = Math.max(0, Math.floor(diffMs / DAY_MS));
  const daysAgoLabel =
    daysAgo === 0 ? "Today" : daysAgo === 1 ? "1 day ago" : `${daysAgo} days ago`;

  let isOverdue = false;
  let daysOverdue = 0;

  if (task.targetDate && !task.completed) {
    const target = new Date(task.targetDate);
    if (now > target) {
      isOverdue = true;
      daysOverdue = Math.max(1, Math.ceil((now - target) / DAY_MS));
    }
  }

  return {
    ...task,
    createdDate: createdAt.toLocaleDateString("en-CA"),
    createdTime: createdAt.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    daysAgo,
    daysAgoLabel,
    isOverdue,
    daysOverdue,
  };
};

export const getTasks = async (req, res) => {
  try {
    const rawTasks = await Task.find({ user: req.user.id }).sort({ createdAt: -1 });
    const tasks = rawTasks.map(formatTask);

    const totalTasks = tasks.length;
    const completedCount = tasks.filter((t) => t.completed).length;
    const pendingCount = totalTasks - completedCount;
    const overdueCount = tasks.filter((t) => t.isOverdue).length;

    const recentlyAdded = tasks.slice(0, 5);

    res.json({
      summary: {
        totalTasks,
        completedCount,
        pendingCount,
        overdueCount,
      },
      recentlyAdded,
      tasks,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createTask = async (req, res) => {
  try {
    const { title, description, targetDate } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: "Task title is required" });
    }
    if (!description || !description.trim()) {
      return res.status(400).json({ message: "Task description is required" });
    }

    let parsedTargetDate = null;
    if (targetDate) {
      parsedTargetDate = new Date(targetDate);
      if (isNaN(parsedTargetDate.getTime())) {
        return res.status(400).json({ message: "Invalid target date" });
      }
      if (isPastDate(parsedTargetDate)) {
        return res
          .status(400)
          .json({ message: "Target date cannot be in the past" });
      }
    }

    const task = await Task.create({
      user: req.user.id,
      title: title.trim(),
      description: description.trim(),
      targetDate: parsedTargetDate,
    });

    res.status(201).json({
      task: formatTask(task),
      message: "Task created successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateTask = async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user.id });
    if (!task) return res.status(404).json({ message: "Task not found" });

    if (typeof req.body.title === "string") task.title = req.body.title.trim();
    if (typeof req.body.description === "string")
      task.description = req.body.description.trim();
    if (typeof req.body.completed === "boolean") task.completed = req.body.completed;

    if (req.body.targetDate !== undefined) {
      if (req.body.targetDate === null || req.body.targetDate === "") {
        task.targetDate = null;
      } else {
        const parsed = new Date(req.body.targetDate);
        if (isNaN(parsed.getTime())) {
          return res.status(400).json({ message: "Invalid target date" });
        }
        if (isPastDate(parsed)) {
          return res
            .status(400)
            .json({ message: "Target date cannot be in the past" });
        }
        task.targetDate = parsed;
      }
    }

    await task.save();
    res.json({ task: formatTask(task) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }
    res.json({ message: "Task deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};