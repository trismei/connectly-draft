import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Users, UserPlus, UserCheck } from "lucide-react";

interface NetworkUser {
  id: string;
  firstName: string | null;
  lastName: string | null;
  title: string | null;
  company: string | null;
  profileImage: string | null;
  isConnected: boolean;
}

export default function Network() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  const { data: users = [], isLoading } = useQuery<NetworkUser[]>({
    queryKey: ["/api/users", searchTerm],
    queryFn: () => api.users.getUsers(searchTerm || undefined),
    enabled: !!user,
  });

  const filteredConnections = users.filter((connection) => {
    if (!connection.id || connection.id === user?.id) return false;
    
    const matchesTab = activeTab === "all" || 
      (activeTab === "connections" && connection.isConnected) ||
      (activeTab === "suggestions" && !connection.isConnected);

    return matchesTab;
  });

  if (!user) {
    return (
      <div className="pt-16 min-h-screen bg-muted/30 flex items-center justify-center">
        <p className="text-muted-foreground">Please log in to view your network.</p>
      </div>
    );
  }

  return (
    <div className="pt-16 min-h-screen bg-muted/30">
      <div className="max-w-4xl mx-auto px-4 py-6">
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-6 h-6" />
              My Network
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative mb-6">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search people..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="input-search"
              />
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="all" data-testid="tab-all">All</TabsTrigger>
                <TabsTrigger value="connections" data-testid="tab-connections">Connections</TabsTrigger>
                <TabsTrigger value="suggestions" data-testid="tab-suggestions">Suggestions</TabsTrigger>
              </TabsList>

              <TabsContent value="all" className="mt-6">
                {isLoading ? <LoadingSkeleton /> : <ConnectionsList connections={filteredConnections} />}
              </TabsContent>

              <TabsContent value="connections" className="mt-6">
                {isLoading ? <LoadingSkeleton /> : <ConnectionsList connections={filteredConnections} />}
              </TabsContent>

              <TabsContent value="suggestions" className="mt-6">
                {isLoading ? <LoadingSkeleton /> : <ConnectionsList connections={filteredConnections} />}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {[1, 2, 3, 4].map((i) => (
        <Card key={i}>
          <CardContent className="p-4">
            <div className="flex items-start space-x-4">
              <Skeleton className="w-16 h-16 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-28" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

interface ConnectionsListProps {
  connections: NetworkUser[];
}

function ConnectionsList({ connections }: ConnectionsListProps) {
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
    onError: (error: any) => {
      toast({
        description: error?.message || "Failed to send connection request",
        variant: "destructive",
      });
    },
  });

  const unfollowMutation = useMutation({
    mutationFn: (userId: string) => api.follows.unfollowUser(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      toast({
        description: "Connection removed",
      });
    },
    onError: (error: any) => {
      toast({
        description: error?.message || "Failed to remove connection",
        variant: "destructive",
      });
    },
  });

  const handleConnect = (userId: string) => {
    followMutation.mutate(userId);
  };

  const handleDisconnect = (userId: string) => {
    unfollowMutation.mutate(userId);
  };

  if (connections.length === 0) {
    return (
      <div className="text-center py-12">
        <Users className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
        <p className="text-muted-foreground">No connections found matching your search.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {connections.map((connection) => (
        <Card key={connection.id} className="hover:shadow-md transition-shadow" data-testid={`card-user-${connection.id}`}>
          <CardContent className="p-4">
            <div className="flex items-start space-x-4">
              <Avatar className="w-16 h-16">
                <AvatarImage 
                  src={connection.profileImage || undefined} 
                  alt={`${connection.firstName} ${connection.lastName}`}
                />
                <AvatarFallback>
                  {connection.firstName?.[0] || ''}{connection.lastName?.[0] || ''}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-lg" data-testid={`text-name-${connection.id}`}>
                  {connection.firstName} {connection.lastName}
                </h3>
                <p className="text-muted-foreground text-sm" data-testid={`text-title-${connection.id}`}>{connection.title}</p>
                <p className="text-muted-foreground text-xs" data-testid={`text-company-${connection.id}`}>{connection.company}</p>
                
                <div className="mt-3 flex items-center justify-between">
                  <Badge variant={connection.isConnected ? "default" : "secondary"} data-testid={`badge-status-${connection.id}`}>
                    {connection.isConnected ? "Connected" : "Suggested"}
                  </Badge>
                  
                  {connection.isConnected ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDisconnect(connection.id)}
                      disabled={unfollowMutation.isPending}
                      className="flex items-center gap-1"
                      data-testid={`button-disconnect-${connection.id}`}
                    >
                      <UserCheck className="w-3 h-3" />
                      {unfollowMutation.isPending ? "Removing..." : "Connected"}
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      onClick={() => handleConnect(connection.id)}
                      disabled={followMutation.isPending}
                      className="flex items-center gap-1"
                      data-testid={`button-connect-${connection.id}`}
                    >
                      <UserPlus className="w-3 h-3" />
                      {followMutation.isPending ? "Connecting..." : "Connect"}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
