"use client";
import { useSession, signIn, signOut } from "next-auth/react";
import { SessionProvider } from "next-auth/react";

function DebugAuthContent() {
  const { data: session, status } = useSession();

  if (status === "loading") return <p>Loading...</p>;

  return (
    <div style={{ padding: "20px", fontFamily: "monospace" }}>
      <h1>Authentication Debug</h1>
      
      <div style={{ marginBottom: "20px" }}>
        <h2>Session Status: {status}</h2>
        
        {session ? (
          <div>
            <h3>Session Data:</h3>
            <pre style={{ background: "#f0f0f0", padding: "10px", borderRadius: "5px" }}>
              {JSON.stringify(session, null, 2)}
            </pre>
            
            <div style={{ marginTop: "10px" }}>
              <button 
                onClick={() => signOut()}
                style={{ padding: "10px 20px", marginRight: "10px", background: "#ff6b6b", color: "white", border: "none", borderRadius: "5px" }}
              >
                Sign Out
              </button>
              
              {(session.user.role === "admin" || session.user.role === "superAdmin") && (
                <a 
                  href="/admin/dashboard"
                  style={{ padding: "10px 20px", background: "#51cf66", color: "white", textDecoration: "none", borderRadius: "5px", marginLeft: "10px" }}
                >
                  Go to Admin Dashboard
                </a>
              )}
            </div>
          </div>
        ) : (
          <div>
            <p>Not authenticated</p>
            <button 
              onClick={() => signIn()}
              style={{ padding: "10px 20px", background: "#339af0", color: "white", border: "none", borderRadius: "5px" }}
            >
              Sign In
            </button>
          </div>
        )}
      </div>
      
      <div>
        <h3>Environment Info:</h3>
        <ul>
          <li>Current URL: {typeof window !== 'undefined' ? window.location.href : 'N/A'}</li>
          <li>User Agent: {typeof window !== 'undefined' ? navigator.userAgent : 'N/A'}</li>
        </ul>
      </div>
    </div>
  );
}

export default function DebugAuthPage() {
  return (
    <SessionProvider>
      <DebugAuthContent />
    </SessionProvider>
  );
}
