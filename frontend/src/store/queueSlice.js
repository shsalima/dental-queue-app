import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { queueApi } from '../services/api';

export const fetchDashboard = createAsyncThunk(
  'queue/fetchDashboard',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await queueApi.get('/dashboard');
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Impossible de charger la file d’attente.'
      );
    }
  }
);

export const callNextPatient = createAsyncThunk(
  'queue/callNext',
  async (payload = {}, { dispatch, rejectWithValue }) => {
    try {
      const { data } = await queueApi.post('/tickets/call-next', payload);
      await dispatch(fetchDashboard());
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Aucun patient en attente.'
      );
    }
  }
);

export const updateTicketStatus = createAsyncThunk(
  'queue/updateStatus',
  async ({ id, status, consultation_notes, diagnosis, treatment, dentist_id, guichet_id, service_id }, { dispatch, rejectWithValue }) => {
    try {
      const { data } = await queueApi.patch(`/tickets/${id}/status`, {
        status,
        consultation_notes,
        diagnosis,
        treatment,
        dentist_id,
        guichet_id,
        service_id,
      });
      await dispatch(fetchDashboard());
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Erreur lors de la mise à jour du ticket.'
      );
    }
  }
);

const queueSlice = createSlice({
  name: 'queue',
  initialState: {
    clinicName: 'Cabinet Dentaire',
    date: null,
    counts: {
      total_today: 0,
      waiting: 0,
      called: 0,
      in_consultation: 0,
      completed: 0,
      absent: 0,
      cancelled: 0,
    },
    currentPatient: null,
    waitingQueue: [],
    services: [],
    guichets: [],
    currentTicketNumber: null,
    currentGuichet: null,
    myTicket: null,
    aheadCount: 0,
    loading: false,
    actionLoading: false,
    error: null,
  },
  reducers: {
    clearQueueError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboard.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDashboard.fulfilled, (state, action) => {
        state.loading = false;
        state.clinicName = action.payload.clinic_name;
        state.date = action.payload.date;
        state.counts = action.payload.counts;
        state.currentPatient = action.payload.current_patient || null;
        state.waitingQueue = action.payload.waiting_queue || [];
        state.services = action.payload.services || [];
        state.guichets = action.payload.guichets || [];
        state.currentTicketNumber = action.payload.current_ticket_number || null;
        state.currentGuichet = action.payload.current_guichet || null;
        state.myTicket = action.payload.my_ticket || null;
        state.aheadCount = action.payload.ahead_count || 0;
      })
      .addCase(fetchDashboard.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(callNextPatient.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(callNextPatient.fulfilled, (state) => {
        state.actionLoading = false;
      })
      .addCase(callNextPatient.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload;
      })
      .addCase(updateTicketStatus.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(updateTicketStatus.fulfilled, (state) => {
        state.actionLoading = false;
      })
      .addCase(updateTicketStatus.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearQueueError } = queueSlice.actions;
export default queueSlice.reducer;
