import axios from "axios";

const api = axios.create({ baseURL: "/api/v1" });

export type Role = "STUDENT" | "LECTURER" | "STAFF";

export type User = {
  id: number;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
  updatedAt: string;
};

export type CreateUserBody = {
  name: string;
  email: string;
  password: string;
  role?: Role;
};

export type UpdateUser = Partial<CreateUserBody>;

export type Course = {
  id: number;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CreateCourseBody = {
  name: string;
  description?: string;
};

export const getUsers = async (): Promise<User[]> => {
  const response = await api.get<User[]>("/users");
  return response.data;
};

export const getUserById = async (id: number): Promise<User> => {
  const response = await api.get<User | null>(`/users/${id}`);
  if (!response.data) throw new Error("User not found.");
  return response.data;
};

export const createUser = async (data: CreateUserBody): Promise<User> => {
  const response = await api.post<User>("/users", data);
  return response.data;
};

export const updateUser = async (id: number, data: UpdateUser): Promise<User> => {
  const response = await api.patch<User>(`/users/${id}`, data);
  return response.data;
};

export const deleteUser = async (id: number): Promise<void> => {
  await api.delete(`/users/${id}`);
};

export const getCourses = async (): Promise<Course[]> => {
  const response = await api.get<Course[]>("/courses");
  return response.data;
};

export const getCourseById = async (id: number): Promise<Course> => {
  const response = await api.get<Course | null>(`/courses/${id}`);
  if (!response.data) throw new Error("Course not found.");
  return response.data;
};

export const createCourse = async (data: CreateCourseBody): Promise<Course> => {
  const response = await api.post<Course>("/courses", data);
  return response.data;
};

export const updateCourse = async (
  id: number,
  data: Partial<CreateCourseBody>,
): Promise<Course> => {
  const response = await api.patch<Course>(`/courses/${id}`, data);
  return response.data;
};

export const deleteCourse = async (id: number): Promise<void> => {
  await api.delete(`/courses/${id}`);
};
