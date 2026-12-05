import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import StoryViewer from "@/components/stories/StoryViewer";
import { getStoryFeed, type StoryFeedGroup } from "@/api/stories";
import type { StoryGroup } from "@/types/storyViewer";

const persianNumberFormat = new Intl.NumberFormat("fa-IR");

function getAssetUrl(path: string | null) {
  if (!path) return "";
  return path.startsWith("/") ? path : `/${path}`;
}

function getAgeLabel(timestamp: number) {
  const elapsedMinutes = Math.floor(
    Math.max(0, Date.now() - timestamp) / 60_000,
  );

  if (elapsedMinutes < 1) return "همین حالا";
  if (elapsedMinutes < 60) {
    return `${persianNumberFormat.format(elapsedMinutes)} دقیقه`;
  }

  const elapsedHours = Math.floor(elapsedMinutes / 60);
  if (elapsedHours < 24) {
    return `${persianNumberFormat.format(elapsedHours)} ساعت`;
  }

  return `${persianNumberFormat.format(Math.floor(elapsedHours / 24))} روز`;
}

function mapFeedGroup(group: StoryFeedGroup): StoryGroup | null {
  const imageStories = group.stories.filter(
    (story) => story.type === "IMAGE" && story.mediaUrl,
  );
  if (imageStories.length === 0) return null;

  const authorName = group.author.display_name || group.author.user_name;
  const latestCreatedAt = Math.max(
    ...imageStories.map((story) => Date.parse(story.createdAt)),
  );
  const validLatestCreatedAt = Number.isFinite(latestCreatedAt)
    ? latestCreatedAt
    : Date.now();

  return {
    id: String(group.author.id),
    authorId: String(group.author.id),
    authorName,
    avatarUrl:
      getAssetUrl(group.author.profile_pic) || "/images/unKnownFace.jpg",
    ageLabel: getAgeLabel(validLatestCreatedAt),
    isOwnStory: group.isOwnStory,
    createdAt: validLatestCreatedAt,
    slides: imageStories.map((story) => ({
      id: String(story.id),
      imageUrl: getAssetUrl(story.mediaUrl),
      alt: `استوری ${authorName}`,
      caption: story.text ?? undefined,
      isCloseFriends: story.isCloseFriends,
      viewersCount: story.viewersCount,
      publishedAt: Date.parse(story.createdAt),
      likeCount: story.likeCount,
      isLiked: story.isLiked,
    })),
  };
}

function StoryViewerPreview() {
  const navigate = useNavigate();
  const [stories, setStories] = useState<StoryGroup[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isCurrent = true;

    getStoryFeed()
      .then((feed) => {
        if (!isCurrent) return;
        setStories(
          feed
            .map(mapFeedGroup)
            .filter((group): group is StoryGroup => group !== null),
        );
      })
      .catch((loadError: unknown) => {
        if (!isCurrent) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : "دریافت استوری‌ها با خطا مواجه شد.",
        );
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  if (isLoading || error) {
    return (
      <main
        className="flex min-h-dvh w-full items-center justify-center bg-[#0B0B0D] p-4 text-center text-white"
        dir="rtl"
        role={error ? "alert" : "status"}
      >
        {error || "در حال دریافت استوری‌ها..."}
      </main>
    );
  }

  return (
    <StoryViewer
      stories={stories}
      onClose={() => navigate("/signup", { replace: true })}
    />
  );
}

export default StoryViewerPreview;
