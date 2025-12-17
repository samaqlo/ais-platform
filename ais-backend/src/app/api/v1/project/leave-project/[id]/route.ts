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
  const projectId = params.id;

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

  // Check if user is a participant
  const participation = await prisma.projectParticipant.findUnique({
    where: {
      projectId_memberId: {
        projectId,
        memberId: member.id
      }
    }
  });

  if (!participation) {
    return NextResponse.json(
      { success: false, error: 'You are not a participant in this project' },
      { status: 400 }
    );
  }

  // Remove participation
  await prisma.projectParticipant.delete({
    where: {
      id: participation.id
    }
  });

  return NextResponse.json(
    ResponseUtil.success(null, 'You just left this project')
  );
}

export const DELETE = withAuth(
  withErrorHandler(
    (request: NextRequest, user: JWTPayload) => 
      handler(request, user, { params: { id: request.url.split('/').pop()! } })
  )
);
