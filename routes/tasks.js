const express = require("express");
const router = express.Router();
const db = require("../db");
const Task = db.Task;
const Attachment = db.Attachment;
const auth = require("../middleware/auth");
const upload = require("../middleware/upload");
const fs = require("fs");

router.get("/", auth, async (req, res) => {
  try {
    const tasks = await Task.findAll({
      where: { userId: req.user.userId },
      include: [Attachment],
    });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/", auth, async (req, res) => {
  try {
    const task = await Task.create({ ...req.body, userId: req.user.userId });
    res.status(201).json(task);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put("/:id", auth, async (req, res) => {
  try {
    const task = await Task.findOne({
      where: { id: req.params.id, userId: req.user.userId },
    });
    if (!task) return res.status(404).json({ error: "Task not found" });
    await task.update(req.body);
    res.json(task);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete("/:id", auth, async (req, res) => {
  try {
    const task = await Task.findOne({
      where: { id: req.params.id, userId: req.user.userId },
    });
    if (!task) return res.status(404).json({ error: "Task not found" });
    await task.destroy();
    res.json({ message: "Task deleted successfully" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post("/:id/upload", auth, upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });
    const task = await Task.findOne({
      where: { id: req.params.id, userId: req.user.userId },
    });
    if (!task) {
      fs.unlinkSync(req.file.path);
      return res.status(404).json({ error: "Task not found" });
    }
    const attachment = await Attachment.create({
      filename: req.file.originalname,
      filepath: req.file.path,
      size: req.file.size,
      taskId: task.id,
    });
    res.status(201).json({ message: "File uploaded", attachment });
  } catch (err) {
    if (req.file) fs.unlinkSync(req.file.path);
    res.status(400).json({ error: err.message });
  }
});

router.get("/:id/download/:fileId", auth, async (req, res) => {
  try {
    const attachment = await Attachment.findOne({
      where: { id: req.params.fileId },
      include: {
        model: Task,
        where: { userId: req.user.userId },
        attributes: [],
      },
    });
    if (!attachment) {
      return res.status(404).json({ error: "File not found" });
    }
    res.download(attachment.filepath, attachment.filename);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete("/:id/file/:fileId", auth, async (req, res) => {
  try {
    const attachment = await Attachment.findOne({
      where: { id: req.params.fileId },
      include: {
        model: Task,
        where: { userId: req.user.userId },
        attributes: [],
      },
    });
    if (!attachment) {
      return res.status(404).json({ error: "File not found" });
    }
    fs.unlinkSync(attachment.filepath);
    await attachment.destroy();
    res.json({ message: "File deleted" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
