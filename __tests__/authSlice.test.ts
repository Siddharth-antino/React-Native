import { configureStore } from '@reduxjs/toolkit';

import { clearAuthToken, getAuthToken, saveAuthToken } from '@/services/tokenStorage';
import authReducer, {
  clearAuthError,
  restoreSession,
  signInUser,
  signOutUser,
  TEST_USER,
} from '@/store/authSlice';

jest.mock('@/services/tokenStorage', () => ({
  saveAuthToken: jest.fn(),
  getAuthToken: jest.fn(),
  clearAuthToken: jest.fn(),
}));

function createTestStore() {
  return configureStore({
    reducer: { auth: authReducer },
  });
}

describe('authSlice', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('signs in valid test user with trimmed case-insensitive email and stores token', async () => {
    (saveAuthToken as jest.Mock).mockResolvedValueOnce(undefined);
    const store = createTestStore();

    await store.dispatch(
      signInUser({ email: `  ${TEST_USER.email.toUpperCase()}  `, password: TEST_USER.password }),
    );

    const state = store.getState().auth;
    expect(state.token).toMatch(/^pantry-token-/);
    expect(state.error).toBeNull();
    expect(state.isSubmitting).toBe(false);
    expect(saveAuthToken).toHaveBeenCalledWith(TEST_USER.email, state.token);
  });

  it('rejects invalid credentials with an error message and clears on clearAuthError', async () => {
    const store = createTestStore();

    await store.dispatch(signInUser({ email: 'wrong@gmail.com', password: 'bad' }));

    expect(store.getState().auth.token).toBeNull();
    expect(store.getState().auth.error).toBe('Invalid email or password');
    expect(saveAuthToken).not.toHaveBeenCalled();

    store.dispatch(clearAuthError());
    expect(store.getState().auth.error).toBeNull();
  });

  it('restores saved token and signs out cleanly', async () => {
    (getAuthToken as jest.Mock).mockResolvedValueOnce('saved-keychain-token');
    (clearAuthToken as jest.Mock).mockResolvedValueOnce(undefined);
    const store = createTestStore();

    await store.dispatch(restoreSession());
    expect(store.getState().auth.token).toBe('saved-keychain-token');
    expect(store.getState().auth.isRestoring).toBe(false);

    await store.dispatch(signOutUser());
    expect(store.getState().auth.token).toBeNull();
    expect(clearAuthToken).toHaveBeenCalledTimes(1);
  });
});
