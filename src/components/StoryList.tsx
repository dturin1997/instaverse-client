import type { StoryData, StoryActions } from "../types";
import Story from "./Story";

export default function StoryList({
  stories,
  ...actions
}: StoryActions & { stories: StoryData[] }) {
  return (
    <div className="feed">
      {stories.map((story) => (
        <Story key={story._id} story={story} {...actions} />
      ))}
    </div>
  );
}
