import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Calendar, Users, FileText } from "lucide-react";
import type { PostWithAuthor, UserStats } from "@/types";

export default function Profile() {
  const { user } = useAuth();

  const { data: userStats } = useQuery<UserStats>({
    queryKey: ["/api/users", user?.id, "stats"],
    queryFn: () => api.users.getStats(user!.id),
    enabled: !!user,
  });

  const { data: userPosts = [] } = useQuery<PostWithAuthor[]>({
    queryKey: ["/api/posts", "user", user?.id],
    queryFn: () => user ? api.posts.getPosts(user.id) : [],
    enabled: !!user,
  });

  if (!user) {
    return (
      <div className="pt-16 min-h-screen bg-muted/30 flex items-center justify-center">
        <p className="text-muted-foreground">Please log in to view your profile.</p>
      </div>
    );
  }

  return (
    <div className="pt-16 min-h-screen bg-muted/30">
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Profile Header */}
        <Card className="mb-6">
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row items-start gap-6">
              <Avatar className="w-32 h-32">
                <AvatarImage 
                  src={user.profileImage} 
                  alt={`${user.firstName} ${user.lastName}`}
                />
                <AvatarFallback className="text-3xl">
                  {user.firstName?.[0]}{user.lastName?.[0]}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
                  <div>
                    <h1 className="text-3xl font-bold">
                      {user.firstName} {user.lastName}
                    </h1>
                    <p className="text-xl text-muted-foreground">{user.title}</p>
                    {user.company && (
                      <p className="text-muted-foreground flex items-center mt-1">
                        <MapPin className="w-4 h-4 mr-1" />
                        {user.company}
                      </p>
                    )}
                  </div>
                  <Button data-testid="edit-profile">Edit Profile</Button>
                </div>
                
                {user.bio && (
                  <p className="text-foreground mb-4">{user.bio}</p>
                )}
                
                <div className="flex items-center space-x-6 text-sm text-muted-foreground">
                  <div className="flex items-center">
                    <Calendar className="w-4 h-4 mr-1" />
                    <span>Joined September 2023</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        {userStats && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card>
              <CardContent className="p-6 text-center">
                <Users className="w-8 h-8 mx-auto mb-2 text-primary" />
                <div className="text-2xl font-bold">{userStats.followersCount}</div>
                <div className="text-muted-foreground">Followers</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <Users className="w-8 h-8 mx-auto mb-2 text-accent" />
                <div className="text-2xl font-bold">{userStats.followingCount}</div>
                <div className="text-muted-foreground">Following</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <FileText className="w-8 h-8 mx-auto mb-2 text-chart-3" />
                <div className="text-2xl font-bold">{userStats.postsCount}</div>
                <div className="text-muted-foreground">Posts</div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Posts Section */}
        <Card>
          <CardHeader>
            <CardTitle>Posts</CardTitle>
          </CardHeader>
          <CardContent>
            {userPosts.length > 0 ? (
              <div className="space-y-6">
                {userPosts.map((post) => (
                  <div key={post.id} className="border-b border-border pb-6 last:border-b-0 last:pb-0">
                    <div className="flex justify-between items-start mb-3">
                      <div className="text-sm text-muted-foreground">
                        {new Date(post.createdAt).toLocaleDateString()}
                      </div>
                      <Badge variant="outline">
                        {(post.privacy ?? "public").charAt(0).toUpperCase() + (post.privacy ?? "public").slice(1)}
                      </Badge>
                    </div>
                    <p className="text-foreground mb-4 whitespace-pre-wrap">{post.content}</p>
                    {post.imageUrl && (
                      <img 
                        src={post.imageUrl} 
                        alt="Post image" 
                        className="rounded-lg w-full max-w-md h-48 object-cover mb-4"
                      />
                    )}
                    <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                      <span>{post.likesCount} likes</span>
                      <span>{post.commentsCount} comments</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <FileText className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">No posts yet. Share your first post!</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
