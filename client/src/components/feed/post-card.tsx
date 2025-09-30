import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { api } from "@/lib/api";
import { useAuth } from "@/hooks/use-auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Heart, MessageCircle, Share, Bookmark, MoreHorizontal, Globe, Users, Lock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { PostWithAuthor, CommentWithAuthor } from "@/types";

interface PostCardProps {
  post: PostWithAuthor;
}

export default function PostCard({ post }: PostCardProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [isLiked, setIsLiked] = useState(false);

  const { data: comments } = useQuery<CommentWithAuthor[]>({
    queryKey: ["/api/posts", post.id, "comments"],
    queryFn: () => api.comments.getComments(post.id),
    enabled: showComments,
  });

  const likeMutation = useMutation({
    mutationFn: isLiked ? 
      () => api.likes.unlikePost(post.id) :
      () => api.likes.likePost(post.id),
    onSuccess: () => {
      setIsLiked(!isLiked);
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      toast({
        description: isLiked ? "Post unliked" : "Post liked",
      });
    },
    onError: () => {
      toast({
        description: "Failed to update like",
        variant: "destructive",
      });
    },
  });

  const commentMutation = useMutation({
    mutationFn: (content: string) => api.comments.createComment(post.id, content),
    onSuccess: () => {
      setCommentText("");
      queryClient.invalidateQueries({ queryKey: ["/api/posts", post.id, "comments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      toast({
        description: "Comment added",
      });
    },
    onError: () => {
      toast({
        description: "Failed to add comment",
        variant: "destructive",
      });
    },
  });

  const handleLike = () => {
    if (!user) return;
    likeMutation.mutate();
  };

  const handleComment = () => {
    if (!commentText.trim()) return;
    commentMutation.mutate(commentText);
  };

  const privacyIcons = {
    public: Globe,
    followers: Users,
    private: Lock,
  };

  const PrivacyIcon = privacyIcons[post.privacy as keyof typeof privacyIcons] || Globe;

  return (
    <Card className="post-card mb-6 fade-in">
      <CardContent className="p-6">
        <div className="flex space-x-4">
          <Avatar className="w-12 h-12 flex-shrink-0">
            <AvatarImage 
              src={post.author.profileImage} 
              alt={`${post.author.firstName} ${post.author.lastName}`}
            />
            <AvatarFallback>
              {post.author.firstName?.[0]}{post.author.lastName?.[0]}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="flex items-start justify-between">
              <div>
                <h4 className="font-semibold">
                  {post.author.firstName} {post.author.lastName}
                </h4>
                <p className="text-sm text-muted-foreground">{post.author.title}</p>
                <p className="text-xs text-muted-foreground">
                  {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <Badge variant="outline" className="text-xs">
                  <PrivacyIcon className="w-3 h-3 mr-1" />
                  {post.privacy.charAt(0).toUpperCase() + post.privacy.slice(1)}
                </Badge>
                <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </div>
            </div>
            
            <div className="mt-4">
              <p className="text-foreground leading-relaxed whitespace-pre-wrap">
                {post.content}
              </p>
              
              {post.imageUrl && (
                <img 
                  src={post.imageUrl} 
                  alt="Post image" 
                  className="mt-4 rounded-lg w-full h-64 object-cover"
                />
              )}

              {post.videoUrl && (
                <div className="mt-4 relative">
                  <video 
                    src={post.videoUrl}
                    className="rounded-lg w-full h-64 object-cover"
                    controls
                  />
                </div>
              )}
            </div>
            
            <div className="flex items-center justify-between mt-6 pt-4 border-t border-border">
              <div className="flex items-center space-x-6">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLike}
                  disabled={likeMutation.isPending}
                  className={`like-btn flex items-center space-x-2 transition-colors ${
                    isLiked 
                      ? "text-destructive hover:text-destructive/80" 
                      : "text-muted-foreground hover:text-accent"
                  }`}
                  data-testid={`like-post-${post.id}`}
                >
                  <Heart className={`w-4 h-4 ${isLiked ? "fill-current" : ""}`} />
                  <span className="text-sm">{post.likesCount}</span>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowComments(!showComments)}
                  className="flex items-center space-x-2 text-muted-foreground hover:text-primary transition-colors"
                  data-testid={`comment-post-${post.id}`}
                >
                  <MessageCircle className="w-4 h-4" />
                  <span className="text-sm">{post.commentsCount}</span>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex items-center space-x-2 text-muted-foreground hover:text-primary transition-colors"
                  data-testid={`share-post-${post.id}`}
                >
                  <Share className="w-4 h-4" />
                  <span className="text-sm">Share</span>
                </Button>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="flex items-center space-x-2 text-muted-foreground hover:text-primary transition-colors"
                data-testid={`save-post-${post.id}`}
              >
                <Bookmark className="w-4 h-4" />
                <span className="text-sm">Save</span>
              </Button>
            </div>
            
            {/* Comments Section */}
            {showComments && (
              <div className="mt-4 space-y-4">
                <div className="flex space-x-3">
                  <Avatar className="w-8 h-8">
                    <AvatarImage 
                      src={user?.profileImage} 
                      alt={`${user?.firstName} ${user?.lastName}`}
                    />
                    <AvatarFallback>
                      {user?.firstName?.[0]}{user?.lastName?.[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 flex space-x-2">
                    <Input
                      type="text"
                      placeholder="Write a comment..."
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && handleComment()}
                      className="flex-1 bg-muted border-0 rounded-full text-sm focus:ring-2 focus:ring-primary"
                      data-testid={`comment-input-${post.id}`}
                    />
                    <Button
                      size="sm"
                      onClick={handleComment}
                      disabled={!commentText.trim() || commentMutation.isPending}
                      data-testid={`submit-comment-${post.id}`}
                    >
                      Post
                    </Button>
                  </div>
                </div>
                
                {comments?.map((comment) => (
                  <div key={comment.id} className="flex space-x-3">
                    <Avatar className="w-8 h-8">
                      <AvatarImage 
                        src={comment.author.profileImage} 
                        alt={`${comment.author.firstName} ${comment.author.lastName}`}
                      />
                      <AvatarFallback>
                        {comment.author.firstName?.[0]}{comment.author.lastName?.[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="bg-muted rounded-lg p-3">
                        <h5 className="text-sm font-medium">
                          {comment.author.firstName} {comment.author.lastName}
                        </h5>
                        <p className="text-sm text-muted-foreground mt-1">
                          {comment.content}
                        </p>
                      </div>
                      <div className="flex items-center space-x-4 mt-2 text-xs text-muted-foreground">
                        <span>{formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}</span>
                        <Button variant="ghost" size="sm" className="p-0 h-auto hover:text-foreground">
                          Like
                        </Button>
                        <Button variant="ghost" size="sm" className="p-0 h-auto hover:text-foreground">
                          Reply
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
