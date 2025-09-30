import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Image, Video, Link, Hash, Globe, Users, Lock } from "lucide-react";

interface PostCompositionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PostCompositionModal({ isOpen, onClose }: PostCompositionModalProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [content, setContent] = useState("");
  const [privacy, setPrivacy] = useState("public");

  const createPostMutation = useMutation({
    mutationFn: (data: { content: string; privacy: string }) => api.posts.createPost(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      setContent("");
      setPrivacy("public");
      onClose();
      toast({
        description: "Post created successfully",
      });
    },
    onError: () => {
      toast({
        description: "Failed to create post",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = () => {
    if (!content.trim()) return;
    createPostMutation.mutate({ content, privacy });
  };

  const privacyOptions = [
    { value: "public", label: "🌍 Public - Anyone can see this post", icon: Globe },
    { value: "followers", label: "👥 Followers - Only people who follow you", icon: Users },
    { value: "private", label: "🔒 Private - Only you can see this post", icon: Lock },
  ];

  const characterCount = content.length;
  const maxCharacters = 2000;
  const isOverLimit = characterCount > maxCharacters;

  if (!user) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Create a post</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          <div className="flex space-x-4">
            <Avatar className="w-12 h-12">
              <AvatarImage 
                src={user.profileImage} 
                alt={`${user.firstName} ${user.lastName}`}
              />
              <AvatarFallback>
                {user.firstName?.[0]}{user.lastName?.[0]}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h3 className="font-medium">
                {user.firstName} {user.lastName}
              </h3>
              <Select value={privacy} onValueChange={setPrivacy}>
                <SelectTrigger className="mt-1 w-auto h-8 bg-muted border-0 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {privacyOptions.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div>
            <Textarea
              placeholder="What do you want to talk about?"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-[200px] text-lg resize-none border-0 bg-transparent focus:ring-0 focus:ring-offset-0 placeholder-muted-foreground"
              data-testid="post-content-textarea"
            />
            <div className="flex justify-between items-center mt-2">
              <div className="flex space-x-4">
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex items-center space-x-2 text-muted-foreground hover:text-primary"
                  data-testid="add-photo-modal"
                >
                  <Image className="w-4 h-4" />
                  <span className="text-sm">Add photo</span>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex items-center space-x-2 text-muted-foreground hover:text-primary"
                  data-testid="add-video-modal"
                >
                  <Video className="w-4 h-4" />
                  <span className="text-sm">Add video</span>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex items-center space-x-2 text-muted-foreground hover:text-primary"
                  data-testid="add-link-modal"
                >
                  <Link className="w-4 h-4" />
                  <span className="text-sm">Add link</span>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex items-center space-x-2 text-muted-foreground hover:text-primary"
                  data-testid="add-hashtag-modal"
                >
                  <Hash className="w-4 h-4" />
                  <span className="text-sm">Add hashtag</span>
                </Button>
              </div>
              <span className={`text-sm ${isOverLimit ? "text-destructive" : "text-muted-foreground"}`}>
                {characterCount}/{maxCharacters}
              </span>
            </div>
          </div>
          
          <div className="flex justify-end space-x-3">
            <Button
              variant="outline"
              onClick={onClose}
              data-testid="cancel-post"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!content.trim() || isOverLimit || createPostMutation.isPending}
              data-testid="submit-post"
            >
              {createPostMutation.isPending ? "Posting..." : "Post"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
