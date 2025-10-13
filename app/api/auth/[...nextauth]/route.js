import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { MongoDBAdapter } from "@next-auth/mongodb-adapter";
import { connectToDatabase } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import bcrypt from "bcryptjs";

export const authOptions = {
  adapter: MongoDBAdapter(connectToDatabase().then(({ client }) => client).catch((err) => {
    console.error("MongoDBAdapter connection error:", err);
    throw err;
  })),
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        try {
          if (!credentials?.email || !credentials?.password) {
            throw new Error("Email and password are required");
          }

          const { db } = await connectToDatabase();
          const user = await db.collection("users").findOne({ email: credentials.email });

          if (!user) {
            throw new Error("No user found with this email");
          }


          const isValid = await bcrypt.compare(credentials.password, user.password);
          if (!isValid) {
            throw new Error("Invalid password");
          }

          return {
            id: user._id.toString(),
            email: user.email,
            name: user.name,
            role: user.role || "user",
          };
        } catch (error) {
          console.error("Authorize error:", error.message);
          if (error.name === "MongoServerError" && error.code === 8000) {
            throw new Error("Database authentication failed. Please contact support.");
          }
          throw new Error(error.message);
        }
      },
    }),
  ],
  callbacks: {

    async jwt({ token, user, trigger, session }) {
      console.log("JWT Callback:", {
        hasUser: !!user,
        hasToken: !!token,
        trigger,
        userRole: user?.role,
        tokenRole: token?.role,
        tokenKeys: token ? Object.keys(token) : []
      });
      
      if (user) {
        // This is a sign-in, populate the token
        token.role = user.role;
        token.id = user.id;
        token.email = user.email;
        token.name = user.name;
        
        console.log("JWT - Setting token data from user:", {
          role: token.role,
          email: token.email,
          id: token.id
        });
        
        // Update lastLogin only when user signs in
        if (trigger === "signIn") {
          try {
            const { db } = await connectToDatabase();
            const result = await db.collection("users").updateOne(
              { _id: new ObjectId(user.id) },
              { $set: { lastLogin: new Date() } }
            );
            console.log(`Updated lastLogin for user ${user.email}:`, result);
          } catch (error) {
            console.error("Error updating lastLogin:", error);
          }
        }
      }
      
      // Ensure role is always present in token (in case it gets lost)
      if (!token.role && token.email) {
        try {
          const { db } = await connectToDatabase();
          const user = await db.collection("users").findOne({ email: token.email });
          if (user) {
            token.role = user.role || "user";
            token.id = user._id.toString();
            console.log("JWT - Refreshed token role from DB:", token.role);
          }
        } catch (error) {
          console.error("Error refreshing token role:", error);
        }
      }
      
      console.log("JWT - Final token before return:", {
        role: token.role,
        email: token.email,
        id: token.id,
        sub: token.sub,
        iat: token.iat,
        exp: token.exp
      });
      
      return token;
    },
    async session({ session, token }) {
      console.log("Session Callback:", {
        hasSession: !!session,
        hasToken: !!token,
        tokenRole: token?.role,
        tokenEmail: token?.email,
        sessionUserRole: session?.user?.role,
        tokenKeys: token ? Object.keys(token) : [],
        sessionKeys: session?.user ? Object.keys(session.user) : []
      });
      
      if (token) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.email = token.email;
        session.user.name = token.name;
        
        console.log("Session - Updated session user:", {
          role: session.user.role,
          email: session.user.email,
          id: session.user.id
        });
        // Also update lastLogin on session refresh
        if (token.id) {
          try {
            const { db } = await connectToDatabase();
            await db.collection("users").updateOne(
              { _id: new ObjectId(token.id) },
              { $set: { lastLogin: new Date() } }
            );
          } catch (error) {
            console.error("Error updating lastLogin on session refresh:", error);
          }
        }
      } else {
        console.warn("Session callback called without token!");
      }
      
      return session;
    },
    async redirect({ url, baseUrl }) {
      console.log("[NextAuth Redirect]", { url, baseUrl });
      
      // Just ensure the URL is safe and absolute
      if (url.startsWith("/")) {
        return `${baseUrl}${url}`;
      }
      
      if (url.startsWith(baseUrl)) {
        return url;
      }
      
      return baseUrl;
    },
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
    updateAge: 24 * 60 * 60, // 24 hours
  },
  cookies: {
    sessionToken: {
      name: `next-auth.session-token`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production'
      }
    },
    callbackUrl: {
      name: `next-auth.callback-url`,
      options: {
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production'
      }
    },
    csrfToken: {
      name: `next-auth.csrf-token`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production'
      }
    }
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  secret: process.env.NEXTAUTH_SECRET,
  jwt: {
    secret: process.env.NEXTAUTH_JWT_SECRET || process.env.NEXTAUTH_SECRET,
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  debug: process.env.NODE_ENV === "development",
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };