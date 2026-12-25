import type { StoryData, Session } from "../types";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Alert, Button, Spin } from "antd";
import { ArrowRightOutlined, HeartFilled } from "@ant-design/icons";
import camera from "../images/camera.svg";
import { fetchStories } from "../api";
import StoryForm from "./StoryForm";
import StoryList from "./StoryList";

export default function Home({ user }: { user: Session | null }) {
  const [stories, setStories] = useState<StoryData[]>([]);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [editing, setEditing] = useState<StoryData | null>(null);
  const [cursor, setCursor] = useState<string>();
  const [next, setNext] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setLoading(true);
    setError("");
    const controller = new AbortController();
    fetchStories(controller.signal, cursor)
      .then(({ items, nextCursor }) => {
        if (controller.signal.aborted) return;
        if (!Array.isArray(items)) throw new Error("Invalid feed response");
        setStories((current) => (cursor ? [...current, ...items] : items));
        setNext(nextCursor);
      })
      .catch((err) => {
        if (!controller.signal.aborted)
          setError(err instanceof Error ? err.message : "Please try again");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [attempt, cursor]);
  function replace(story: StoryData) {
    setStories((items) =>
      items.map((item) => (item._id === story._id ? story : item)),
    );
  }
  function save(story: StoryData) {
    if (editing) replace(story);
    else setStories((items) => [story, ...items]);
    setEditing(null);
  }
  function remove(id: string) {
    setStories((items) => items.filter((item) => item._id !== id));
    if (editing?._id === id) setEditing(null);
  }
  function edit(story: StoryData) {
    setEditing(story);
    document.getElementById("composer")?.scrollIntoView({ block: "start" });
  }
  return (
    <div className={user ? "workspace" : "guest"}>
      <aside id="composer" className={user ? "panel" : "welcome"}>
        {user ? (
          <StoryForm
            key={editing?._id || "new"}
            story={editing}
            save={save}
            cancel={() => setEditing(null)}
            disabled={!cursor && (loading || !!error)}
          />
        ) : (
          <>
            <h1>
              Little moments,
              <br />
              <em>big smiles.</em>
            </h1>
            <p>
              Share a photo from your day and discover the little things that
              made someone else smile.
            </p>
            <Link className="sign-in" to="/authform?mode=join">
              Join Instaverse <ArrowRightOutlined />
            </Link>
          </>
        )}
      </aside>
      <section aria-label="Feed">
        <div className="feed-title">
          <h2>Latest stories</h2>
        </div>
        {stories.length > 0 && (
          <StoryList
            stories={stories}
            user={user}
            edit={edit}
            remove={remove}
            replace={replace}
          />
        )}
        {error ? (
          <Alert
            type="error"
            message={error}
            action={
              <Button
                onClick={() => {
                  setError("");
                  setAttempt((n) => n + 1);
                }}
              >
                Retry
              </Button>
            }
          />
        ) : loading ? (
          <Spin tip="Loading stories…" />
        ) : next ? (
          <Button block onClick={() => setCursor(next)}>
            Load more stories
          </Button>
        ) : (
          !stories.length && (
            <div className="empty">
              <div className="print">
                <img src={camera} alt="" />
                <HeartFilled />
              </div>
              <h3>No stories yet</h3>
              <p>
                {user
                  ? "What made you smile today? Share the first photo."
                  : "Be the first to share a little joy here."}
              </p>
            </div>
          )
        )}
      </section>
    </div>
  );
}
