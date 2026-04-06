import * as client from "openid-client";
import { randomBytes, createHash } from "crypto";
import { config } from "../config/index.js";

let oidcConfig: client.Configuration;

export interface GoogleClaims {
  sub: string;
  email: string;
  name: string;
  picture: string;
}

export interface OAuthState {
  state: string;
  codeVerifier: string;
}

export async function initGoogleOAuth(): Promise<void> {
  oidcConfig = await client.discovery(
    new URL("https://accounts.google.com"),
    config.google.clientId,
    config.google.clientSecret
  );
}

export function generateAuthUrl(): { url: string; oauthState: OAuthState } {
  const state = randomBytes(32).toString("base64url");
  const codeVerifier = randomBytes(32).toString("base64url");
  const codeChallenge = createHash("sha256")
    .update(codeVerifier)
    .digest("base64url");

  const parameters: Record<string, string> = {
    redirect_uri: config.google.redirectUrl,
    scope: "openid profile email",
    state,
    code_challenge: codeChallenge,
    code_challenge_method: "S256",
    prompt: "consent",
    access_type: "offline",
  };

  const redirectTo = client.buildAuthorizationUrl(oidcConfig, parameters);

  return {
    url: redirectTo.href,
    oauthState: { state, codeVerifier },
  };
}

export async function exchangeAndVerify(
  callbackUrl: URL,
  expectedState: string,
  codeVerifier: string
): Promise<GoogleClaims> {
  const tokens = await client.authorizationCodeGrant(oidcConfig, callbackUrl, {
    pkceCodeVerifier: codeVerifier,
    expectedState,
    idTokenExpected: true,
  });

  const claims = tokens.claims();
  if (!claims) {
    throw new Error("No ID token claims received");
  }

  return {
    sub: claims.sub,
    email: claims.email as string,
    name: claims.name as string,
    picture: claims.picture as string,
  };
}
