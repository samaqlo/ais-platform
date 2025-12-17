import { NextRequest, NextResponse } from 'next/server';
import { withAdminAuth } from '@/middleware/auth';
import { withErrorHandler } from '@/middleware/error';
import { ResponseUtil } from '@/lib/utils';
import prisma from '@/lib/prisma';
import type { JWTPayload } from '@/types';

async function handler(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const projectId = params.id;

  // Delete project (cascade will handle participants and tasks)
  await prisma.project.delete({
    where: { id: projectId }
  });

  return NextResponse.json(
    ResponseUtil.success(null, 'Admin deleted this project')
  );
}

export const DELETE = withAdminAuth(
  withErrorHandler(
    (request: NextRequest, user: JWTPayload) => 
      handler(request, { params: { id: request.url.split('/').pop()! } })
  )
);
