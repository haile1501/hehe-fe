import {
  Contest,
  ContestSettings,
  ContestState,
  RoomPresence,
  Team,
} from "@/types/contest";
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AppDispatch } from "../store";
import axios from "axios";
import { baseApi } from "@/config";
import { apiPaths } from "@/api-paths";

const initialState: ContestState = {
  allContest: [],
  loading: false,
  contestDetail: null,
  clockOffset: 0,
  presence: { admins: 0, stages: 0, teams: [] },
};

export const contestSlice = createSlice({
  name: "contest",
  initialState,
  reducers: {
    handleRequest: (state) => {
      state.loading = true;
    },
    handleFailure: (state) => {
      state.loading = false;
    },
    handleGetAllContest: (state, action: PayloadAction<Contest[]>) => {
      state.loading = false;
      state.allContest = action.payload;
    },
    getContestDetail: (state, action: PayloadAction<Contest | null>) => {
      state.loading = false;
      state.contestDetail = action.payload;
      if (action.payload?.serverNow) {
        state.clockOffset = action.payload.serverNow - Date.now();
      }
    },
    setContestRealtime: (
      state,
      action: PayloadAction<{ contest: Contest; serverNow?: number }>,
    ) => {
      state.contestDetail = action.payload.contest;
      const sNow = action.payload.serverNow ?? action.payload.contest.serverNow;
      if (sNow) {
        state.clockOffset = sNow - Date.now();
      }
    },
    setPresence: (state, action: PayloadAction<RoomPresence>) => {
      state.presence = action.payload;
    },
    removeContestFromList: (state, action: PayloadAction<string>) => {
      state.allContest = state.allContest.filter(
        (c) => c._id !== action.payload,
      );
    },
  },
});

export const { setContestRealtime, setPresence } = contestSlice.actions;

export const getAllContest = () => {
  return async (dispatch: AppDispatch) => {
    dispatch(contestSlice.actions.handleRequest());
    try {
      const response = await axios.get<Contest[]>(
        `${baseApi}${apiPaths.contest.getAll}`,
      );
      dispatch(contestSlice.actions.handleGetAllContest(response.data));
      return response.data;
    } catch (error) {
      dispatch(contestSlice.actions.handleFailure());
      throw error;
    }
  };
};

export const getContestById = (id: string) => {
  return async (dispatch: AppDispatch) => {
    try {
      const response = await axios.get<Contest | null>(
        `${baseApi}${apiPaths.contest.getById}/${id}`,
      );
      dispatch(contestSlice.actions.getContestDetail(response.data));
      return response.data;
    } catch (error) {
      dispatch(contestSlice.actions.handleFailure());
      throw error;
    }
  };
};

export const deleteContest = (id: string) => {
  return async (dispatch: AppDispatch) => {
    await axios.delete(`${baseApi}/contest/admin/${id}`);
    dispatch(contestSlice.actions.removeContestFromList(id));
  };
};

export const cloneContest = (
  id: string,
  options: { name?: string; keepTeams?: boolean } = {},
) => {
  return async (dispatch: AppDispatch) => {
    const res = await axios.post<Contest>(
      `${baseApi}/contest/admin/${id}/clone`,
      options,
    );
    await dispatch(getAllContest());
    return res.data;
  };
};

export const updateTeams = (contestId: string, teams: Partial<Team>[]) => {
  return async (dispatch: AppDispatch) => {
    const res = await axios.post<Contest>(
      `${baseApi}/contest/admin/${contestId}/teams`,
      { teams },
    );
    if (res.data) {
      dispatch(
        contestSlice.actions.setContestRealtime({
          contest: res.data,
          serverNow: res.data.serverNow,
        }),
      );
    }
    return res.data;
  };
};

export const resetContestApi = (
  contestId: string,
  payload: {
    scope: "all" | "round" | "question";
    round?: number;
    questionIndex?: number;
  },
) => {
  return async (dispatch: AppDispatch) => {
    const res = await axios.post<Contest>(
      `${baseApi}/contest/admin/${contestId}/reset`,
      payload,
    );
    dispatch(
      contestSlice.actions.setContestRealtime({
        contest: res.data,
        serverNow: res.data.serverNow,
      }),
    );
    return res.data;
  };
};

