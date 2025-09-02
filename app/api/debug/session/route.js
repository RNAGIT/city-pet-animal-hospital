import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]/route';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    return NextResponse.json({
      success: true,
      session: session,
      user: session?.user,
      hasSession: !!session,
      userRole: session?.user?.role,
      isAdmin: session?.user?.role === 'admin'
    });
  } catch (error) {
    console.error('Debug session error:', error);
    return NextResponse.json({
      success: false,
      error: error.message,
      session: null
    });
  }
}
