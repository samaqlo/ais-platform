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

  // Check if already a participant
  const existingParticipation = await prisma.projectParticipant.findUnique({
    where: {
      projectId_memberId: {
        projectId,
        memberId: member.id
      }
    }
  });

  if (existingParticipation) {
    return NextResponse.json(
      { success: false, error: 'You are already a participant in this project' },
      { status: 400 }
    );
  }

  // Add as participant
  await prisma.projectParticipant.create({
    data: {
      projectId,
      memberId: member.id
    }
  });

  return NextResponse.json(
    ResponseUtil.success(null, 'Thanks for joining this project as a participant')
  );
}

export const PUT = withAuth(
  withErrorHandler(
    (request: NextRequest, user: JWTPayload) => 
      handler(request, user, { params: { id: request.url.split('/').pop()! } })
  )
);
