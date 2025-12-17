import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/middleware/auth';
import { withErrorHandler } from '@/middleware/error';
import { ResponseUtil } from '@/lib/utils';
import type { JWTPayload } from '@/types';

async function handler(request: NextRequest, user: JWTPayload) {
  return NextResponse.json(
    ResponseUtil.success({ email: user.email, roles: user.roles })
  );
}

export const GET = withAuth(withErrorHandler(handler));
