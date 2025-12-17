import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/middleware/auth';
import { withErrorHandler } from '@/middleware/error';
import { ResponseUtil } from '@/lib/utils';
import prisma from '@/lib/prisma';
import type { JWTPayload } from '@/types';

async function handler(
  request: NextRequest,
  user: JWTPayload,
  { params }: { params: { id: string } }
) {
  const roomId = params.id;

  // Get direct room with messages
  const room = await prisma.directRoom.findUnique({
    where: { id: roomId },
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
      messages: {
        include: {
          sender: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true
            }
          }
        },
        orderBy: {
          sentAt: 'asc'
        }
      }
    }
  });

  if (!room) {
    return NextResponse.json(
      { success: false, error: 'Room not found' },
      { status: 404 }
    );
  }

  return NextResponse.json(
    ResponseUtil.success(room)
  );
}

export const GET = withAuth(
  withErrorHandler(
    (request: NextRequest, user: JWTPayload) => 
      handler(request, user, { params: { id: request.url.split('/').pop()! } })
  )
);
