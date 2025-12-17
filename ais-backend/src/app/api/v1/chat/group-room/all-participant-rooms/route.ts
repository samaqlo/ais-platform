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

  // Get all group rooms where user is a member
  const memberships = await prisma.groupRoomMember.findMany({
    where: { memberId: member.id },
    include: {
      room: {
        include: {
          members: {
            include: {
              member: {
                select: {
                  id: true,
                  email: true,
                  firstName: true,
                  lastName: true
                }
              }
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
              messages: true,
              members: true
            }
          }
        }
      }
    },
    orderBy: {
      joinedAt: 'desc'
    }
  });

  const rooms = memberships.map(m => m.room);

  return NextResponse.json(
    ResponseUtil.success(rooms)
  );
}

export const GET = withAuth(withErrorHandler(handler));
