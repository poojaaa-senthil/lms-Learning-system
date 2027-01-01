import { describe, it, expect } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { ProtectedRoute } from '../components/routes/ProtectedRoute';

function AuthConsumer() {
  const { user, isAuthenticated, login, loginAsDemo, register, logout } = useAuth();
  return (
    <div>
      <span data-testid="auth-status">{isAuthenticated ? 'authenticated' : 'guest'}</span>
      <span data-testid="user-name">{user?.name || 'none'}</span>
      <button onClick={() => loginAsDemo()}>demo-login</button>
      <button onClick={() => login({ email: 'bad@example.com', password: 'wrong' })}>bad-login</button>
      <button
        onClick={() =>
          register({ name: 'Test User', email: 'test@learnsphere.edu', password: 'secret123' })
        }
      >
        register
      </button>
      <button onClick={() => logout()}>logout</button>
    </div>
  );
}

describe('Authentication & Route Protection', () => {
  it('supports demo login, logout, registration, and Local Storage persistence', async () => {
    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>
    );

    expect(screen.getByTestId('auth-status')).toHaveTextContent('guest');

    await act(async () => {
      screen.getByText('demo-login').click();
    });
    expect(screen.getByTestId('auth-status')).toHaveTextContent('authenticated');
    expect(screen.getByTestId('user-name')).toHaveTextContent('Aarav Sharma');
    expect(JSON.parse(window.localStorage.getItem('learnsphere_session_user_id'))).toBe('demo-student');

    await act(async () => {
      screen.getByText('logout').click();
    });
    expect(screen.getByTestId('auth-status')).toHaveTextContent('guest');

    await act(async () => {
      screen.getByText('register').click();
    });
    expect(screen.getByTestId('auth-status')).toHaveTextContent('authenticated');
    expect(screen.getByTestId('user-name')).toHaveTextContent('Test User');
  });

  it('redirects unauthenticated users from protected routes to /login', () => {
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/dashboard']}>
          <Routes>
            <Route path="/login" element={<div>Login Page Redirected</div>} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <div>Secret Dashboard</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    expect(screen.getByText('Login Page Redirected')).toBeInTheDocument();
    expect(screen.queryByText('Secret Dashboard')).not.toBeInTheDocument();
  });
});
