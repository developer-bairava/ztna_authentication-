import { Router, type Request, type Response } from "express";
import { config } from "../config/index.js";
import {
  generateAuthUrl,
  exchangeAndVerify,
  type OAuthState,
} from "../services/google-oauth.js";
import {
  generateAccessToken,
  generateRefreshToken,
  validateToken,
  setAccessTokenCookie,
  setRefreshTokenCookie,
  setCSRFCookie,
  clearAuthCookies,
} from "../services/jwt.js";
import { findOrCreateByGoogleSub } from "../services/user.js";

const router = Router();

// GET /api/auth/login — Initiate Google OAuth
router.get("/login", (_req: Request, res: Response) => {
  const { url, oauthState } = generateAuthUrl();

  res.cookie("oauth_state", JSON.stringify(oauthState), {
    httpOnly: true,
    secure: config.isProduction,
    sameSite: "lax",
    path: "/api/auth",
    maxAge: 10 * 60 * 1000,
  });

  res.redirect(url);
});

// GET /api/auth/callback — Handle Google redirect
router.get("/callback", async (req: Request, res: Response) => {
  try {
    const errorParam = req.query.error;
    if (errorParam) {
      res.redirect(`${config.frontendUrl}/login?error=${errorParam}`);
      return;
    }

    const stateCookie = req.cookies?.oauth_state;
    if (!stateCookie) {
      res.redirect(`${config.frontendUrl}/login?error=missing_state`);
      return;
    }

    let oauthState: OAuthState;
    try {
      oauthState = JSON.parse(stateCookie);
    } catch {
      res.redirect(`${config.frontendUrl}/login?error=invalid_state`);
      return;
    }

    // Clear oauth_state cookie
    res.clearCookie("oauth_state", { path: "/api/auth" });

    // Build the full callback URL
    const callbackUrl = new URL(
      `${req.protocol}://${req.get("host")}${req.originalUrl}`
    );

    const claims = await exchangeAndVerify(
      callbackUrl,
      oauthState.state,
      oauthState.codeVerifier
    );

    const user = await findOrCreateByGoogleSub(
      claims.sub,
      claims.email,
      claims.name,
      claims.picture
    );

    const accessToken = generateAccessToken(user.id, user.email);
    const refreshToken = generateRefreshToken(user.id);

    setAccessTokenCookie(res, accessToken);
    setRefreshTokenCookie(res, refreshToken);
    setCSRFCookie(res);

    res.redirect(`${config.frontendUrl}/dashboard`);
  } catch (err) {
    console.error("OAuth callback error:", err);
    res.redirect(`${config.frontendUrl}/login?error=auth_failed`);
  }
});

// POST /api/auth/refresh — Rotate tokens
router.post("/refresh", (req: Request, res: Response) => {
  const token = req.cookies?.refresh_token;
  if (!token) {
    res.status(401).json({ error: "no refresh token" });
    return;
  }

  try {
    const claims = validateToken(token, "refresh");

    const accessToken = generateAccessToken(
      claims.sub as string,
      claims.email as string
    );
    const refreshToken = generateRefreshToken(claims.sub as string);

    setAccessTokenCookie(res, accessToken);
    setRefreshTokenCookie(res, refreshToken);

    res.json({ message: "refreshed" });
  } catch {
    res.status(401).json({ error: "invalid refresh token" });
  }
});

// POST /api/auth/logout — Clear session
router.post("/logout", (_req: Request, res: Response) => {
  clearAuthCookies(res);
  res.json({ message: "logged out" });
});

export default router;
