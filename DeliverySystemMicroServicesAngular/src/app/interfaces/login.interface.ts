export interface ILogin {
  email: string;
  password: string;
}

export interface ILoginResponse {
  token: string;
  user: {
    email: string;
    name: string;
    phoneNumber?: string;
    role: string;
    isActive: boolean;
  };
  expiration: string;
}

export interface IUserSession {
  email: string;
  token: string;
  role: string;
  name: string;
}
