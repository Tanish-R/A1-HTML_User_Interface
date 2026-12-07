import axios from "axios";

const http = axios.create({ withCredentials: true });
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const COURSES_API = `${HTTP_SERVER}/api/courses`;
const PAZZA_API = `${HTTP_SERVER}/api/pazza`;

export type Folder = { _id: string; course: string; name: string; order: number };
export type RosterUser = {
  _id: string;
  username: string;
  firstName?: string;
  lastName?: string;
  role: string;
};
export type PostSummary = {
  _id: string;
  course: string;
  type: "question" | "note";
  author: string;
  authorName: string;
  authorRole: "student" | "instructor";
  visibility: "class" | "users";
  visibleTo: string[];
  folders: string[];
  summary: string;
  details: string;
  views: number;
  unread: boolean;
  answerCount: number;
  createdAt: string;
  updatedAt: string;
};
export type PostInput = {
  type: "question" | "note";
  summary: string;
  details: string;
  folders: string[];
  visibility: "class" | "users";
  visibleTo: string[];
};
export type Answer = {
  _id: string;
  post: string;
  author: string;
  authorName: string;
  authorRole: "student" | "instructor";
  content: string;
  createdAt: string;
  updatedAt: string;
};
export type Followup = {
  _id: string;
  post: string;
  parent: string | null;
  author: string;
  authorName: string;
  authorRole: "student" | "instructor";
  text: string;
  resolved: boolean;
  createdAt: string;
  updatedAt: string;
};
export type Stats = {
  unreadPosts: number;
  unansweredQuestions: number;
  totalPosts: number;
  instructorResponses: number;
  studentResponses: number;
  studentsEnrolled: number;
};

// roster + folders
export const getRoster = async (cid: string): Promise<RosterUser[]> =>
  (await http.get(`${COURSES_API}/${cid}/pazza/roster`)).data;
export const listFolders = async (cid: string): Promise<Folder[]> =>
  (await http.get(`${COURSES_API}/${cid}/pazza/folders`)).data;
export const createFolder = async (cid: string, name: string): Promise<Folder> =>
  (await http.post(`${COURSES_API}/${cid}/pazza/folders`, { name })).data;
export const renameFolder = async (id: string, name: string): Promise<Folder> =>
  (await http.put(`${PAZZA_API}/folders/${id}`, { name })).data;
export const deleteFolders = async (cid: string, ids: string[]) =>
  (await http.post(`${COURSES_API}/${cid}/pazza/folders/delete`, { ids })).data;

// posts
export const listPosts = async (cid: string): Promise<PostSummary[]> =>
  (await http.get(`${COURSES_API}/${cid}/pazza/posts`)).data;
export const createPost = async (cid: string, post: PostInput): Promise<PostSummary> =>
  (await http.post(`${COURSES_API}/${cid}/pazza/posts`, post)).data;
export const getPost = async (id: string): Promise<PostSummary> =>
  (await http.get(`${PAZZA_API}/posts/${id}`)).data;
export const updatePost = async (id: string, post: PostInput): Promise<PostSummary> =>
  (await http.put(`${PAZZA_API}/posts/${id}`, post)).data;
export const deletePost = async (id: string) =>
  http.delete(`${PAZZA_API}/posts/${id}`);

// answers
export const listAnswers = async (postId: string): Promise<Answer[]> =>
  (await http.get(`${PAZZA_API}/posts/${postId}/answers`)).data;
export const createAnswer = async (postId: string, content: string): Promise<Answer> =>
  (await http.post(`${PAZZA_API}/posts/${postId}/answers`, { content })).data;
export const updateAnswer = async (id: string, content: string): Promise<Answer> =>
  (await http.put(`${PAZZA_API}/answers/${id}`, { content })).data;
export const deleteAnswer = async (id: string) =>
  http.delete(`${PAZZA_API}/answers/${id}`);

// followups
export const listFollowups = async (postId: string): Promise<Followup[]> =>
  (await http.get(`${PAZZA_API}/posts/${postId}/followups`)).data;
export const createFollowup = async (
  postId: string,
  text: string,
  parent: string | null = null,
): Promise<Followup> =>
  (await http.post(`${PAZZA_API}/posts/${postId}/followups`, { text, parent })).data;
export const updateFollowup = async (
  id: string,
  changes: { text?: string; resolved?: boolean },
): Promise<Followup> => (await http.put(`${PAZZA_API}/followups/${id}`, changes)).data;
export const deleteFollowup = async (id: string) =>
  http.delete(`${PAZZA_API}/followups/${id}`);

// stats
export const getStats = async (cid: string): Promise<Stats> =>
  (await http.get(`${COURSES_API}/${cid}/pazza/stats`)).data;

export const errorMessage = (e: unknown, fallback = "Something went wrong") => {
  if (axios.isAxiosError(e)) return e.response?.data?.message ?? fallback;
  return fallback;
};
