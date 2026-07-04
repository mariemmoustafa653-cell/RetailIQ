import { create } from 'zustand';

export const FEATURE_FLAGS = {
  ENABLE_WHAT_IF_V2: 'enable_what_if_v2',
  BETA_FORECAST_MODELS: 'beta_forecast_models',
  NEW_AI_ASSISTANT_UI: 'new_ai_assistant_ui',
} as const;

export type FeatureFlag = typeof FEATURE_FLAGS[keyof typeof FEATURE_FLAGS];

interface FeatureFlagState {
  flags: Record<FeatureFlag, boolean>;
  setFlag: (flag: FeatureFlag, value: boolean) => void;
  isFeatureEnabled: (flag: FeatureFlag) => boolean;
}

export const useFeatureFlags = create<FeatureFlagState>((set, get) => ({
  flags: {
    [FEATURE_FLAGS.ENABLE_WHAT_IF_V2]: true,
    [FEATURE_FLAGS.BETA_FORECAST_MODELS]: false,
    [FEATURE_FLAGS.NEW_AI_ASSISTANT_UI]: true,
  },
  setFlag: (flag, value) => set((state) => ({ flags: { ...state.flags, [flag]: value } })),
  isFeatureEnabled: (flag) => get().flags[flag],
}));
