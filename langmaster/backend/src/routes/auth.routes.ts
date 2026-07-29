import { Router } from "express";
import rateLimit from "express-rate-limit";
import * as authController from "../controllers/auth.controller";
import { oauthProviders } from "../config/auth";

const router = Router();

// Real rate limiting on auth endpoints to slow down credential stuffing / brute force.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many attempts, please try again later." },
});

router.post("/register", authLimiter, wrap(authController.register));
router.post("/login", authLimiter, wrap(authController.login));
router.post("/refresh", wrap(authController.refresh));
router.post("/logout", wrap(authController.logout));

// Real routes, but they honestly report when OAuth credentials haven't been
// configured yet, instead of pretending social login works.
router.get("/google", (req, res) => {
  if (!oauthProviders.google.isConfigured) {
    return res.status(501).json({
      error: "Google login is not configured. Set GOOGLE_CLIENT_ID/SECRET in backend/.env.",
    });
  }
  const params = new URLSearchParams({
    client_id: oauthProviders.google.clientId!,
    redirect_uri: `${req.protocol}://${req.get("host")}/api/auth/google/callback`,
    response_type: "code",
    scope: "openid email profile",
  });
  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
});

router.get("/github", (req, res) => {
  if (!oauthProviders.github.isConfigured) {
    return res.status(501).json({
      error: "GitHub login is not configured. Set GITHUB_CLIENT_ID/SECRET in backend/.env.",
    });
  }
  const params = new URLSearchParams({
    client_id: oauthProviders.github.clientId!,
    redirect_uri: `${req.protocol}://${req.get("host")}/api/auth/github/callback`,
    scope: "read:user user:email",
  });
  res.redirect(`https://github.com/login/oauth/authorize?${params}`);
});

// Small helper so async controller functions don't need try/catch boilerplate —
// errors are forwarded to the centralized error handler.
function wrap(fn: (req: any, res: any) => Promise<any>) {
  return (req: any, res: any, next: any) => fn(req, res).catch(next);
}

export default router;
