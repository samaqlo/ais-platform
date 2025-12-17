import { NextRequest, NextResponse } from 'next/server';
import { JWTUtil } from '@/lib/utils';
import type { JWTPayload } from '@/types';

export interface AuthenticatedRequest extends NextRequest {
  user?: JWTPayload;
}

/**
 * Middleware to verify JWT token and attach user to request
 */
export async function authMiddleware(
  request: NextRequest,
  requiredRoles: string[] = []
): Promise<{ user: JWTPayload } | NextResponse> {
  try {
    const authHeader = request.headers.get('authorization');
    const token = JWTUtil.extractTokenFromHeader(authHeader);

    if (!token) {
      return NextResponse.json(
        { success: false, error: 'Authentication token is required' },
        { status: 401 }
      );
    }

    const user = JWTUtil.verifyToken(token);

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Invalid or expired token' },
        { status: 401 }
      );
    }

    // Check if user has required roles
    if (requiredRoles.length > 0) {
      const hasRequiredRole = requiredRoles.some(role => user.roles.includes(role));
      
      if (!hasRequiredRole) {
        return NextResponse.json(
          { success: false, error: 'Insufficient permissions' },
          { status: 403 }
        );
      }
    }

    return { user };
  } catch (error) {
    console.error('Auth middleware error:', error);
    return NextResponse.json(
      { success: false, error: 'Authentication failed' },
      { status: 401 }
    );
  }
}

/**
 * Wrapper for API routes that require authentication
 */
export function withAuth(
  handler: (request: NextRequest, user: JWTPayload) => Promise<NextResponse>,
  requiredRoles: string[] = []
) {
  return async (request: NextRequest) => {
    const authResult = await authMiddleware(request, requiredRoles);
    
    if (authResult instanceof NextResponse) {
      return authResult;
    }

    return handler(request, authResult.user);
  };
}

/**
 * Admin-only authentication wrapper
 */
export function withAdminAuth(
  handler: (request: NextRequest, user: JWTPayload) => Promise<NextResponse>
) {
  return withAuth(handler, ['ADMIN']);
}
