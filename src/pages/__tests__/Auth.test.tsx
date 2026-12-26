import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import AuthPage from '../Auth';

const auth = vi.hoisted(() => ({ user: null as { id: string } | null, isLoading: false }));

vi.mock('@/contexts/auth', () => ({ useAuth: () => auth }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { auth: { updateUser: vi.fn() } } }));
vi.mock('@/components/auth/AuthForm', () => ({ default: () => <p>Sign-in form</p> }));

const openAuthPage = () =>
  render(
    <MemoryRouter initialEntries={['/auth']}>
      <Routes>
        <Route path="/" element={<p>Home</p>} />
        <Route path="/auth" element={<AuthPage />} />
      </Routes>
    </MemoryRouter>
  );

describe('AuthPage with a recovery link in the URL hash', () => {
  beforeEach(() => {
    window.location.hash = '#type=recovery';
  });
  afterEach(() => {
    window.location.hash = '';
    auth.user = null;
  });

  it('sends a signed-in visitor home, so the link cannot change their password', () => {
    auth.user = { id: 'account-b' };
    openAuthPage();
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.queryByLabelText('New Password')).not.toBeInTheDocument();
  });

  it('shows the new password form to a signed-out visitor', () => {
    openAuthPage();
    expect(screen.getByLabelText('New Password')).toBeInTheDocument();
  });
});
