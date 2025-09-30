import { type User, type Post, type Comment, type Like, type Follow, type InsertUser, type InsertPost, type InsertComment, type InsertLike, type InsertFollow, users, posts, comments, likes, follows } from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { eq, and, desc, asc } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUsers(search?: string, limit?: number, offset?: number): Promise<User[]>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;

  // Posts
  getPost(id: string): Promise<Post | undefined>;
  getPosts(userId?: string, limit?: number, offset?: number): Promise<Post[]>;
  createPost(post: InsertPost, authorId: string): Promise<Post>;
  updatePost(id: string, updates: Partial<Post>): Promise<Post | undefined>;
  deletePost(id: string): Promise<boolean>;

  // Comments
  getCommentsByPost(postId: string): Promise<Comment[]>;
  createComment(comment: InsertComment, authorId: string): Promise<Comment>;
  deleteComment(id: string): Promise<boolean>;

  // Likes
  getLikesByPost(postId: string): Promise<Like[]>;
  getLike(postId: string, userId: string): Promise<Like | undefined>;
  createLike(like: InsertLike, userId: string): Promise<Like>;
  deleteLike(postId: string, userId: string): Promise<boolean>;

  // Follows
  getFollowers(userId: string): Promise<Follow[]>;
  getFollowing(userId: string): Promise<Follow[]>;
  getFollow(followerId: string, followingId: string): Promise<Follow | undefined>;
  createFollow(follow: InsertFollow, followerId: string): Promise<Follow>;
  deleteFollow(followerId: string, followingId: string): Promise<boolean>;

  // Stats
  getPostStats(postId: string): Promise<{ likesCount: number; commentsCount: number }>;
  getUserStats(userId: string): Promise<{ followersCount: number; followingCount: number; postsCount: number }>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private posts: Map<string, Post> = new Map();
  private comments: Map<string, Comment> = new Map();
  private likes: Map<string, Like> = new Map();
  private follows: Map<string, Follow> = new Map();

  constructor() {
    // Add some sample users
    const sampleUser: User = {
      id: "user-1",
      username: "alexchen",
      password: "hashedpassword",
      firstName: "Alex",
      lastName: "Chen",
      email: "alex.chen@example.com",
      title: "Senior Product Manager",
      company: "Tech Innovations Inc.",
      bio: "Passionate about building products that make a difference",
      profileImage: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&h=150",
      role: "user",
      createdAt: new Date(),
    };
    this.users.set(sampleUser.id, sampleUser);
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async getUsers(search?: string, limit = 50, offset = 0): Promise<User[]> {
    let usersList = Array.from(this.users.values());
    
    if (search) {
      const searchLower = search.toLowerCase();
      usersList = usersList.filter(user => 
        user.firstName?.toLowerCase().includes(searchLower) ||
        user.lastName?.toLowerCase().includes(searchLower) ||
        user.username.toLowerCase().includes(searchLower) ||
        user.title?.toLowerCase().includes(searchLower) ||
        user.company?.toLowerCase().includes(searchLower)
      );
    }
    
    return usersList.slice(offset, offset + limit);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser,
      role: insertUser.role ?? null,
      firstName: insertUser.firstName ?? null,
      lastName: insertUser.lastName ?? null,
      email: insertUser.email ?? null,
      title: insertUser.title ?? null,
      company: insertUser.company ?? null,
      bio: insertUser.bio ?? null,
      profileImage: insertUser.profileImage ?? null,
      id, 
      createdAt: new Date() 
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getPost(id: string): Promise<Post | undefined> {
    return this.posts.get(id);
  }

  async getPosts(userId?: string, limit = 20, offset = 0): Promise<Post[]> {
    let posts = Array.from(this.posts.values())
      .filter(post => !post.isDeleted)
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
    
    if (userId) {
      posts = posts.filter(post => post.authorId === userId);
    }
    
    return posts.slice(offset, offset + limit);
  }

  async createPost(insertPost: InsertPost, authorId: string): Promise<Post> {
    const id = randomUUID();
    const post: Post = {
      ...insertPost,
      privacy: insertPost.privacy ?? null,
      imageUrl: insertPost.imageUrl ?? null,
      videoUrl: insertPost.videoUrl ?? null,
      id,
      authorId,
      createdAt: new Date(),
      updatedAt: new Date(),
      isDeleted: false,
    };
    this.posts.set(id, post);
    return post;
  }

  async updatePost(id: string, updates: Partial<Post>): Promise<Post | undefined> {
    const post = this.posts.get(id);
    if (!post) return undefined;
    
    const updatedPost = { ...post, ...updates, updatedAt: new Date() };
    this.posts.set(id, updatedPost);
    return updatedPost;
  }

  async deletePost(id: string): Promise<boolean> {
    const post = this.posts.get(id);
    if (!post) return false;
    
    post.isDeleted = true;
    this.posts.set(id, post);
    return true;
  }

  async getCommentsByPost(postId: string): Promise<Comment[]> {
    return Array.from(this.comments.values())
      .filter(comment => comment.postId === postId && !comment.isDeleted)
      .sort((a, b) => new Date(a.createdAt!).getTime() - new Date(b.createdAt!).getTime());
  }

  async createComment(insertComment: InsertComment, authorId: string): Promise<Comment> {
    const id = randomUUID();
    const comment: Comment = {
      ...insertComment,
      id,
      authorId,
      createdAt: new Date(),
      isDeleted: false,
    };
    this.comments.set(id, comment);
    return comment;
  }

  async deleteComment(id: string): Promise<boolean> {
    const comment = this.comments.get(id);
    if (!comment) return false;
    
    comment.isDeleted = true;
    this.comments.set(id, comment);
    return true;
  }

  async getLikesByPost(postId: string): Promise<Like[]> {
    return Array.from(this.likes.values()).filter(like => like.postId === postId);
  }

  async getLike(postId: string, userId: string): Promise<Like | undefined> {
    return Array.from(this.likes.values()).find(like => like.postId === postId && like.userId === userId);
  }

  async createLike(insertLike: InsertLike, userId: string): Promise<Like> {
    const id = randomUUID();
    const like: Like = {
      ...insertLike,
      id,
      userId,
      createdAt: new Date(),
    };
    this.likes.set(id, like);
    return like;
  }

  async deleteLike(postId: string, userId: string): Promise<boolean> {
    const like = Array.from(this.likes.values()).find(l => l.postId === postId && l.userId === userId);
    if (!like) return false;
    
    this.likes.delete(like.id);
    return true;
  }

  async getFollowers(userId: string): Promise<Follow[]> {
    return Array.from(this.follows.values()).filter(follow => follow.followingId === userId);
  }

  async getFollowing(userId: string): Promise<Follow[]> {
    return Array.from(this.follows.values()).filter(follow => follow.followerId === userId);
  }

  async getFollow(followerId: string, followingId: string): Promise<Follow | undefined> {
    return Array.from(this.follows.values()).find(follow => 
      follow.followerId === followerId && follow.followingId === followingId
    );
  }

  async createFollow(insertFollow: InsertFollow, followerId: string): Promise<Follow> {
    const id = randomUUID();
    const follow: Follow = {
      ...insertFollow,
      id,
      followerId,
      createdAt: new Date(),
    };
    this.follows.set(id, follow);
    return follow;
  }

  async deleteFollow(followerId: string, followingId: string): Promise<boolean> {
    const follow = Array.from(this.follows.values()).find(f => 
      f.followerId === followerId && f.followingId === followingId
    );
    if (!follow) return false;
    
    this.follows.delete(follow.id);
    return true;
  }

  async getPostStats(postId: string): Promise<{ likesCount: number; commentsCount: number }> {
    const likes = await this.getLikesByPost(postId);
    const comments = await this.getCommentsByPost(postId);
    return {
      likesCount: likes.length,
      commentsCount: comments.length,
    };
  }

  async getUserStats(userId: string): Promise<{ followersCount: number; followingCount: number; postsCount: number }> {
    const followers = await this.getFollowers(userId);
    const following = await this.getFollowing(userId);
    const posts = await this.getPosts(userId);
    return {
      followersCount: followers.length,
      followingCount: following.length,
      postsCount: posts.length,
    };
  }
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUsers(search?: string, limit = 50, offset = 0): Promise<User[]> {
    if (search) {
      const { sql, ilike } = await import('drizzle-orm');
      const searchPattern = `%${search}%`;
      const usersList = await db
        .select()
        .from(users)
        .where(
          sql`${users.firstName} ILIKE ${searchPattern} 
              OR ${users.lastName} ILIKE ${searchPattern} 
              OR ${users.username} ILIKE ${searchPattern} 
              OR ${users.title} ILIKE ${searchPattern} 
              OR ${users.company} ILIKE ${searchPattern}`
        )
        .limit(limit)
        .offset(offset);
      return usersList;
    }
    
    const usersList = await db
      .select()
      .from(users)
      .limit(limit)
      .offset(offset);
    return usersList;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set(updates)
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  async getPost(id: string): Promise<Post | undefined> {
    const [post] = await db.select().from(posts).where(eq(posts.id, id));
    return post || undefined;
  }

  async getPosts(userId?: string, limit = 20, offset = 0): Promise<Post[]> {
    let query = db
      .select()
      .from(posts)
      .where(eq(posts.isDeleted, false))
      .orderBy(desc(posts.createdAt))
      .limit(limit)
      .offset(offset);

    if (userId) {
      query = db
        .select()
        .from(posts)
        .where(and(eq(posts.isDeleted, false), eq(posts.authorId, userId)))
        .orderBy(desc(posts.createdAt))
        .limit(limit)
        .offset(offset);
    }

    return await query;
  }

  async createPost(insertPost: InsertPost, authorId: string): Promise<Post> {
    const [post] = await db
      .insert(posts)
      .values({ ...insertPost, authorId })
      .returning();
    return post;
  }

  async updatePost(id: string, updates: Partial<Post>): Promise<Post | undefined> {
    const [post] = await db
      .update(posts)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(posts.id, id))
      .returning();
    return post || undefined;
  }

  async deletePost(id: string): Promise<boolean> {
    const [post] = await db
      .update(posts)
      .set({ isDeleted: true })
      .where(eq(posts.id, id))
      .returning();
    return !!post;
  }

  async getCommentsByPost(postId: string): Promise<Comment[]> {
    return await db
      .select()
      .from(comments)
      .where(and(eq(comments.postId, postId), eq(comments.isDeleted, false)))
      .orderBy(asc(comments.createdAt));
  }

  async createComment(insertComment: InsertComment, authorId: string): Promise<Comment> {
    const [comment] = await db
      .insert(comments)
      .values({ ...insertComment, authorId })
      .returning();
    return comment;
  }

  async deleteComment(id: string): Promise<boolean> {
    const [comment] = await db
      .update(comments)
      .set({ isDeleted: true })
      .where(eq(comments.id, id))
      .returning();
    return !!comment;
  }

  async getLikesByPost(postId: string): Promise<Like[]> {
    return await db
      .select()
      .from(likes)
      .where(eq(likes.postId, postId));
  }

  async getLike(postId: string, userId: string): Promise<Like | undefined> {
    const [like] = await db
      .select()
      .from(likes)
      .where(and(eq(likes.postId, postId), eq(likes.userId, userId)));
    return like || undefined;
  }

  async createLike(insertLike: InsertLike, userId: string): Promise<Like> {
    // Check if like already exists
    const existing = await this.getLike(insertLike.postId, userId);
    if (existing) {
      return existing;
    }

    const [like] = await db
      .insert(likes)
      .values({ ...insertLike, userId })
      .returning();
    return like;
  }

  async deleteLike(postId: string, userId: string): Promise<boolean> {
    const result = await db
      .delete(likes)
      .where(and(eq(likes.postId, postId), eq(likes.userId, userId)))
      .returning();
    return result.length > 0;
  }

  async getFollowers(userId: string): Promise<Follow[]> {
    return await db
      .select()
      .from(follows)
      .where(eq(follows.followingId, userId));
  }

  async getFollowing(userId: string): Promise<Follow[]> {
    return await db
      .select()
      .from(follows)
      .where(eq(follows.followerId, userId));
  }

  async getFollow(followerId: string, followingId: string): Promise<Follow | undefined> {
    const [follow] = await db
      .select()
      .from(follows)
      .where(and(eq(follows.followerId, followerId), eq(follows.followingId, followingId)));
    return follow || undefined;
  }

  async createFollow(insertFollow: InsertFollow, followerId: string): Promise<Follow> {
    // Check if follow already exists
    const existing = await this.getFollow(followerId, insertFollow.followingId);
    if (existing) {
      return existing;
    }

    const [follow] = await db
      .insert(follows)
      .values({ ...insertFollow, followerId })
      .returning();
    return follow;
  }

  async deleteFollow(followerId: string, followingId: string): Promise<boolean> {
    const result = await db
      .delete(follows)
      .where(and(eq(follows.followerId, followerId), eq(follows.followingId, followingId)))
      .returning();
    return result.length > 0;
  }

  async getPostStats(postId: string): Promise<{ likesCount: number; commentsCount: number }> {
    const postLikes = await this.getLikesByPost(postId);
    const postComments = await this.getCommentsByPost(postId);
    return {
      likesCount: postLikes.length,
      commentsCount: postComments.length,
    };
  }

  async getUserStats(userId: string): Promise<{ followersCount: number; followingCount: number; postsCount: number }> {
    const userFollowers = await this.getFollowers(userId);
    const userFollowing = await this.getFollowing(userId);
    const userPosts = await this.getPosts(userId);
    return {
      followersCount: userFollowers.length,
      followingCount: userFollowing.length,
      postsCount: userPosts.length,
    };
  }
}

export const storage = new DatabaseStorage();
