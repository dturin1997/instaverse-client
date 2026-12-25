import type { StoryData, StoryActions } from "../types";
import { useState } from "react";
import { Button, Image, Popconfirm, message, Typography } from "antd";
import { HeartOutlined, HeartFilled } from "@ant-design/icons";
import { relativeTime } from "../relativeTime";
import { deleteStory, likeStory } from "../api";

export default function Story({
  story,
  user,
  edit,
  remove,
  replace,
}: StoryActions & { story: StoryData }) {
  const {
    _id,
    username,
    caption,
    image,
    tags,
    likes = [],
    postDate,
    userId,
  } = story;
  const [busy, setBusy] = useState(false);
  const liked = !!user && likes.includes(user.id);
  async function mutate(deleting: boolean) {
    setBusy(true);
    try {
      if (deleting) {
        await deleteStory(_id);
        remove(_id);
      } else replace(await likeStory(_id));
    } catch (err) {
      message.error(err instanceof Error ? err.message : "Please try again");
    } finally {
      setBusy(false);
    }
  }
  return (
    <article>
      <div className="byline">
        <strong>{username}</strong>
        <time dateTime={postDate}>{relativeTime(postDate)}</time>
      </div>
      <Image width="100%" src={image} alt={caption} />
      <div className="details">
        <Typography.Paragraph
          ellipsis={{ rows: 3, expandable: true, symbol: "more" }}
        >
          {caption}
        </Typography.Paragraph>
        {tags && (
          <p className="tags">
            {tags
              .split(/\s+/)
              .filter(Boolean)
              .map((tag) => "#" + tag.replace(/^#/, ""))
              .join(" ")}
          </p>
        )}
        <div className="actions">
          <Button
            type="text"
            disabled={!user || busy}
            aria-label={liked ? "Unlike" : "Like"}
            aria-pressed={liked}
            icon={liked ? <HeartFilled /> : <HeartOutlined />}
            onClick={() => mutate(false)}
          >
            {likes.length}
          </Button>
          {user && user.id === userId && (
            <>
              <Button type="text" disabled={busy} onClick={() => edit(story)}>
                Edit
              </Button>
              <Popconfirm
                title="Delete this story?"
                okText="Delete"
                onConfirm={() => mutate(true)}
              >
                <Button danger type="text" disabled={busy}>
                  Delete
                </Button>
              </Popconfirm>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
