import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchStocks = createAsyncThunk('stock/fetchAll', async (portfolioId, { rejectWithValue }) => {
  try {
    const res = await api.get(`/portfolio/${portfolioId}/stocks`);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'Failed to fetch stocks');
  }
});

export const createStock = createAsyncThunk('stock/create', async ({ portfolioId, data }, { rejectWithValue }) => {
  try {
    const res = await api.post(`/portfolio/${portfolioId}/stocks`, data);
    return res.data.stock;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'Failed to add stock');
  }
});

export const deleteStock = createAsyncThunk('stock/delete', async ({ portfolioId, stockId }, { rejectWithValue }) => {
  try {
    await api.delete(`/portfolio/${portfolioId}/stocks/${stockId}`);
    return stockId;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'Failed to delete stock');
  }
});

const stockSlice = createSlice({
  name: 'stock',
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchStocks.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchStocks.fulfilled, (state, action) => { state.loading = false; state.items = action.payload.stocks || action.payload; })
      .addCase(fetchStocks.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(createStock.fulfilled, (state, action) => { state.items.push(action.payload); })

      .addCase(deleteStock.fulfilled, (state, action) => {
        state.items = state.items.filter((s) => s.id !== action.payload);
      });
  },
});

export default stockSlice.reducer;
