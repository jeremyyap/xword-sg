import React from "react";
import ReactDOM from "react-dom/client";
import { Auth0Provider } from "@auth0/auth0-react";
import AppContainer from "./AppContainer";
import { AUTH0_AUDIENCE, AUTH0_CLIENT_ID, AUTH0_DOMAIN } from "./config";
import {
  LOGIN_CHECK_DAYS,
  LOGIN_COOKIE_DOMAIN,
  joinSharedLogin,
} from "./sharedLogin";
import { whenOpened } from "./whenOpened";
import "@fontsource-variable/space-grotesk";
import "@jeremyyap/shared/web/DailySwitch.css";
import "./index.css";

joinSharedLogin(AUTH0_CLIENT_ID);

whenOpened(() => {
  ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
      <Auth0Provider
        domain={AUTH0_DOMAIN}
        clientId={AUTH0_CLIENT_ID}
        cookieDomain={LOGIN_COOKIE_DOMAIN}
        sessionCheckExpiryDays={LOGIN_CHECK_DAYS}
        authorizationParams={{
          audience: AUTH0_AUDIENCE,
          redirect_uri: window.location.origin,
        }}
      >
        <AppContainer />
      </Auth0Provider>
    </React.StrictMode>,
  );
});
