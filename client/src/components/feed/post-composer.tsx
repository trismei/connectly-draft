import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Image, Video, Link, Globe, Users, Lock } from "lucide-react";

interface PostComposerProps {
  onOpenModal: () => void;
}

export default function PostComposer({ onOpenModal }: PostComposerProps) {
  const { user } = useAuth();
  const [privacy, setPrivacy] = useState("public");

  const privacyOptions = [
    { value: "public", label: "Public", icon: Globe },
    { value: "followers", label: "Followers only", icon: Users },
    { value: "private", label: "Private", icon: Lock },
  ];

  const currentPrivacy = privacyOptions.find(option => option.value === privacy);

  if (!user) return null;

  return (
    <Card className="mb-6">
      <CardContent className="p-6">
        <div className="flex space-x-4">
          <Avatar className="w-12 h-12 flex-shrink-0">
            <AvatarImage 
              src={user.profileImage} 
              alt={`${user.firstName} ${user.lastName}`}
            />
            <AvatarFallback>
              {user.firstName?.[0]}{user.lastName?.[0]}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <Button
              variant="outline"
              className="w-full justify-start bg-muted border-0 rounded-full text-muted-foreground hover:bg-muted/80 h-12"
              onClick={onOpenModal}
              data-testid="open-post-composer"
            >
              Start a post...
            </Button>
            <div className="flex items-center justify-between mt-4">
              <div className="flex space-x-4">
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex items-center space-x-2 text-muted-foreground hover:text-primary"
                  data-testid="add-photo-button"
                >
                  <Image className="w-4 h-4" />
                  <span className="text-sm">Photo</span>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex items-center space-x-2 text-muted-foreground hover:text-primary"
                  data-testid="add-video-button"
                >
                  <Video className="w-4 h-4" />
                  <span className="text-sm">Video</span>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex items-center space-x-2 text-muted-foreground hover:text-primary"
                  data-testid="add-link-button"
                >
                  <Link className="w-4 h-4" />
                  <span className="text-sm">Link</span>
                </Button>
              </div>
              <Select value={privacy} onValueChange={setPrivacy}>
                <SelectTrigger className="w-32 h-8 border-0 bg-transparent text-muted-foreground">
                  <SelectValue>
                    <div className="flex items-center space-x-1">
                      {currentPrivacy && <currentPrivacy.icon className="w-3 h-3" />}
                      <span className="text-xs">{currentPrivacy?.label}</span>
                    </div>
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {privacyOptions.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      <div className="flex items-center space-x-2">
                        <option.icon className="w-3 h-3" />
                        <span>{option.label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
