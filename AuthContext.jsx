import { createContext, useContext, useMemo, useCallback } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

const AuthContext = createContext(null);

const DEMO_USER_ID = 'demo-student';

const DEFAULT_DEMO_USER = {
  id: DEMO_USER_ID,
  name: 'Aarav Sharma',
  email: 'aarav.sharma@learnsphere.edu',
  password: 'password123',
  role: 'Frontend Engineering Track',
  bio: 'Final-year CS student building modern React interfaces and preparing for frontend engineering internships.',
  location: 'Bengaluru, India',
  avatarColor: 'indigo',
  joinedAt: '2026-08-14T10:00:00.000Z',
  preferences: {
    weeklyGoalHours: 10,
    dailyReminderTime: '19:00',
    learningFocus: 'Web Development',
    skillLevel: 'Intermediate',
    emailNotifications: true,
    progressReminders: true,
    weeklyDigest: true,
    courseUpdates: false,
  },
};

export function AuthProvider({ children }) {
  const [users, setUsers] = useLocalStorage('learnsphere_users', [DEFAULT_DEMO_USER]);
  const [currentUserId, setCurrentUserId] = useLocalStorage('learnsphere_session_user_id', null);

  const user = useMemo(() => {
    if (!currentUserId) return null;
    const found = users.find((u) => u.id === currentUserId);
    if (!found) return null;
    const { password: _password, ...safeUser } = found;
    return safeUser;
  }, [users, currentUserId]);

  const login = useCallback(
    ({ email, password }) => {
      const normalizedEmail = email.trim().toLowerCase();
      const matched = users.find(
        (u) => u.email.toLowerCase() === normalizedEmail && u.password === password
      );
      if (!matched) {
        return {
          success: false,
          error: 'Invalid email or password. Try the demo student account or create a new one.',
        };
      }
      setCurrentUserId(matched.id);
      return { success: true, user: matched };
    },
    [users, setCurrentUserId]
  );

  const loginAsDemo = useCallback(() => {
    const demoExists = users.some((u) => u.id === DEMO_USER_ID);
    if (!demoExists) {
      setUsers((prev) => [DEFAULT_DEMO_USER, ...prev]);
    }
    setCurrentUserId(DEMO_USER_ID);
    return { success: true };
  }, [users, setUsers, setCurrentUserId]);

  const register = useCallback(
    ({ name, email, password, learningFocus = 'Web Development' }) => {
      const normalizedEmail = email.trim().toLowerCase();
      const exists = users.some((u) => u.email.toLowerCase() === normalizedEmail);
      if (exists) {
        return {
          success: false,
          error: 'An account with this email already exists. Please sign in instead.',
        };
      }

      const newUser = {
        id: `user-${Date.now()}`,
        name: name.trim(),
        email: normalizedEmail,
        password,
        role: 'Learner',
        bio: 'Excited to build practical skills and track progress on LearnSphere.',
        location: 'Remote',
        avatarColor: 'teal',
        joinedAt: new Date().toISOString(),
        preferences: {
          weeklyGoalHours: 6,
          dailyReminderTime: '18:30',
          learningFocus,
          skillLevel: 'Beginner',
          emailNotifications: true,
          progressReminders: true,
          weeklyDigest: false,
          courseUpdates: true,
        },
      };

      setUsers((prev) => [...prev, newUser]);
      setCurrentUserId(newUser.id);
      return { success: true, user: newUser };
    },
    [users, setUsers, setCurrentUserId]
  );

  const logout = useCallback(() => {
    setCurrentUserId(null);
  }, [setCurrentUserId]);

  const updateProfile = useCallback(
    (updates) => {
      if (!currentUserId) return;
      setUsers((prev) =>
        prev.map((u) => {
          if (u.id !== currentUserId) return u;
          return {
            ...u,
            ...updates,
            preferences: updates.preferences
              ? { ...u.preferences, ...updates.preferences }
              : u.preferences,
          };
        })
      );
    },
    [currentUserId, setUsers]
  );

  const updatePreferences = useCallback(
    (prefUpdates) => {
      if (!currentUserId) return;
      setUsers((prev) =>
        prev.map((u) => {
          if (u.id !== currentUserId) return u;
          return {
            ...u,
            preferences: {
              ...u.preferences,
              ...prefUpdates,
            },
          };
        })
      );
    },
    [currentUserId, setUsers]
  );

  const value = {
    user,
    isAuthenticated: Boolean(user),
    demoCredentials: {
      email: DEFAULT_DEMO_USER.email,
      password: DEFAULT_DEMO_USER.password,
    },
    login,
    loginAsDemo,
    register,
    logout,
    updateProfile,
    updatePreferences,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
