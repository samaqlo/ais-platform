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

  // Get all projects where user is a participant
  const participations = await prisma.projectParticipant.findMany({
    where: { memberId: member.id },
    include: {
      project: {
        include: {
          owner: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true
            }
          },
          _count: {
            select: {
              participants: true,
              tasks: true
            }
          }
        }
      }
    }
  });

  const projects = participations.map(p => ({
    ...p.project,
    participantCount: p.project._count.participants,
    taskCount: p.project._count.tasks
  }));

  return NextResponse.json(
    ResponseUtil.success(projects)
  );
}

export const GET = withAuth(withErrorHandler(handler));
