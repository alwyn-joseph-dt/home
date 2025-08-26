

import { createApi } from '@reduxjs/toolkit/query/react';
import { gql } from '@apollo/client';
import AirportAutoCompletegqlApiclient from '../AirportAutoCompletegqlApiclient'; 

// Define the GraphQL query
const AUTO_COMPLETE_GRAPH_QUERY = gql`
  query AutoCompleteGraph($text: String!) {
    AutoCompleteGraph(
      Request: {
        Context: {
          UserAgent: "isfudsvcjdvxjc"
          TrackingId: "siyagsdua"
          TransactionId: "sjhudwsbdx"
          CountryCode: "IN"
          IpAddress: "190.0.0.1"
        }
        Request: {
          Text: $text
          Language: "en"
          AirportsSize: 100
          CitiesSize: 100
          CountriesSize: 100
        }
      }
    ) {
      Context {
        StatusCode
        TrackingId
        Message
        Tte
        TransactionId
      }
      Response {
        Airport {
          Code
          Name
          CityName
          CountryName
        }
        City {
          Code
          Name
          CountryName
        }
        Country {
          Code
          Name
        }
      }
    }
  }
`;

// Create API slice using createApi but call Apollo Client manually
export const flightAutoSearchgqlReducerApi = createApi({
  reducerPath: 'flightAutoSearchgqlReducerApi',
   baseQuery: async ({ query, variables }, { getState }) => {
    const state = getState();
    const authOdetails = state?.loginSlice?.token?.Response?.Auth1dot0;
    try {
      const { data } = await AirportAutoCompletegqlApiclient(authOdetails).query({
       query,
        variables,
      });
      return { data };  // Return data in the format required by RTK Query
    } catch (error) {
      return {
        error: {
          status: 'CUSTOM_GRAPHQL_ERROR',
          message: error.message,
        },
      };
    }
  },
  endpoints: (builder) => ({
    // Define the query for AutoCompleteGraph
    getAutoCompleteGraph: builder.query({
      query: (args) => ({
        query: AUTO_COMPLETE_GRAPH_QUERY,
        variables: { text: args.text }, // Pass dynamic text here
      }),
    }),
  }),
});

// Export the hook for components to use
export const { useGetAutoCompleteGraphQuery, useLazyGetAutoCompleteGraphQuery } = flightAutoSearchgqlReducerApi;
