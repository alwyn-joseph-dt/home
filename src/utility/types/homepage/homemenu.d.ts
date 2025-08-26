export interface HomeMenu {
  label: string;
  value: string;
  navigate: string
}
export interface CountryResponse {
  Context: {
    StatusCode: number;
    TrackingId: string;
    Message: string;
    TransactionId: string;
  },
  Response: {
    Countries: []
  }
}
export interface ErrorResponse {
  Context: {
    StatusCode: number;
    TrackingId: string;
    Message: string;
    TransactionId: string;
  };
}