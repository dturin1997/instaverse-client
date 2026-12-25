import type { StoryData, Session } from "../types";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Alert, Button, Spin, Empty } from "antd";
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
    <div className="workspace">
      <aside id="composer" className="panel">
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
            <h2>Share a moment</h2>
            <p>Join Instaverse to post photos and like stories.</p>
            <Link className="sign-in" to="/authform">
              Log in or register
            </Link>
          </>
        )}
      </aside>
      <section aria-label="Feed">
        <h1>Latest stories</h1>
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
          !stories.length && <Empty description="No stories yet" />
        )}
      </section>
    </div>
  );
}
