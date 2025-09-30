import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import PostComposer from "./post-composer";
import PostCard from "./post-card";
import PostCompositionModal from "@/components/modals/post-composition-modal";
import { Loader2 } from "lucide-react";
import type { PostWithAuthor } from "@/types";

export default function MainFeed() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: posts = [], isLoading } = useQuery<PostWithAuthor[]>({
    queryKey: ["/api/posts"],
    queryFn: () => api.posts.getPosts(),
  });

  return (
    <main className="lg:col-span-6">
      <PostComposer onOpenModal={() => setIsModalOpen(true)} />
      
      {isLoading ? (
        <div className="text-center py-8">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-muted-foreground" />
          <p className="mt-2 text-muted-foreground">Loading posts...</p>
        </div>
      ) : (
        <div className="space-y-6">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
          
          {posts.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No posts to show. Start following people or create your first post!</p>
            </div>
          )}
        </div>
      )}

      <PostCompositionModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </main>
  );
}
