import { combineReducers, configureStore } from "@reduxjs/toolkit";
import { persistReducer, persistStore } from "redux-persist";
import storage from "redux-persist/lib/storage";
import { musafirOfferApi } from "./musafirOfferAPi";
import { musafirTravelPolicyApi } from "./musafirTravelPolicyApi";
import { musafirFlightLookupApi } from "./musafirFlightLookupApi";
import { loginSlice } from "./slice/LoginSlice";
import { policyConstraintSearchReducerApi } from "./slice/PolicyConstraintSearchSlice";
import { flightAutoSearchgqlReducerApi } from "./slice/AirportAutoCompletegqlSlice";
import { musafirHomePageApi } from "./musafirHomePageApi";
import { tripReducerApi } from "./slice/AutoCompleteTripSearch";


const appReducer = combineReducers({
  [musafirOfferApi.reducerPath]: musafirOfferApi.reducer,
  [musafirTravelPolicyApi.reducerPath]: musafirTravelPolicyApi.reducer,
  [musafirFlightLookupApi.reducerPath]: musafirFlightLookupApi.reducer,
  [flightAutoSearchgqlReducerApi.reducerPath]: flightAutoSearchgqlReducerApi.reducer,
  [policyConstraintSearchReducerApi.reducerPath]: policyConstraintSearchReducerApi.reducer,
    [musafirHomePageApi.reducerPath]: musafirHomePageApi.reducer,
      [tripReducerApi.reducerPath]: tripReducerApi.reducer,
  loginSlice: loginSlice.reducer,
});

const persistConfig = {
  key: "root",
  storage,
  whitelist: [
    "loginSlice",
  ],
};

const rootReducer = (state: ReturnType<typeof appReducer> | undefined, action: { type: string }) => {
  if (action.type === "RESET_STATE") {
    state = undefined;
  }
  return appReducer(state, action);
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  devTools: true,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false }).concat(
      musafirOfferApi.middleware,
      musafirTravelPolicyApi.middleware,
      musafirFlightLookupApi.middleware,
      flightAutoSearchgqlReducerApi.middleware,
      policyConstraintSearchReducerApi.middleware,
           musafirHomePageApi.middleware,
           tripReducerApi.middleware,
    ),
});

export const persistor = persistStore(store);
export type AppDispatch = typeof store.dispatch;
export type RootState = ReturnType<typeof store.getState>;
