import { NextRequest, NextResponse } from 'next/server';
import { GroupRoomSchema } from '@/types';
import { withAdminAuth } from '@/middleware/auth';
import { withErrorHandler } from '@/middleware/error';
import { ResponseUtil } from '@/lib/utils';
import prisma from '@/lib/prisma';
import type { JWTPayload } from '@/types';

async function handler(request: NextRequest, user: JWTPayload) {
  const body = await request.json();
  
  // Validate input
  const validatedData = GroupRoomSchema.parse(body);

  // Create group room with members
  const room = await prisma.groupRoom.create({
    data: {
      name: validatedData.name,
      description: validatedData.description,
      members: {
        create: validatedData.memberIds.map(memberId => ({
          memberId
        }))
      }
    },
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
      }
    }
  });

  return NextResponse.json(
    ResponseUtil.success(room, `Group room ${room.name} has been created`)
  );
}

export const POST = withAdminAuth(withErrorHandler(handler));
