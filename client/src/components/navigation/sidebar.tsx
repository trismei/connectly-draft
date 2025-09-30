import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { User, Newspaper, Users, Bookmark, Settings } from "lucide-react";

export default function Sidebar() {
  const [location] = useLocation();
  const { user } = useAuth();

  const { data: userStats } = useQuery({
    queryKey: ["/api/users", user?.id, "stats"],
    queryFn: () => user ? api.users.getStats(user.id) : null,
    enabled: !!user,
  });

  const sidebarItems = [
    { href: "/profile", label: "My Profile", icon: User },
    { href: "/", label: "Feed", icon: Newspaper, active: location === "/" },
    { href: "/network", label: "My Network", icon: Users },
    { href: "/saved", label: "Saved Posts", icon: Bookmark },
    { href: "/settings", label: "Settings", icon: Settings },
  ];

  if (!user) return null;

  return (
    <aside className="lg:col-span-3">
      <Card className="sticky top-24">
        <CardContent className="p-6">
          <div className="text-center mb-6">
            <Avatar className="w-20 h-20 mx-auto mb-3">
              <AvatarImage 
                src={user.profileImage} 
                alt={`${user.firstName} ${user.lastName}`}
              />
              <AvatarFallback className="text-lg">
                {user.firstName?.[0]}{user.lastName?.[0]}
              </AvatarFallback>
            </Avatar>
            <h3 className="font-semibold text-lg">
              {user.firstName} {user.lastName}
            </h3>
            <p className="text-sm text-muted-foreground">{user.title}</p>
            <p className="text-xs text-muted-foreground mt-1">{user.company}</p>
          </div>
          
          {userStats && (
            <div className="space-y-2 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Profile views</span>
                <span className="font-medium text-primary">247</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Connections</span>
                <span className="font-medium text-primary">{userStats.followersCount}</span>
              </div>
            </div>
          )}
          
          <div className="space-y-1">
            {sidebarItems.map(({ href, label, icon: Icon, active }) => (
              <Link
                key={href}
                href={href}
                className={`sidebar-link flex items-center space-x-3 p-3 rounded-lg text-sm ${
                  active || location === href 
                    ? "active bg-primary text-primary-foreground" 
                    : "text-foreground hover:bg-muted"
                }`}
                data-testid={`sidebar-${label.toLowerCase().replace(/\s+/g, "-")}`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>
    </aside>
  );
}
