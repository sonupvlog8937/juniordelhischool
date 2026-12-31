import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const config = () => {
  const token = localStorage.getItem("token");
  return { headers: { Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}` } };
};

export const fetchOnlineClass = createAsyncThunk("onlineClass/fetch", async (arg, { rejectWithValue }) => {
  try {
    const resource = typeof arg === "string" ? arg : arg.resource;
    const params = typeof arg === "object" && arg?.params ? arg.params : undefined;
    const response = await axios.get(`${baseUrl}/online-class-resource/${resource}`, { ...config(), params });
    return {
      resource,
      records: response.data.data || [],
      scheduledClasses: response.data.scheduledClasses || [],
      summary: response.data.summary || {},
    };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load online class records");
  }
});

export const fetchCourseOptions = createAsyncThunk("onlineClass/fetchCourseOptions", async (_, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${baseUrl}/online-class-resource/options/course`, config());
    const data = response.data?.data || {};

    return {
      subjects: data.subjects || [],
      classes: data.classes || [],
      sections: data.sections || [],
      coordinators: data.coordinators || [],
      courses: data.courses || [],
      currentUserCoordinatorId: data.currentUserCoordinatorId || "",
    };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load course options");
  }
});

export const createOnlineClass = createAsyncThunk("onlineClass/create", async ({ resource, data }, { rejectWithValue }) => {
  try {
    const response = await axios.post(`${baseUrl}/online-class-resource/${resource}`, data, config());
    return { resource, record: response.data.data, message: response.data.message || "Saved successfully" };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to save online class record");
  }
});

export const updateOnlineClass = createAsyncThunk("onlineClass/update", async ({ resource, id, data }, { rejectWithValue }) => {
  try {
    const response = await axios.put(`${baseUrl}/online-class-resource/${resource}/${id}`, data, config());
    return { resource, record: response.data.data, message: response.data.message || "Updated successfully" };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to update online class record");
  }
});

export const prepareClassroomSession = createAsyncThunk("onlineClass/prepareClassroomSession", async (payload, { rejectWithValue }) => {
  try {
    const response = await axios.post(`${baseUrl}/online-class-resource/my-classrooms/prepare`, payload, config());
    return response.data?.data || null;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to prepare classroom session");
  }
});

