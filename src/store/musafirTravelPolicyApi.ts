/* eslint-disable @typescript-eslint/no-explicit-any */
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { APIversion, BaseURL } from "../utility/config";
import { getAuthHeader } from "../utility/config/oAuth";

// Simple type definitions for the required functions
interface GetRulesByConstraintIdPayload {
  PolicyConstraintId: string;
}

interface GetRulesByConstraintIdResponse {
  Response: any;
}

export const musafirTravelPolicyApi = createApi({
  reducerPath: "musafirTravelPolicyApi",
  baseQuery: fetchBaseQuery({
    baseUrl: `${BaseURL}${APIversion}`,
    /**
     * Prepares the headers for the API requests by checking if the loginSlice
     * contains a valid access token and adding it to the headers if it does.
     * Also sets the Content-Type to application/json.
     * @param {Headers} headers - The headers to be modified.
     * @param {{ getState: () => any }} api - The api object.
     * @returns {Headers} The modified headers.
     */
    prepareHeaders: (headers) => {
      // Set content type
      headers.set("Content-Type", "application/json");
      return headers;
    },
  }),

  /**
   * Defines the endpoints for the Musafir Travel Policy API.
   * Only includes the functions required by the offer module.
   *
   * @param {import("@reduxjs/toolkit/query/react").MutationBuilder} builder - The builder for creating mutations.
   * @returns {Record<string, import("@reduxjs/toolkit/query/react").MutationDefinition<any, any, any>>} The object containing defined endpoints.
   */

  endpoints: (builder) => ({
    getAllUserSegments: builder.mutation({
      /**
       * Get All User Segments.
       *
       * @param {object} patch - The data to be sent in the request body.
       * @returns {import("@reduxjs/toolkit/query/react").QueryDefinition<any, any, any>} The query definition.
       */
      async queryFn(_patch, { getState }: any, _extraOptions, fetchWithBQ) {
        const authOdetails = getState()?.loginSlice?.token?.Response?.Auth1dot0;
        const authToken = getAuthHeader('platformsearch/usersegment/getall', 'POST', authOdetails,);
        const payload = {
          UserAgent: "Mozilla/5.0",
          TrackingId: "de2ade5e6a0b4c75b44ab079f4f0b0cb",
          TransactionId: "019473a9-5977-761b-b608-11ab070f281a",
          IpAddress: "192.168.1.1",
          CountryCode: "IN",
        };
        const response = await fetchWithBQ({
          url: `platformsearch/usersegment/getall`,
          method: "POST",
          body: payload,
          headers: {
            "Authorization": authToken?.Authorization,
          },
        });
        return response;
      },
    }),

    getrulesbyconstraintid: builder.mutation<any, GetRulesByConstraintIdPayload>({
      /**
       * Get Rules by Constraint Id.
       *
       * @param {object} id - The PolicyConstraintId to be sent in the request body.
       * @returns {import("@reduxjs/toolkit/query/react").QueryDefinition<any, any, any>} The query definition.
       *
       */
      async queryFn(patch, { getState }: any, _extraOptions, fetchWithBQ) {
        const authOdetails = getState()?.loginSlice?.token?.Response?.Auth1dot0;
        const authToken = getAuthHeader('policyconstraint/getrulesbyconstraintid', 'POST', authOdetails,);
        const payload = {
          Context: {
            UserAgent: "Mozilla/5.0",
            TrackingId: "de2ade5e6a0b4c75b44ab079f4f0b0cb",
            TransactionId: "de2ade5e6a0b4c75b44ab079f4f0b0cb",
            IpAddress: "192.168.1.1",
            CountryCode: "IN",
          },
          Request: {
            PolicyConstraintId: patch,
            Scope: "TravelPolicy",
          },
        };
        const response = await fetchWithBQ({
          url: `policyconstraint/getrulesbyconstraintid`,
          method: "POST",
          body: payload,
          headers: {
            "Authorization": authToken?.Authorization,
          },
        });
        return response;
      },
    }),
  }),
});

export const {
  useGetAllUserSegmentsMutation,
  useGetrulesbyconstraintidMutation,
} = musafirTravelPolicyApi;