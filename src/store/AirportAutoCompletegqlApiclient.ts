import { ApolloClient, InMemoryCache } from '@apollo/client';
import { BaseURL, APIversion } from "../utility/config";
import { getAuthHeader } from '../utility/config/oAuth';
import type { AuthOdetails } from '../utility/config/oAuth';

 const AirportAutoCompletegqlApiclient = (authOdetails: AuthOdetails) => {
const authToken = getAuthHeader('meta/grapghql/search', 'POST', authOdetails);
  const client = new ApolloClient({
    uri: `${BaseURL}${APIversion}meta/grapghql/search`,
    headers: {
      "Authorization": authToken?.Authorization,
    },
    cache: new InMemoryCache(),
  });

  return client;
};
export default AirportAutoCompletegqlApiclient;