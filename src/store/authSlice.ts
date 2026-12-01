import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { clearAuthToken, getAuthToken, saveAuthToken } from '@/services/tokenStorage';

export const TEST_USER = {
  email: 'test@gmail.com',
  password: 'test1234',
};

type AuthState = {
  token: string | null;
  isRestoring: boolean;
  isSubmitting: boolean;
  error: string | null;
};

const initialState: AuthState = {
  token: null,
  isRestoring: true,
  isSubmitting: false,
  error: null,
};

export const restoreSession = createAsyncThunk<string | null>(
  'auth/restoreSession',
  async () => {
    return await getAuthToken();
  },
);

export const signInUser = createAsyncThunk<
  string,
  { email: string; password: string },
  { rejectValue: string }
>('auth/signInUser', async ({ email, password }, { rejectWithValue }) => {
  const normalizedEmail = email.trim().toLowerCase();

  if (normalizedEmail !== TEST_USER.email || password !== TEST_USER.password) {
    return rejectWithValue('Invalid email or password');
  }

  const demoToken = `pantry-token-${Date.now()}`;
  await saveAuthToken(normalizedEmail, demoToken);
  return demoToken;
});

export const signOutUser = createAsyncThunk<void>('auth/signOutUser', async () => {
  await clearAuthToken();
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(restoreSession.pending, (state) => {
      state.isRestoring = true;
    });
    builder.addCase(restoreSession.fulfilled, (state, action) => {
      state.token = action.payload;
      state.isRestoring = false;
    });
    builder.addCase(restoreSession.rejected, (state) => {
      state.isRestoring = false;
    });

    builder.addCase(signInUser.pending, (state) => {
      state.isSubmitting = true;
      state.error = null;
    });
    builder.addCase(signInUser.fulfilled, (state, action) => {
      state.token = action.payload;
      state.isSubmitting = false;
    });
    builder.addCase(signInUser.rejected, (state, action) => {
      state.isSubmitting = false;
      state.error = action.payload ?? 'Login failed';
    });

    builder.addCase(signOutUser.fulfilled, (state) => {
      state.token = null;
      state.error = null;
    });
  },
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;
