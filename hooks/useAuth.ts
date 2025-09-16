import { useState, useEffect, useCallback } from 'react';
import { User } from '../types';

const USERS_STORAGE_KEY = 'charity-file-hub-users';
const SESSION_STORAGE_KEY = 'charity-file-hub-session';

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const getUsers = (): { [email: string]: User } => {
    try {
      const users = localStorage.getItem(USERS_STORAGE_KEY);
      return users ? JSON.parse(users) : {};
    } catch {
      return {};
    }
  };

  const saveUsers = (users: { [email: string]: User }) => {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  };

  useEffect(() => {
    try {
      const storedUser = sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Failed to parse user from sessionStorage", error);
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } finally {
      setLoading(false);
    }
  }, []);

  const performSignIn = (loggedInUser: User) => {
    setUser(loggedInUser);
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(loggedInUser));
  };

  const signIn = async (email: string, password: string): Promise<void> => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 500));
    const users = getUsers();
    const existingUser = users[email];
    if (!existingUser || existingUser.password !== password) {
      setLoading(false);
      throw new Error('Invalid email or password.');
    }
    performSignIn(existingUser);
    setLoading(false);
  };

  const signUp = async (newUser: User): Promise<void> => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 500));
    const users = getUsers();
    if (users[newUser.email]) {
      setLoading(false);
      throw new Error('An account with this email already exists.');
    }
    users[newUser.email] = newUser;
    saveUsers(users);
    performSignIn(newUser);
    setLoading(false);
  };
  
  const signInWithGoogle = async (): Promise<void> => {
      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 750));
      const googleUser: User = { email: 'demo-user@google.com' };
      const users = getUsers();
      if (!users[googleUser.email]) {
          users[googleUser.email] = googleUser;
          saveUsers(users);
      }
      performSignIn(googleUser);
      setLoading(false);
  }

  const signOut = useCallback(() => {
    setUser(null);
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
  }, []);

  // --- Password Reset Flow ---
  const checkUserExists = async (email: string): Promise<{ exists: boolean; question?: string }> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const users = getUsers();
    const existingUser = users[email];
    if (existingUser && existingUser.secretQuestion) {
      return { exists: true, question: existingUser.secretQuestion };
    }
    return { exists: false };
  };

  const verifySecretAnswer = async (email: string, answer: string): Promise<boolean> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const users = getUsers();
    const existingUser = users[email];
    // Case-insensitive comparison
    return !!existingUser && existingUser.secretAnswer?.toLowerCase() === answer.toLowerCase();
  };

  const resetPassword = async (email: string, newPassword: string): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const users = getUsers();
    const existingUser = users[email];
    if (existingUser) {
      users[email] = { ...existingUser, password: newPassword };
      saveUsers(users);
    } else {
      throw new Error('User not found.');
    }
  };


  return {
    user,
    loading,
    signIn,
    signUp,
    signInWithGoogle,
    signOut,
    checkUserExists,
    verifySecretAnswer,
    resetPassword,
  };
};
