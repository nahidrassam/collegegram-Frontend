import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";
import type { StoryGroup } from "@/types/storyViewer";

const STORY_LIFETIME_MS = 24 * 60 * 60 * 1000;

interface StoryFeedContextValue {
  publishedStories: StoryGroup[];
  publishStory: (story: StoryGroup) => void;
}

const StoryFeedContext = createContext<StoryFeedContextValue | null>(null);

function keepActiveSlides(story: StoryGroup, now: number) {
  const slides = story.slides.filter(
    (slide) =>
      slide.publishedAt === undefined ||
      now - slide.publishedAt < STORY_LIFETIME_MS,
  );

  return slides.length > 0 ? { ...story, slides } : null;
}

function belongsToSameAuthor(first: StoryGroup, second: StoryGroup) {
  if (first.authorId && second.authorId) {
    return first.authorId === second.authorId;
  }

  return (
    first.authorName === second.authorName &&
    first.avatarUrl === second.avatarUrl
  );
}

export function StoryFeedProvider({ children }: { children: ReactNode }) {
  const [publishedStories, setPublishedStories] = useState<StoryGroup[]>([]);

  function publishStory(story: StoryGroup) {
    const now = Date.now();
    const newSlides = story.slides.map((slide) => ({
      ...slide,
      caption: slide.caption ?? story.caption,
      isCloseFriends: slide.isCloseFriends ?? story.isCloseFriends,
      ageLabel: slide.ageLabel ?? story.ageLabel,
      viewersCount: slide.viewersCount ?? 0,
      publishedAt: slide.publishedAt ?? now,
    }));

    setPublishedStories((currentStories) => {
      const activeStories = currentStories
        .map((currentStory) => keepActiveSlides(currentStory, now))
        .filter((currentStory): currentStory is StoryGroup =>
          Boolean(currentStory),
        );

      const authorStoryIndex = activeStories.findIndex(
        (currentStory) =>
          currentStory.isOwnStory &&
          belongsToSameAuthor(currentStory, story),
      );

      if (authorStoryIndex === -1) {
        return [
          {
            ...story,
            slides: newSlides,
            createdAt: story.createdAt ?? now,
            updatedAt: now,
          },
          ...activeStories,
        ];
      }

      const existingStory = activeStories[authorStoryIndex];
      const updatedStory: StoryGroup = {
        ...existingStory,
        slides: [...existingStory.slides, ...newSlides],
        updatedAt: now,
      };

      return [
        updatedStory,
        ...activeStories.filter((_, index) => index !== authorStoryIndex),
      ];
    });
  }

  return (
    <StoryFeedContext.Provider value={{ publishedStories, publishStory }}>
      {children}
    </StoryFeedContext.Provider>
  );
}

export function useStoryFeed() {
  const context = useContext(StoryFeedContext);

  if (!context) {
    throw new Error("useStoryFeed must be used inside StoryFeedProvider");
  }

  return context;
}


