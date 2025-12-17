import { NextRequest, NextResponse } from 'next/server';
import { ProjectUpdateSchema } from '@/types';
import { withAdminAuth } from '@/middleware/auth';
import { withErrorHandler } from '@/middleware/error';
import { ResponseUtil } from '@/lib/utils';
import prisma from '@/lib/prisma';
import type { JWTPayload } from '@/types';

async function handler(request: NextRequest, user: JWTPayload) {
  const body = await request.json();
  
  // Validate input
  const validatedData = ProjectUpdateSchema.parse(body);

  // Update project
  const project = await prisma.project.update({
    where: { id: validatedData.id },
    data: {
      ...(validatedData.name && { name: validatedData.name }),
      ...(validatedData.description !== undefined && { description: validatedData.description }),
      ...(validatedData.status && { status: validatedData.status }),
      ...(validatedData.priority && { priority: validatedData.priority }),
      ...(validatedData.startDate && { startDate: new Date(validatedData.startDate) }),
      ...(validatedData.endDate && { endDate: new Date(validatedData.endDate) })
    },
    include: {
      owner: {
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
    ResponseUtil.success(project, `Project ${project.id} has been modified`)
  );
}

export const PUT = withAdminAuth(withErrorHandler(handler));
