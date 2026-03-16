import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchPortfolios = createAsyncThunk('portfolio/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/portfolio');
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch portfolios');
  }
});

export const fetchPortfolio = createAsyncThunk('portfolio/fetchOne', async (id, { rejectWithValue }) => {
  try {
    const res = await api.get(`/portfolio/${id}`);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch portfolio');
  }
});

export const createPortfolio = createAsyncThunk('portfolio/create', async (data, { rejectWithValue }) => {
  try {
    const res = await api.post('/portfolio', data);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'Failed to create portfolio');
  }
});

export const deletePortfolio = createAsyncThunk('portfolio/delete', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/portfolio/${id}`);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'Failed to delete portfolio');
  }
});

const portfolioSlice = createSlice({
  name: 'portfolio',
  initialState: {
    items: [],
    selected: null,
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPortfolios.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchPortfolios.fulfilled, (state, action) => { state.loading = false; state.items = action.payload.data ?? action.payload; })
      .addCase(fetchPortfolios.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(fetchPortfolio.fulfilled, (state, action) => { state.selected = action.payload; })

      .addCase(createPortfolio.fulfilled, (state, action) => { state.items.push(action.payload); })

      .addCase(deletePortfolio.fulfilled, (state, action) => {
        state.items = state.items.filter((p) => p.id !== action.payload);
      });
  },
});

export default portfolioSlice.reducer;
