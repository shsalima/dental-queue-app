import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { clinicApi } from '../services/api';

const savedUser = localStorage.getItem('dental_user');

export const loginUser = createAsyncThunk(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      const { data } = await clinicApi.post('/login', credentials);
      localStorage.setItem('dental_token', data.token);
      localStorage.setItem('dental_user', JSON.stringify(data.user));
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Erreur lors de la connexion.'
      );
    }
  }
);

export const registerPatient = createAsyncThunk(
  'auth/register',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await clinicApi.post('/register', payload);
      localStorage.setItem('dental_token', data.token);
      localStorage.setItem('dental_user', JSON.stringify(data.user));
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Erreur lors de la création du compte.'
      );
    }
  }
);

export const fetchMe = createAsyncThunk(
  'auth/me',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await clinicApi.get('/me');
      localStorage.setItem('dental_user', JSON.stringify(data));
      return data;
    } catch (error) {
      localStorage.removeItem('dental_token');
      localStorage.removeItem('dental_user');
      return rejectWithValue(error.response?.data?.message || 'Session expirée.');
    }
  }
);

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  try {
    await clinicApi.post('/logout');
  } catch {
    // Ignorer les erreurs réseau lors de la déconnexion
  } finally {
    localStorage.removeItem('dental_token');
    localStorage.removeItem('dental_user');
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    token: localStorage.getItem('dental_token') || null,
    user: savedUser ? JSON.parse(savedUser) : null,
    loading: false,
    error: null,
  },
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(registerPatient.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerPatient.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
      })
      .addCase(registerPatient.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(fetchMe.rejected, (state) => {
        state.token = null;
        state.user = null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.token = null;
        state.user = null;
        state.error = null;
      });
  },
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;
