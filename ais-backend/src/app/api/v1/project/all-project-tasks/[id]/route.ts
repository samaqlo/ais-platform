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

  // Get all tasks for the project
  const tasks = await prisma.task.findMany({
    where: { projectId },
    orderBy: {
      createdAt: 'desc'
    }
  });

  return NextResponse.json(
    ResponseUtil.success(tasks)
  );
}

export const GET = withAuth(
  withErrorHandler(
    (request: NextRequest, user: JWTPayload) => 
      handler(request, user, { params: { id: request.url.split('/').pop()! } })
  )
);
