const Task = require("../models/Task.model");
const { errorResponse, successResponse } = require("../utils/response");
const { createTaskSchema } = require("../validation/validation");
// Create Task
const createTask = async (req, res) => {
  try {
    const { title } = req.body;
    const { userId } = req.user;

    const { error } = createTaskSchema.validate(req.body);
    if (error) return errorResponse(res, 400, error.details[0].message);

    const task = await Task.create({
      title,
      userId: userId,
    });

    return successResponse(res, 201, {}, "Task created successfully");
  } catch (error) {
    console.log(error);
    return errorResponse(res, 500, "Internal Server Error");
  }
};

// specific login user tasks
const getTasks = async (req, res) => {
  try {
    let { page = "", limit = "", completed, search } = req.query;
    const { userId } = req.user;
    const query = {
      userId: userId,
    };

    // completed task filter
    if (completed) {
      query.completed = completed;
    }

    // search task by title
    if (search) {
      query.title = {
        $regex: search,
        $options: "i",
      };
    }
    let tasks;
    let totalTasks;
    if (page && limit) {
      page = parseInt(page);
      limit = parseInt(limit);
      totalTasks = await Task.countDocuments(query);
      tasks = await Task.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit);
    } else {
      tasks = await Task.find(query).sort({ createdAt: -1 });
    }

    return successResponse(
      res,
      200,
      page && limit
        ? {
            data: tasks,
            page: page,
            limit: limit,
            total: totalTasks,
            totalPages: Math.ceil(totalTasks / limit),
          }
        : { data: tasks },
      "Tasks fetched successfully",
    );
  } catch (error) {
    return sendError(res, error.message, 500);
  }
};

// login user update task
const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.user;
    const { title, completed } = req.body;

    const task = await Task.findOne({
      _id: id,
      userId: userId,
    });

    if (!task) {
      return errorResponse(res, 404, "Task not found");
    }

    if (title !== undefined) task.title = title;
    if (completed !== undefined) task.completed = completed;

    await task.save();

    return successResponse(res, 200, {}, "Task updated successfully");
  } catch (error) {
    console.log(error);
    return errorResponse(res, 500, "Internal Server Error");
  }
};

// login user delete their task
const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.user;

    const task = await Task.findOneAndDelete({
      _id: id,
      userId: userId,
    });

    if (!task) {
      return errorResponse(res, 404, "Task not found");
    }
    return successResponse(res, 200, {}, "Task deleted successfully");
  } catch (error) {
    console.log(error);
    return errorResponse(res, 500, "Internal Server Error");
  }
};

module.exports = {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
};
