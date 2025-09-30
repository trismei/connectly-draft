import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

const suggestedUsers = [
  {
    id: "user-2",
    firstName: "Lisa",
    lastName: "Wang",
    title: "Product Manager",
    company: "TechCorp",
    profileImage: "https://images.unsplash.com/photo-1494790108755-2616b612b47c?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&h=150",
  },
  {
    id: "user-3",
    firstName: "James",
    lastName: "Miller",
    title: "Data Scientist",
    company: "DataFlow Inc",
    profileImage: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&h=150",
  },
  {
    id: "user-4",
    firstName: "Rachel",
    lastName: "Green",
    title: "UI Designer",
    company: "Creative Studio",
    profileImage: "https://images.unsplash.com/photo-1559548331-f9cb98001426?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&h=150",
  },
];

export default function SuggestedConnections() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const followMutation = useMutation({
    mutationFn: (userId: string) => api.follows.followUser(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      toast({
        description: "Connection request sent",
      });
    },
    onError: () => {
      toast({
        description: "Failed to send connection request",
        variant: "destructive",
      });
    },
  });

  const handleConnect = (userId: string) => {
    followMutation.mutate(userId);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">People You May Know</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {suggestedUsers.map((user) => (
          <div key={user.id} className="flex items-center space-x-3">
            <Avatar className="w-12 h-12">
              <AvatarImage 
                src={user.profileImage} 
                alt={`${user.firstName} ${user.lastName}`}
              />
              <AvatarFallback>
                {user.firstName[0]}{user.lastName[0]}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h4 className="text-sm font-medium">
                {user.firstName} {user.lastName}
              </h4>
              <p className="text-xs text-muted-foreground">{user.title}</p>
              <Button
                size="sm"
                onClick={() => handleConnect(user.id)}
                disabled={followMutation.isPending}
                className="mt-1 h-6 px-3 text-xs bg-primary text-primary-foreground hover:bg-primary/90"
                data-testid={`connect-user-${user.id}`}
              >
                Connect
              </Button>
            </div>
          </div>
        ))}
        <Button 
          variant="ghost" 
          className="w-full text-sm text-primary hover:text-primary/80"
          data-testid="see-all-suggestions"
        >
          See all suggestions
        </Button>
      </CardContent>
    </Card>
  );
}
