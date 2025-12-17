import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/middleware/auth';
import { withErrorHandler } from '@/middleware/error';
import { ResponseUtil } from '@/lib/utils';
import prisma from '@/lib/prisma';
import type { JWTPayload } from '@/types';

async function handler(request: NextRequest, user: JWTPayload) {
  // Get current user
  const member = await prisma.member.findUnique({
    where: { email: user.email }
  });

  if (!member) {
    return NextResponse.json(
      { success: false, error: 'User not found' },
      { status: 404 }
    );
  }

  // Get all direct rooms where user is a participant
  const rooms = await prisma.directRoom.findMany({
    where: {
      OR: [
        { participant1Id: member.id },
        { participant2Id: member.id }
      ]
    },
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
        orderBy: {
          sentAt: 'desc'
        },
        take: 1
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
