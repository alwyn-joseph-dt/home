// oauthHelper.ts
import CryptoJS from 'crypto-js';
import OAuth from 'oauth-1.0a';
import { BaseURL, APIversion } from "../../utility/config/index";

interface Token {
    key: string;
    secret: string;
}

interface RequestData {
    url: string;
    method: string;
    data?: Record<string, unknown>;
}
export interface AuthOdetails {
    AccessToken: string;
    ConsumerKey: string;
    ConsumerSecret: string;

}


export function getAuthHeader(endpoint: string, method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET', authOdetails: AuthOdetails,) {
    // Debug logging
    console.log('=== OAuth getAuthHeader Debug ===');
    console.log('Endpoint:', endpoint);
    console.log('Method:', method);
    console.log('AuthOdetails:', {
        AccessToken: authOdetails?.AccessToken?.substring(0, 20) + '...',
        ConsumerKey: authOdetails?.ConsumerKey?.substring(0, 50) + '...',
        ConsumerSecret: authOdetails?.ConsumerSecret?.substring(0, 20) + '...'
    });
    
    if (!authOdetails?.ConsumerKey || !authOdetails?.ConsumerSecret || !authOdetails?.AccessToken) {
        console.error('❌ Missing required OAuth credentials:', {
            hasConsumerKey: !!authOdetails?.ConsumerKey,
            hasConsumerSecret: !!authOdetails?.ConsumerSecret,
            hasAccessToken: !!authOdetails?.AccessToken
        });
        return { Authorization: '' };
    }

    // Log the full consumer key for debugging
    console.log('Full ConsumerKey being used:', authOdetails.ConsumerKey);
    console.log('ConsumerKey length:', authOdetails.ConsumerKey.length);
    console.log('ConsumerKey contains colons:', authOdetails.ConsumerKey.includes(':'));

    const oauth = new OAuth({
        consumer: {
            key: authOdetails.ConsumerKey,
            secret: authOdetails.ConsumerSecret,
        },
        signature_method: 'HMAC-SHA1',
        hash_function(baseString: string, key: string): string {
            return CryptoJS.HmacSHA1(baseString, key).toString(CryptoJS.enc.Base64);
        },
    });

    const token: Token = {
        key: authOdetails.AccessToken,
        secret: ""
    };

    const requestData: RequestData = {
        url: `${BaseURL}${APIversion}${endpoint}`,
        method,
        data: {}, // optional, can add body data here
    };
    
    console.log('Request URL:', requestData.url);
    console.log('OAuth consumer key:', oauth.consumer.key);
    console.log('OAuth token key:', token.key);
    
    const oauthData = oauth.authorize(requestData, token);
    const header = oauth.toHeader(oauthData);
    
    console.log('Generated OAuth header:', header);
    console.log('=== End OAuth Debug ===');
    
    return header;
}
