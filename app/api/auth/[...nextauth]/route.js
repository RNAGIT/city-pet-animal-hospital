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
      if (user) {
        token.role = user.role;
        token.id = user.id;
        token.email = user.email;
        token.name = user.name;
        
        // Update lastLogin only when user signs in (not on token refresh)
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
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.email = token.email;
        session.user.name = token.name;
      }
      return session;
    },
    async redirect({ url, baseUrl, token }) {
      console.log("Redirect callback:", { url, baseUrl, tokenRole: token?.role });
      
      // Ensure baseUrl is correct for the environment
      const correctBaseUrl = process.env.NODE_ENV === 'production' 
        ? 'https://citypet.vercel.app' 
        : baseUrl;
      
      // Always redirect to admin dashboard for admin users after successful sign in
      if (token && (token.role === "admin" || token.role === "superAdmin")) {
        const adminUrl = `${correctBaseUrl}/admin/dashboard`;
        console.log("Redirecting admin to:", adminUrl);
        return adminUrl;
      }
      
      // Handle relative URLs
      if (url.startsWith("/")) {
        return `${correctBaseUrl}${url}`;
      }
      
      // Handle absolute URLs on the same domain
      if (url.startsWith(baseUrl) || url.startsWith(correctBaseUrl)) {
        return url;
      }
      
      // Default fallback to home page
      return correctBaseUrl;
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