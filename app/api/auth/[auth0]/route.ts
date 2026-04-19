import { handleAuth, handleLogin, handleLogout } from "@auth0/nextjs-auth0";

const handler = handleAuth({
  login: handleLogin({
    authorizationParams: {
      scope: "openid profile email",
    },
    returnTo: "/dashboard",
  }),
  logout: handleLogout({
    returnTo: "/",
  }),
});

export const GET = handler;
export const POST = handler;
