import jwt from "jsonwebtoken";
import { randomBytes } from "crypto";
import type { Response } from "express";
import { config } from "../config/index.js";

const ACCESS_TOKEN_DURATION = "15m";
const REFRESH_TOKEN_DURATION = "7d";
const ACCESS_TOKEN_MAX_AGE = 15 * 60 * 1000;
const REFRESH_TOKEN_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

export function generateAccessToken(
  userId: string,
  email: string
): string {
  return jwt.sign(
    { sub: userId, email, type: "access" },
    config.jwtSecret,
    { expiresIn: ACCESS_TOKEN_DURATION }
  );
}

export function generateRefreshToken(userId: string): string {
  return jwt.sign(
    { sub: userId, type: "refresh" },
    config.jwtSecret,
    { expiresIn: REFRESH_TOKEN_DURATION }
  );
}

export function validateToken(
  token: string,
  expectedType: "access" | "refresh"
): jwt.JwtPayload {
  const decoded = jwt.verify(token, config.jwtSecret) as jwt.JwtPayload;

  if (decoded.type !== expectedType) {
    throw new Error(
      `Invalid token type: expected ${expectedType}, got ${decoded.type}`
    );
  }

  return decoded;
}

export function setAccessTokenCookie(res: Response, token: string): void {
  res.cookie("access_token", token, {
    httpOnly: true,
    secure: config.isProduction,
    sameSite: "lax",
    path: "/api",
    maxAge: ACCESS_TOKEN_MAX_AGE,
  });
}

export function setRefreshTokenCookie(res: Response, token: string): void {
  res.cookie("refresh_token", token, {
    httpOnly: true,
    secure: config.isProduction,
    sameSite: "strict",
    path: "/api/auth/refresh",
    maxAge: REFRESH_TOKEN_MAX_AGE,
  });
}

export function setCSRFCookie(res: Response): void {
  const csrfToken = randomBytes(32).toString("base64url");
  res.cookie("csrf_token", csrfToken, {
    httpOnly: false,
    secure: config.isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: REFRESH_TOKEN_MAX_AGE,
  });
}

export function clearAuthCookies(res: Response): void {
  res.clearCookie("access_token", { path: "/api" });
  res.clearCookie("refresh_token", { path: "/api/auth/refresh" });
  res.clearCookie("csrf_token", { path: "/" });
}
