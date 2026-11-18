import { useNavigate } from "react-router";
import firstPhoto from "@/assets/posts/post (1).jpg";
import secondPhoto from "@/assets/posts/post (2).jpg";
import thirdPhoto from "@/assets/posts/post (3).jpg";
import StoryViewer from "@/components/stories/StoryViewer";
import { useStoryFeed } from "@/components/stories/StoryFeedContext";
import type { StoryGroup } from "@/types/storyViewer";

const STORY_LIFETIME_MS = 24 * 60 * 60 * 1000;

const sampleSlides = [
  { id: "slide-1", imageUrl: firstPhoto, alt: "تصویر پیش‌فرض اول استوری" },
  { id: "slide-2", imageUrl: secondPhoto, alt: "تصویر پیش‌فرض دوم استوری" },
  { id: "slide-3", imageUrl: thirdPhoto, alt: "تصویر پیش‌فرض سوم استوری" },
];

const sampleCaption =
  "این یک کپشن نمونه برای نمایش در استوری است. متن‌های طولانی تا ۱۰۰ نویسه در پیش‌نمایش دیده می‌شوند و با انتخاب آن‌ها می‌توان ادامه‌ی کپشن را روی تصویر خواند.";

const sampleStories: StoryGroup[] = [
  {
    id: "story-amir",
    authorName: "امیر کریمی",
    avatarUrl: "/images/Profile.jpg",
    ageLabel: "۲ ساعت",
    caption: sampleCaption,
    slides: sampleSlides,
  },
  {
    id: "story-sara",
    authorName: "سارا تهرانی",
    avatarUrl: "/images/unKnownFace.jpg",
    ageLabel: "۲ ساعت",
    caption: sampleCaption,
    isCloseFriends: true,
    slides: sampleSlides.map((slide) => ({
      ...slide,
      id: `close-friends-${slide.id}`,
    })),
  },
  {
    id: "story-maryam",
    authorName: "مریم رضایی",
    avatarUrl: "/images/Avatar.svg",
    ageLabel: "۲ ساعت",
    caption: sampleCaption,
    isOwnStory: true,
    slides: sampleSlides.map((slide, index) => ({
      ...slide,
      id: `own-story-${slide.id}`,
      viewersCount: [24, 18, 12][index],
    })),
  },
];

function StoryViewerPreview() {
  const navigate = useNavigate();
  const { publishedStories } = useStoryFeed();
  const now = Date.now();

  const activePublishedStories = publishedStories
    .map((story) => ({
      ...story,
      slides: story.slides.filter(
        (slide) =>
          slide.publishedAt === undefined ||
          now - slide.publishedAt < STORY_LIFETIME_MS,
      ),
    }))
    .filter((story) => story.slides.length > 0);

  return (
    <StoryViewer
      stories={[...activePublishedStories, ...sampleStories]}
      onClose={() => navigate("/signup", { replace: true })}
    />
  );
}

export default StoryViewerPreview;


