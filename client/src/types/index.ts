export interface PostWithAuthor {
  id: string;
  content: string;
  privacy: string;
  imageUrl?: string;
  videoUrl?: string;
  createdAt: Date;
  updatedAt: Date;
  author: {
    id: string;
    username: string;
    firstName?: string;
    lastName?: string;
    title?: string;
    company?: string;
    profileImage?: string;
  };
  likesCount: number;
  commentsCount: number;
}

export interface CommentWithAuthor {
  id: string;
  content: string;
  createdAt: Date;
  author: {
    id: string;
    username: string;
    firstName?: string;
    lastName?: string;
    profileImage?: string;
  };
}

export interface UserStats {
  followersCount: number;
  followingCount: number;
  postsCount: number;
}

export interface User {
  id: string;
  username: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  title?: string;
  company?: string;
  bio?: string;
  profileImage?: string;
  role?: string;
}
