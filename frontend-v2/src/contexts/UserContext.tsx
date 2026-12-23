"use client";

import type { ReactNode } from "react"
import type { User } from "@/types/user";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

import UserService from "@/services/UserService";

type UserContextType = {
  currentUser: User | null;
  users: User[];
  setCurrentUser: (user: User | null) => void;
  refreshUsers: () => Promise<void>;
  loading: boolean;
  error: unknown;
  reloadUser: () => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUserState] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);

  const refreshUsers = async () => {
    try {
      const fetchedUsers = await UserService.getAll();
      setUsers(fetchedUsers);
      setError(null);

      // If no current user is set, set the default user (from env or userId 1)
      if (!currentUser && fetchedUsers.length > 0) {
        const defaultUserId = process.env.NEXT_PUBLIC_DEFAULT_USER_ID
          ? parseInt(process.env.NEXT_PUBLIC_DEFAULT_USER_ID, 10)
          : 1;
        const defaultUser = fetchedUsers.find(u => u.userId === defaultUserId) || fetchedUsers[0];
        setCurrentUserState(defaultUser);
        localStorage.setItem('currentUserId', defaultUser.userId.toString());
      }
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  const setCurrentUser = (user: User | null) => {
    setCurrentUserState(user);
    if (user) {
      localStorage.setItem('currentUserId', user.userId.toString());
    } else {
      localStorage.removeItem('currentUserId');
    }
  };

  // On failure `loading` stays true, so consumers do not fetch data without a user.
  const reloadUser = useCallback(async () => {
    const savedUserId = localStorage.getItem('currentUserId');
    setError(null);

    try {
      const fetchedUsers = await UserService.getAll();
      setUsers(fetchedUsers);

      if (savedUserId) {
        const userId = parseInt(savedUserId, 10);
        const user = fetchedUsers.find(u => u.userId === userId);
        if (user) {
          setCurrentUserState(user);
        } else if (fetchedUsers.length > 0) {
          const defaultUserId = process.env.NEXT_PUBLIC_DEFAULT_USER_ID
            ? parseInt(process.env.NEXT_PUBLIC_DEFAULT_USER_ID, 10)
            : 1;
          const defaultUser = fetchedUsers.find(u => u.userId === defaultUserId) || fetchedUsers[0];
          setCurrentUserState(defaultUser);
          localStorage.setItem('currentUserId', defaultUser.userId.toString());
        }
      } else if (fetchedUsers.length > 0) {
        // No saved user, default to user from env or userId 1
        const defaultUserId = process.env.NEXT_PUBLIC_DEFAULT_USER_ID
          ? parseInt(process.env.NEXT_PUBLIC_DEFAULT_USER_ID, 10)
          : 1;
        const defaultUser = fetchedUsers.find(u => u.userId === defaultUserId) || fetchedUsers[0];
        setCurrentUserState(defaultUser);
        localStorage.setItem('currentUserId', defaultUser.userId.toString());
      }

      setLoading(false);
    } catch (err) {
      console.error("Error loading user:", err);
      setError(err);
    }
  }, []);

  // Load current user from localStorage on mount
  useEffect(() => {
    void reloadUser();
  }, [reloadUser]);

  // Update current user when users list changes
  useEffect(() => {
    if (currentUser) {
      const updatedUser = users.find(u => u.userId === currentUser.userId);
      if (updatedUser) {
        setCurrentUserState(updatedUser);
      }
    }
  }, [users, currentUser]);

  return (
    <UserContext.Provider value={{ currentUser, users, setCurrentUser, refreshUsers, loading, error, reloadUser }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
};

