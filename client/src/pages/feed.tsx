import Sidebar from "@/components/navigation/sidebar";
import MainFeed from "@/components/feed/main-feed";
import TrendingTopics from "@/components/sidebar/trending-topics";
import SuggestedConnections from "@/components/sidebar/suggested-connections";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useState } from "react";
import PostCompositionModal from "@/components/modals/post-composition-modal";

export default function Feed() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="pt-16 min-h-screen bg-muted/30">
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Sidebar />
          <MainFeed />
          
          <aside className="lg:col-span-3">
            <div className="space-y-6">
              <TrendingTopics />
              <SuggestedConnections />
              
              {/* Recent Activity Card */}
              <div className="bg-card rounded-xl border border-border p-6">
                <h3 className="font-semibold mb-4">Recent Activity</h3>
                <div className="space-y-3">
                  <div className="text-sm">
                    <span className="font-medium">3 new connection requests</span>
                    <p className="text-muted-foreground">2 hours ago</p>
                  </div>
                  <div className="text-sm">
                    <span className="font-medium">Your post reached 500+ views</span>
                    <p className="text-muted-foreground">4 hours ago</p>
                  </div>
                  <div className="text-sm">
                    <span className="font-medium">Sarah Johnson mentioned you</span>
                    <p className="text-muted-foreground">6 hours ago</p>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Floating Action Button for Mobile */}
      <Button
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full shadow-lg lg:hidden hover:scale-110 transition-transform"
        onClick={() => setIsModalOpen(true)}
        data-testid="mobile-compose-button"
      >
        <Plus className="w-6 h-6" />
      </Button>

      <PostCompositionModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </div>
  );
}
