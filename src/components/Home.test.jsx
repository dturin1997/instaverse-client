import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Home from "./Home";
import { fetchStories, saveStory } from "../api";

vi.mock("../api");
beforeAll(() => {
  window.matchMedia = () => ({
    matches: false,
    addListener() {},
    removeListener() {},
  });
});
test("a failed feed can be retried and an empty feed stops loading", async () => {
  fetchStories
    .mockRejectedValueOnce(new Error("Offline"))
    .mockResolvedValueOnce({ items: [], nextCursor: null });
  render(
    <MemoryRouter>
      <Home />
    </MemoryRouter>,
  );
  await screen.findByText("Offline");
  fireEvent.click(screen.getByText("Retry"));
  await screen.findByText("No stories yet");
});
test("a failed edit preserves the draft", async () => {
  fetchStories.mockResolvedValueOnce({
    items: [{ _id: "s", userId: "u", username: "Sam", caption: "Original" }],
    nextCursor: null,
  });
  saveStory.mockRejectedValueOnce(new Error("Save failed"));
  window.HTMLElement.prototype.scrollIntoView = vi.fn();
  render(
    <MemoryRouter>
      <Home user={{ id: "u" }} />
    </MemoryRouter>,
  );
  fireEvent.click(await screen.findByText("Edit"));
  const caption = screen.getByLabelText("Caption");
  fireEvent.change(caption, { target: { value: "Still here" } });
  fireEvent.click(screen.getByText("Save changes"));
  await screen.findByText("Save failed");
  expect(caption.value).toBe("Still here");
  expect(screen.getByText("Original")).toBeTruthy();
});
test("loading more retains the first page and uses the cursor", async () => {
  const first = { _id: "first", username: "Sam", caption: "Newest" };
  fetchStories
    .mockResolvedValueOnce({ items: [first], nextCursor: "first" })
    .mockResolvedValueOnce({
      items: [{ ...first, _id: "second", caption: "Older" }],
      nextCursor: null,
    });
  render(
    <MemoryRouter>
      <Home />
    </MemoryRouter>,
  );
  fireEvent.click(await screen.findByText("Load more stories"));
  await screen.findByText("Older");
  expect(screen.getByText("Newest")).toBeTruthy();
  expect(fetchStories).toHaveBeenLastCalledWith(
    expect.any(AbortSignal),
    "first",
  );
  expect(screen.queryByText("Load more stories")).toBeNull();
});
