import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/middleware/auth';
import { withErrorHandler } from '@/middleware/error';
import { ResponseUtil } from '@/lib/utils';
import prisma from '@/lib/prisma';
import type { JWTPayload } from '@/types';

async function handler(request: NextRequest, user: JWTPayload) {
  // Get all direct rooms
  const rooms = await prisma.directRoom.findMany({
    include: {
      participant1: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true
        }
      },
      participant2: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true
        }
      },
      _count: {
        select: {
          messages: true
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });

  return NextResponse.json(
    ResponseUtil.success(rooms)
  );
}

export const GET = withAuth(withErrorHandler(handler));
