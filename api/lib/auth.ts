import { auth } from '@clerk/nextjs/server';
import { NextRequest } from 'next/server';

export async function getAuthUserId(request?: NextRequest): Promise<string | null> {
  try {
    if (process.env.CLERK_SECRET_KEY) {
      const { userId } = await auth();
      if (userId) return userId;
    }
  } catch (err) {
    // Clerk auth error or missing secret key in development
  }

  // Development & Guest mode fallback: allow x-user-id header
  if (request) {
    const customUserId =
      request.headers.get('x-user-id') ||
      request.headers.get('authorization')?.replace('Bearer ', '');
    if (customUserId) return customUserId;
  }

  // If in development or demo mode, provide a default guest student ID
  if (process.env.NODE_ENV !== 'production') {
    return 'guest_student';
  }

  return null;
}
