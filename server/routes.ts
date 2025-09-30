import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { requireAuth } from "./auth";
import { insertPostSchema, insertCommentSchema, insertLikeSchema, insertFollowSchema, type User } from "@shared/schema";

// Sanitize user data by removing sensitive fields
function sanitizeUser(user: User | undefined) {
  if (!user) return undefined;
  const { password, ...safeUser } = user;
  return safeUser;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Get current user - handled by auth.ts setupAuth

  // Posts endpoints
  app.get("/api/posts", async (req, res) => {
    const { userId, limit, offset } = req.query;
    const posts = await storage.getPosts(
      userId as string, 
      limit ? parseInt(limit as string) : undefined,
      offset ? parseInt(offset as string) : undefined
    );

    // Enrich posts with author info and stats
    const enrichedPosts = await Promise.all(posts.map(async (post) => {
      const author = await storage.getUser(post.authorId);
      const stats = await storage.getPostStats(post.id);
      return {
        ...post,
        author: sanitizeUser(author),
        ...stats,
      };
    }));

    res.json(enrichedPosts);
  });

  app.post("/api/posts", requireAuth, async (req, res) => {
    try {
      const validatedData = insertPostSchema.parse(req.body);
      const post = await storage.createPost(validatedData, req.user!.id);
      
      const author = await storage.getUser(post.authorId);
      const stats = await storage.getPostStats(post.id);
      
      res.json({
        ...post,
        author: sanitizeUser(author),
        ...stats,
      });
    } catch (error) {
      res.status(400).json({ error: "Invalid post data" });
    }
  });

  app.delete("/api/posts/:id", async (req, res) => {
    const { id } = req.params;
    const success = await storage.deletePost(id);
    
    if (!success) {
      return res.status(404).json({ error: "Post not found" });
    }
    
    res.json({ success: true });
  });

  // Comments endpoints
  app.get("/api/posts/:postId/comments", async (req, res) => {
    const { postId } = req.params;
    const comments = await storage.getCommentsByPost(postId);
    
    // Enrich comments with author info
    const enrichedComments = await Promise.all(comments.map(async (comment) => {
      const author = await storage.getUser(comment.authorId);
      return {
        ...comment,
        author: sanitizeUser(author),
      };
    }));
    
    res.json(enrichedComments);
  });

  app.post("/api/posts/:postId/comments", requireAuth, async (req, res) => {
    try {
      const { postId } = req.params;
      const validatedData = insertCommentSchema.parse({ ...req.body, postId });
      const comment = await storage.createComment(validatedData, req.user!.id);
      
      const author = await storage.getUser(comment.authorId);
      
      res.json({
        ...comment,
        author: sanitizeUser(author),
      });
    } catch (error) {
      res.status(400).json({ error: "Invalid comment data" });
    }
  });

  // Likes endpoints
  app.get("/api/posts/:postId/likes", async (req, res) => {
    const { postId } = req.params;
    const likes = await storage.getLikesByPost(postId);
    res.json(likes);
  });

  app.post("/api/posts/:postId/like", requireAuth, async (req, res) => {
    const { postId } = req.params;
    const userId = req.user!.id;
    
    // Check if already liked
    const existingLike = await storage.getLike(postId, userId);
    if (existingLike) {
      return res.status(400).json({ error: "Post already liked" });
    }
    
    const like = await storage.createLike({ postId }, userId);
    res.json(like);
  });

  app.delete("/api/posts/:postId/like", requireAuth, async (req, res) => {
    const { postId } = req.params;
    const userId = req.user!.id;
    
    const success = await storage.deleteLike(postId, userId);
    if (!success) {
      return res.status(404).json({ error: "Like not found" });
    }
    
    res.json({ success: true });
  });

  // Follow endpoints
  app.get("/api/users/:userId/followers", async (req, res) => {
    const { userId } = req.params;
    const followers = await storage.getFollowers(userId);
    
    // Enrich with user info
    const enrichedFollowers = await Promise.all(followers.map(async (follow) => {
      const user = await storage.getUser(follow.followerId);
      return { ...follow, user: sanitizeUser(user) };
    }));
    
    res.json(enrichedFollowers);
  });

  app.get("/api/users/:userId/following", async (req, res) => {
    const { userId } = req.params;
    const following = await storage.getFollowing(userId);
    
    // Enrich with user info
    const enrichedFollowing = await Promise.all(following.map(async (follow) => {
      const user = await storage.getUser(follow.followingId);
      return { ...follow, user: sanitizeUser(user) };
    }));
    
    res.json(enrichedFollowing);
  });

  app.post("/api/users/:userId/follow", requireAuth, async (req, res) => {
    const { userId: followingId } = req.params;
    const followerId = req.user!.id;
    
    if (followerId === followingId) {
      return res.status(400).json({ error: "Cannot follow yourself" });
    }
    
    // Check if already following
    const existingFollow = await storage.getFollow(followerId, followingId);
    if (existingFollow) {
      return res.status(400).json({ error: "Already following user" });
    }
    
    const follow = await storage.createFollow({ followingId }, followerId);
    res.json(follow);
  });

  app.delete("/api/users/:userId/follow", requireAuth, async (req, res) => {
    const { userId: followingId } = req.params;
    const followerId = req.user!.id;
    
    const success = await storage.deleteFollow(followerId, followingId);
    if (!success) {
      return res.status(404).json({ error: "Follow relationship not found" });
    }
    
    res.json({ success: true });
  });

  // User stats endpoint
  app.get("/api/users/:userId/stats", async (req, res) => {
    const { userId } = req.params;
    const stats = await storage.getUserStats(userId);
    res.json(stats);
  });

  // Get all users (for network/search)
  app.get("/api/users", async (req, res) => {
    const { search, limit, offset } = req.query;
    const users = await storage.getUsers(
      search as string,
      limit ? parseInt(limit as string) : undefined,
      offset ? parseInt(offset as string) : undefined
    );
    
    // Sanitize and enrich with follow status if authenticated
    // Optimize: Fetch all follows in a single query instead of N queries
    let followingSet = new Set<string>();
    if (req.isAuthenticated()) {
      const following = await storage.getFollowing(req.user!.id);
      followingSet = new Set(following.map(f => f.followingId));
    }
    
    const enrichedUsers = users.map((user) => {
      const safeUser = sanitizeUser(user);
      
      // Check if current user follows this user using the pre-fetched set
      if (req.isAuthenticated() && req.user!.id !== user.id) {
        return { ...safeUser, isConnected: followingSet.has(user.id) };
      }
      
      return { ...safeUser, isConnected: false };
    });
    
    res.json(enrichedUsers);
  });

  const httpServer = createServer(app);
  return httpServer;
}
