import { readSession } from "./session";

afterEach(() => localStorage.removeItem("profile"));
test("a damaged profile does not block the public feed", () => {
  localStorage.setItem("profile", "bad json");
  expect(readSession()).toBeNull();
});
test("an expired profile no longer authorizes UI actions", () => {
  const token =
    "a." + btoa(JSON.stringify({ exp: 1, id: "u", username: "Sam" })) + ".b";
  localStorage.setItem(
    "profile",
    JSON.stringify({ token, result: { _id: "u" } }),
  );
  expect(readSession()).toBeNull();
});
