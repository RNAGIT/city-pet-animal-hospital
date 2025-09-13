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

          if (!user.isVerified) {
            throw new Error("Please verify your email before logging in");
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
    async signIn({ user }) {
      const { db } = await connectToDatabase();
      const dbUser = await db.collection("users").findOne({ email: user.email });
      if (!dbUser.isVerified) {
        throw new Error("Please verify your email before logging in");
      }
      return true;
    },
    async jwt({ token, user, trigger }) {
      if (user) {
        token.role = user.role;
        token.id = user.id;
        
        // Update lastLogin when user signs in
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
      }
      return session;
    },
    async redirect({ url, baseUrl }) {
      // If the URL is for admin routes, ensure user is super admin
      if (url.includes("/admin") && !url.includes("/login")) {
        return url.startsWith("/") ? `${baseUrl}${url}` : url;
      }
      
      // For non-admin routes, allow normal navigation
      return url.startsWith("/") ? `${baseUrl}${url}` : url;
    },
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  secret: process.env.NEXTAUTH_SECRET,
  debug: process.env.NODE_ENV === "development",
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };