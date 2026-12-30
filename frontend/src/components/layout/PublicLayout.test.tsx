import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { PublicLayout } from './PublicLayout';
import { useAuthStore } from '../../features/auth/store/auth.store';

describe('PublicLayout', () => {
  beforeEach(() => {
    useAuthStore.setState({
      admin: null,
      isAuthenticated: false,
      isLoading: false,
      sessionMessage: null,
    });
  });

  it('hides the Dashboard link when visitor is not authenticated', () => {
    render(
      <MemoryRouter initialEntries={['/blogs']}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/blogs" element={<div>Blog List</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByRole('link', { name: /^blogs$/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /dashboard/i })).not.toBeInTheDocument();
  });

  it('shows the Dashboard link pointing to /admin/dashboard when admin is authenticated', () => {
    useAuthStore.setState({
      admin: {
        id: '11111111-1111-4111-8111-111111111111',
        username: 'admin',
        email: 'admin@example.com',
        is_active: true,
        created_at: new Date().toISOString(),
      },
      isAuthenticated: true,
      isLoading: false,
    });

    render(
      <MemoryRouter initialEntries={['/blogs']}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/blogs" element={<div>Blog List</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    const dashboardLink = screen.getByRole('link', { name: /dashboard/i });
    expect(dashboardLink).toBeInTheDocument();
    expect(dashboardLink).toHaveAttribute('href', '/admin/dashboard');
  });
});
