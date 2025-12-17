import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/middleware/auth';
import { withErrorHandler } from '@/middleware/error';
import { ResponseUtil } from '@/lib/utils';
import prisma from '@/lib/prisma';
import type { JWTPayload } from '@/types';

async function handler(request: NextRequest, user: JWTPayload) {
  // Get all projects with their details
  const projects = await prisma.project.findMany({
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
    },
    orderBy: {
      createdAt: 'desc'
    }
  });

  const projectsWithCounts = projects.map(p => ({
    ...p,
    participantCount: p._count.participants,
    taskCount: p._count.tasks
  }));

  return NextResponse.json(
    ResponseUtil.success(projectsWithCounts)
  );
}

export const GET = withAuth(withErrorHandler(handler));
