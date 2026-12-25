export interface Profile {
  result: { _id: string; email: string; username: string };
  token: string;
}
export interface Credentials {
  email: string;
  password: string;
  username?: string;
  confirmPassword?: string;
}
export interface Session {
  id: string;
  username: string;
  expires: number;
  token: string;
}
export interface Draft {
  caption: string;
  tags?: string;
  image?: string;
}
export interface StoryData extends Draft {
  _id: string;
  userId: string;
  username: string;
  image: string;
  likes: string[];
  postDate: string;
}
export interface Page {
  items: StoryData[];
  nextCursor: string | null;
}
export interface StoryActions {
  user: Session | null;
  edit: (story: StoryData) => void;
  remove: (id: string) => void;
  replace: (story: StoryData) => void;
}