export const fetchLiveSessionDetails = createAsyncThunk("onlineClass/fetchLiveSessionDetails", async (id, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${baseUrl}/online-class-resource/live-dashboard/${id}/details`, config());
    return response.data?.data || null;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load live session details");
  }
});

export const updateLiveSessionState = createAsyncThunk("onlineClass/updateLiveSessionState", async ({ id, action }, { rejectWithValue }) => {
  try {
    const response = await axios.post(`${baseUrl}/online-class-resource/live-dashboard/${id}/state`, { action }, config());
    return { record: response.data?.data, message: response.data?.message || "Session updated" };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to update live session");
  }
});

export const deleteOnlineClass = createAsyncThunk("onlineClass/delete", async ({ resource, id }, { rejectWithValue }) => {
  try {
    const response = await axios.delete(`${baseUrl}/online-class-resource/${resource}/${id}`, config());
    return { resource, id, message: response.data.message || "Removed successfully" };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to remove online class record");
  }
});

const slice = createSlice({
  name: "onlineClass",
  initialState: {
    resource: "",
    records: [],
    recordsByResource: {},
    summary: {},
    summaryByResource: {},
    options: {
      subjects: [],
      classes: [],
      sections: [],
      coordinators: [],
      courses: [],
      currentUserCoordinatorId: "",
    },
    optionsLoading: false,
    myClassroomScheduled: [],
    preparingClassroom: false,
    sessionDetails: null,
    sessionDetailsLoading: false,
    sessionActionLoading: false,
    loading: false,
    saving: false,
    error: null,
    success: null,
  },
  reducers: {
    clearOnlineClassNotice: (state) => {
      state.error = null;
      state.success = null;
    },
    clearSessionDetails: (state) => {
      state.sessionDetails = null;
      state.sessionDetailsLoading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOnlineClass.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOnlineClass.fulfilled, (state, action) => {
        state.loading = false;
        state.resource = action.payload.resource;
        state.records = action.payload.records;
        state.recordsByResource[action.payload.resource] = action.payload.records;
        state.summary = action.payload.summary;
        state.summaryByResource[action.payload.resource] = action.payload.summary;
        if (action.payload.resource === "my-classrooms") {
          state.myClassroomScheduled = action.payload.scheduledClasses || [];
        }
      })
      .addCase(fetchOnlineClass.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchCourseOptions.pending, (state) => {
        state.optionsLoading = true;
      })
      .addCase(fetchCourseOptions.fulfilled, (state, action) => {
        state.optionsLoading = false;
        state.options = action.payload;
      })
      .addCase(fetchCourseOptions.rejected, (state) => {
        state.optionsLoading = false;
      })
      .addCase(createOnlineClass.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(createOnlineClass.fulfilled, (state, action) => {
        state.saving = false;
        const { resource, record, message } = action.payload;
        if (record) {
          if (state.resource === resource) {
            state.records.unshift(record);
          }
          const existing = state.recordsByResource[resource] || [];
          state.recordsByResource[resource] = [record, ...existing];
        }
        state.success = message;
      })
      .addCase(createOnlineClass.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(updateOnlineClass.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(updateOnlineClass.fulfilled, (state, action) => {
        state.saving = false;
        const { resource, record: updated, message } = action.payload;
        if (updated?._id) {
          if (state.resource === resource) {
            state.records = state.records.map((record) => (record._id === updated._id ? updated : record));
          }
          const existing = state.recordsByResource[resource] || [];
          state.recordsByResource[resource] = existing.map((record) => (record._id === updated._id ? updated : record));
        }
        state.success = message;
      })
      .addCase(updateOnlineClass.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(deleteOnlineClass.fulfilled, (state, action) => {
        const { resource, id, message } = action.payload;
        if (state.resource === resource) {
          state.records = state.records.filter((record) => record._id !== id);
        }
        const existing = state.recordsByResource[resource] || [];
        state.recordsByResource[resource] = existing.filter((record) => record._id !== id);
        state.success = message;
      })
      .addCase(deleteOnlineClass.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(prepareClassroomSession.pending, (state) => {
        state.preparingClassroom = true;
        state.error = null;
      })
      .addCase(prepareClassroomSession.fulfilled, (state) => {
        state.preparingClassroom = false;
      })
      .addCase(prepareClassroomSession.rejected, (state, action) => {
        state.preparingClassroom = false;
        state.error = action.payload;
      })
      .addCase(fetchLiveSessionDetails.pending, (state) => {
        state.sessionDetailsLoading = true;
        state.error = null;
      })
      .addCase(fetchLiveSessionDetails.fulfilled, (state, action) => {
        state.sessionDetailsLoading = false;
        state.sessionDetails = action.payload;
      })
      .addCase(fetchLiveSessionDetails.rejected, (state, action) => {
        state.sessionDetailsLoading = false;
        state.error = action.payload;
      })
      .addCase(updateLiveSessionState.pending, (state) => {
        state.sessionActionLoading = true;
        state.error = null;
      })
      .addCase(updateLiveSessionState.fulfilled, (state, action) => {
        state.sessionActionLoading = false;
        state.success = action.payload.message;
        const updated = action.payload.record;
        if (updated?._id && state.sessionDetails?.session?._id === updated._id) {
          const d = updated.data || {};
          const now = Date.now();
          const startMs = d.startDateTime ? new Date(d.startDateTime).getTime() : 0;
          const endMs = d.endDateTime ? new Date(d.endDateTime).getTime() : 0;
          const isEnded = d.broadcastStatus === "ended";
          const isBroadcastLive = d.broadcastStatus === "live";
          state.sessionDetails.session = updated;
          state.sessionDetails.statusMeta = {
            ...state.sessionDetails.statusMeta,
            isLiveNow: !isEnded && (isBroadcastLive || Boolean(startMs && endMs && startMs <= now && endMs >= now)),
            broadcastStatus: isBroadcastLive ? "live" : isEnded ? "ended" : "not_started",
            isLocked: Boolean(d.isLocked),
          };
        }
      })
      .addCase(updateLiveSessionState.rejected, (state, action) => {
        state.sessionActionLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearOnlineClassNotice, clearSessionDetails } = slice.actions;
export default slice.reducer;
