import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const trendingTopics = [
  { hashtag: "#TechInnovation", posts: 2543 },
  { hashtag: "#RemoteWork", posts: 1876 },
  { hashtag: "#DigitalTransformation", posts: 1234 },
  { hashtag: "#StartupLife", posts: 987 },
  { hashtag: "#AIRevolution", posts: 756 },
];

export default function TrendingTopics() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Trending Topics</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {trendingTopics.map((topic) => (
          <Button
            key={topic.hashtag}
            variant="ghost"
            className="w-full justify-start p-2 h-auto hover:bg-muted rounded-lg transition-colors"
            data-testid={`trending-topic-${topic.hashtag.replace("#", "")}`}
          >
            <div className="text-left">
              <h4 className="text-sm font-medium">{topic.hashtag}</h4>
              <p className="text-xs text-muted-foreground">{topic.posts.toLocaleString()} posts</p>
            </div>
          </Button>
        ))}
      </CardContent>
    </Card>
  );
}
