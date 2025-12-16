import { Task, User, Category } from '../types';

const USERS_KEY = 'smarttask_users';
const TASKS_KEY_PREFIX = 'smarttask_tasks_';
const CATEGORIES_KEY_PREFIX = 'smarttask_categories_';

// Simulated User Database
export const getUsers = (): User[] => {
  const users = localStorage.getItem(USERS_KEY);
  return users ? JSON.parse(users) : [];
};

export const saveUser = (user: User): void => {
  const users = getUsers();
  if (!users.find(u => u.email === user.email)) {
    users.push(user);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }
};

export const verifyUser = (email: string): User | null => {
  const users = getUsers();
  return users.find(u => u.email === email) || null;
};

// Task Management per User
export const getTasksByUser = (userId: string): Task[] => {
  const data = localStorage.getItem(`${TASKS_KEY_PREFIX}${userId}`);
  return data ? JSON.parse(data) : [];
};

export const saveTasksForUser = (userId: string, tasks: Task[]): void => {
  localStorage.setItem(`${TASKS_KEY_PREFIX}${userId}`, JSON.stringify(tasks));
};

// Category Management
export const getCategoriesByUser = (userId: string): Category[] => {
  const data = localStorage.getItem(`${CATEGORIES_KEY_PREFIX}${userId}`);
  if (data) return JSON.parse(data);
  
  // Default categories for new users
  const defaults: Category[] = [
    { id: 'cat_work', name: 'Công việc', color: '#3b82f6', userId }, // Blue
    { id: 'cat_personal', name: 'Cá nhân', color: '#10b981', userId }, // Green
    { id: 'cat_shopping', name: 'Mua sắm', color: '#f59e0b', userId }, // Amber
  ];
  saveCategoriesForUser(userId, defaults);
  return defaults;
};

export const saveCategoriesForUser = (userId: string, categories: Category[]): void => {
  localStorage.setItem(`${CATEGORIES_KEY_PREFIX}${userId}`, JSON.stringify(categories));
};