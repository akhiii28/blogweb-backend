import express from "express";
import Post from "../models/Post.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

router.get("/", async (req, res) => {
  const posts = await Post.find().populate("author", "username email").sort({ createdAt: -1 });;
  
  res.json(posts);
});

router.post("/create", authMiddleware, async (req, res) => {
  const newPost = new Post({
    title: req.body.title,
    content: req.body.content,
    author: req.user.id
  });
  await newPost.save();
  res.status(201).json(newPost);
});

router.get("/my/posts", authMiddleware, async (req, res) => {
  try {
    const posts = await Post.find({ author: req.user.id })
      .populate("author", "username email")
      .sort({ createdAt: -1 });
    res.json(posts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/:id", async (req, res) => {
  const post = await Post.findById(req.params.id).populate("author");
  if (!post) return res.status(404).json({ message: "Post not found" });
  res.json(post);
});

router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    if (post.author.toString() !== req.user.id)
      return res.status(403).json({ message: "Not authorized" });

    await post.deleteOne();
    res.json({ message: "Post deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});


export default router;
