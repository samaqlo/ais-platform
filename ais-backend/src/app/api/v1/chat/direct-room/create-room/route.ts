import { NextRequest, NextResponse } from 'next/server';
import { DirectRoomSchema } from '@/types';
import { withAdminAuth } from '@/middleware/auth';
import { withErrorHandler } from '@/middleware/error';
import { ResponseUtil } from '@/lib/utils';
import prisma from '@/lib/prisma';
import type { JWTPayload } from '@/types';

async function handler(request: NextRequest, user: JWTPayload) {
  const body = await request.json();
  
  // Validate input
  const validatedData = DirectRoomSchema.parse(body);

  // Check if room already exists
  const existingRoom = await prisma.directRoom.findUnique({
    where: {
      participant1Id_participant2Id: {
        participant1Id: validatedData.participant1Id,
        participant2Id: validatedData.participant2Id
      }
    }
  });

  if (existingRoom) {
    return NextResponse.json(
      { success: false, error: 'Direct room already exists between these participants' },
      { status: 400 }
    );
  }

  // Create direct room
  const room = await prisma.directRoom.create({
    data: {
      participant1Id: validatedData.participant1Id,
      participant2Id: validatedData.participant2Id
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
      }
    }
  });

  return NextResponse.json(
    ResponseUtil.success(room, `Direct chat room ${room.id} has been created`)
  );
}

export const POST = withAdminAuth(withErrorHandler(handler));