export const navigateContestApi = (
  contestId: string,
  payload: {
    action: "next" | "prev" | "jump";
    round?: number;
    questionIndex?: number;
    state?: string;
    reviewMode?: boolean;
  },
) => {
  return async (dispatch: AppDispatch) => {
    const res = await axios.post<Contest>(
      `${baseApi}/contest/admin/${contestId}/navigate`,
      payload,
    );
    dispatch(
      contestSlice.actions.setContestRealtime({
        contest: res.data,
        serverNow: res.data.serverNow,
      }),
    );
    return res.data;
  };
};

export const controlTimerApi = (
  contestId: string,
  payload: {
    action: "start" | "pause" | "resume" | "reset" | "add";
    duration?: number;
    deltaSeconds?: number;
  },
) => {
  return async (dispatch: AppDispatch) => {
    const res = await axios.post<Contest>(
      `${baseApi}/contest/admin/${contestId}/timer`,
      payload,
    );
    dispatch(
      contestSlice.actions.setContestRealtime({
        contest: res.data,
        serverNow: res.data.serverNow,
      }),
    );
    return res.data;
  };
};

export const updateRound2StarApi = (
  contestId: string,
  payload: {
    activeStarIndex?: number | null;
    toggleCompletedStar?: number;
    showAnswerOnStage?: boolean;
  },
) => {
  return async (dispatch: AppDispatch) => {
    const res = await axios.post<Contest>(
      `${baseApi}/contest/admin/${contestId}/round2-star`,
      payload,
    );
    dispatch(
      contestSlice.actions.setContestRealtime({
        contest: res.data,
        serverNow: res.data.serverNow,
      }),
    );
    return res.data;
  };
};

export const updateRound2ScoresApi = (
  contestId: string,
  scores: Record<string, number>,
) => {
  return async (dispatch: AppDispatch) => {
    const res = await axios.post<Contest>(
      `${baseApi}/contest/admin/${contestId}/round2-scores`,
      { scores },
    );
    dispatch(
      contestSlice.actions.setContestRealtime({
        contest: res.data,
        serverNow: res.data.serverNow,
      }),
    );
    return res.data;
  };
};

export const setRound3FinalistsApi = (
  contestId: string,
  teamNames: string[],
) => {
  return async (dispatch: AppDispatch) => {
    const res = await axios.post<Contest>(
      `${baseApi}/contest/admin/${contestId}/round3-finalists`,
      { teamNames },
    );
    dispatch(
      contestSlice.actions.setContestRealtime({
        contest: res.data,
        serverNow: res.data.serverNow,
      }),
    );
    return res.data;
  };
};

export const saveRound3ScoresApi = (
  contestId: string,
  payload: {
    questionIndex: number;
    scores: Record<string, number>;
    advanceToScoreboard?: boolean;
  },
) => {
  return async (dispatch: AppDispatch) => {
    const res = await axios.post<Contest>(
      `${baseApi}/contest/admin/${contestId}/round3-scores`,
      payload,
    );
    dispatch(
      contestSlice.actions.setContestRealtime({
        contest: res.data,
        serverNow: res.data.serverNow,
      }),
    );
    return res.data;
  };
};

export const overrideRound1ScoreApi = (
  contestId: string,
  payload: { questionIndex: number; teamName: string; score: number },
) => {
  return async (dispatch: AppDispatch) => {
    const res = await axios.post<Contest>(
      `${baseApi}/contest/admin/${contestId}/round1-score-override`,
      payload,
    );
    dispatch(
      contestSlice.actions.setContestRealtime({
        contest: res.data,
        serverNow: res.data.serverNow,
      }),
    );
    return res.data;
  };
};

export const updateContestSettingsApi = (
  contestId: string,
  settings: Partial<ContestSettings>,
) => {
  return async (dispatch: AppDispatch) => {
    const res = await axios.post<Contest>(
      `${baseApi}/contest/admin/${contestId}/settings`,
      settings,
    );
    dispatch(
      contestSlice.actions.setContestRealtime({
        contest: res.data,
        serverNow: res.data.serverNow,
      }),
    );
    return res.data;
  };
};

export default contestSlice.reducer;
