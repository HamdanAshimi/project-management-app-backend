import mongoose from "mongoose";
import Project from "../models/Project.js";
import Task from "../models/Task.js";

export async function createProject(req, res) {
  try {
    const { title, description, dueDate } = req.body;

    if (!title || !description || !dueDate) {
      return res.status(400).json({
        message: "Please provide all required fields",
      });
    }

    const project = await Project.create({
      title,
      description,
      dueDate,
      user: req.user._id,
    });

    res.status(201).json({
      message: "Project created successfully",
      project,
    });
  } catch (error) {
    console.error("CREATE PROJECT ERROR:", error);

    res.status(500).json({
      message: "Server error",
    });
  }
}

export async function getProjects(req, res) {
  try {
    const projects = await Project.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      projects,
    });
  } catch (error) {
    console.error("GET PROJECTS ERROR:", error);

    res.status(500).json({
      message: "Server error",
    });
  }
}

export async function getProject(req, res) {
  try {
    const project = await Project.findOne({
      _id: req.params.projectId,
      user: req.user._id,
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
      });
    }

    res.status(200).json({
      project,
    });
  } catch (error) {
    console.error("GET PROJECT ERROR:", error);

    res.status(500).json({
      message: "Server error",
    });
  }
}

export async function updateProject(req, res) {
  try {
    const { title, description, dueDate } = req.body;

    const project = await Project.findOne({
      _id: req.params.projectId,
      user: req.user._id,
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
      });
    }

    if (title !== undefined) project.title = title;
    if (description !== undefined) project.description = description;
    if (dueDate !== undefined) project.dueDate = dueDate;

    await project.save();

    res.status(200).json({
      message: "Project updated successfully",
      project,
    });
  } catch (error) {
    console.error("UPDATE PROJECT ERROR:", error);

    res.status(500).json({
      message: "Server error",
    });
  }
}

export async function deleteProject(req, res) {
  try {
    const project = await Project.findOneAndDelete({
      _id: req.params.projectId,
      user: req.user._id,
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
      });
    }

    // Delete all tasks belonging to this project
    await Task.deleteMany({
      project: project._id,
      user: req.user._id,
    });

    res.status(200).json({
      message: "Project and its tasks deleted successfully",
    });
  } catch (error) {
    console.error("DELETE PROJECT ERROR:", error);

    res.status(500).json({
      message: "Server error",
    });
  }
}

export async function getOverview(req, res) {
  try {
    const userId = new mongoose.Types.ObjectId(req.user._id);

    // Get all projects belonging to the logged-in user
    const projects = await Project.find({
      user: userId,
    })
      .select("title createdAt")
      .sort({ createdAt: -1, _id: -1 })
      .lean();

    const projectIds = projects.map((project) => project._id);

    // Calculate task statistics for each project
    const taskStats = await Task.aggregate([
      {
        $match: {
          user: userId,
          project: { $in: projectIds },
        },
      },
      {
        $group: {
          _id: "$project",

          totalTasks: {
            $sum: 1,
          },

          completedTasks: {
            $sum: {
              $cond: [{ $eq: ["$completed", true] }, 1, 0],
            },
          },
        },
      },
    ]);

    // Create a lookup for project statistics
    const statsMap = new Map(
      taskStats.map((stat) => [stat._id.toString(), stat]),
    );

    // Calculate overall statistics
    const totalProjects = projects.length;

    const totalTasks = taskStats.reduce(
      (total, stat) => total + stat.totalTasks,
      0,
    );

    const completedTasks = taskStats.reduce(
      (total, stat) => total + stat.completedTasks,
      0,
    );

    const pendingTasks = totalTasks - completedTasks;

    const overallProgress =
      totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

    // Get the five most recent projects
    const recentProjects = projects.slice(0, 5).map((project) => {
      const stats = statsMap.get(project._id.toString());

      const total = stats?.totalTasks || 0;

      const completed = stats?.completedTasks || 0;

      return {
        ...project,
        totalTasks: total,
        completedTasks: completed,
        progress: total === 0 ? 0 : Math.round((completed / total) * 100),
      };
    });

    res.status(200).json({
      stats: {
        totalProjects,
        totalTasks,
        completedTasks,
        pendingTasks,
        overallProgress,
      },
      recentProjects,
    });
  } catch (error) {
    console.error("GET OVERVIEW ERROR:", error);

    res.status(500).json({
      message: "Failed to load dashboard overview",
    });
  }
}
