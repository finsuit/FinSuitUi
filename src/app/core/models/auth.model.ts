export interface LoginRequest {
  userName: string;
  password: string;
}

export interface LoginResponse {
  token:    string;
  userName: string;
  employee: string;
  group:    string;
  branch:   string;
  expires:  string;
}
