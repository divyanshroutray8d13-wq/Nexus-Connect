import { Strategy as JwtStrategy, ExtractJwt } from 'passport-jwt';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as GitHubStrategy } from 'passport-github2';
import User from '../models/User.js';

export const configurePassport = (passport) => {
  // ─── JWT Strategy ─────────────────────────────────────────────────────────
  passport.use(
    new JwtStrategy(
      {
        jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
        secretOrKey: process.env.JWT_ACCESS_SECRET || 'dev_access_secret',
      },
      async (payload, done) => {
        try {
          const user = await User.findById(payload.sub).select('-password -otpHash -refreshTokens');
          if (!user) return done(null, false);
          if (!user.isActive) return done(null, false);
          return done(null, user);
        } catch (err) {
          return done(err, false);
        }
      }
    )
  );

  // ─── Google OAuth Strategy ────────────────────────────────────────────────
  if (process.env.GOOGLE_CLIENT_ID) {
    passport.use(
      new GoogleStrategy(
        {
          clientID: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          callbackURL: process.env.GOOGLE_CALLBACK_URL,
          scope: ['profile', 'email'],
        },
        async (accessToken, refreshToken, profile, done) => {
          try {
            let user = await User.findOne({ 'oauth.googleId': profile.id });

            if (!user) {
              // Check if email already registered
              const email = profile.emails?.[0]?.value;
              user = await User.findOne({ email });

              if (user) {
                // Link Google account to existing user
                user.oauth = { ...user.oauth, googleId: profile.id };
                user.isEmailVerified = true;
                await user.save();
              } else {
                // Create new user
                user = await User.create({
                  fullName: profile.displayName,
                  email,
                  avatar: profile.photos?.[0]?.value,
                  oauth: { googleId: profile.id },
                  isEmailVerified: true,
                  isActive: true,
                });
              }
            }

            return done(null, user);
          } catch (err) {
            return done(err, false);
          }
        }
      )
    );
  }

  // ─── GitHub OAuth Strategy ────────────────────────────────────────────────
  if (process.env.GITHUB_CLIENT_ID) {
    passport.use(
      new GitHubStrategy(
        {
          clientID: process.env.GITHUB_CLIENT_ID,
          clientSecret: process.env.GITHUB_CLIENT_SECRET,
          callbackURL: process.env.GITHUB_CALLBACK_URL,
          scope: ['user:email'],
        },
        async (accessToken, refreshToken, profile, done) => {
          try {
            let user = await User.findOne({ 'oauth.githubId': profile.id });

            if (!user) {
              const email = profile.emails?.[0]?.value;
              // GitHub sometimes doesn't provide email — use a fallback
              const resolvedEmail = email || profile.username + '@github.nexus.local';

              user = await User.findOne({ email: resolvedEmail });

              if (user) {
                user.oauth = { ...user.oauth, githubId: profile.id };
                user.isEmailVerified = true;
                await user.save();
              } else {
                user = await User.create({
                  fullName: profile.displayName || profile.username || 'GitHub User',
                  email: resolvedEmail,
                  avatar: profile.photos?.[0]?.value,
                  oauth: { githubId: profile.id },
                  isEmailVerified: true,
                  isActive: true,
                });
              }
            }

            return done(null, user);
          } catch (err) {
            return done(err, false);
          }
        }
      )
    );
  }
};
