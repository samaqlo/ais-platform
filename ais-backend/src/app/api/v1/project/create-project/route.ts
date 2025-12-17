import { NextRequest, NextResponse } from 'next/server';
import { ProjectCreationSchema } from '@/types';
import { withAdminAuth } from '@/middleware/auth';
import { withErrorHandler } from '@/middleware/error';
import { ResponseUtil } from '@/lib/utils';
import prisma from '@/lib/prisma';
import type { JWTPayload } from '@/types';

async function handler(request: NextRequest, user: JWTPayload) {
  const body = await request.json();
  
  // Validate input
  const validatedData = ProjectCreationSchema.parse(body);

  // Get the current user (owner)
  const owner = await prisma.member.findUnique({
    where: { email: user.email }
  });

  if (!owner) {
    return NextResponse.json(
      { success: false, error: 'User not found' },
      { status: 404 }
    );
  }

  // Create project
  const project = await prisma.project.create({
    data: {
      name: validatedData.name,
      description: validatedData.description,
      status: validatedData.status,
      priority: validatedData.priority,
      startDate: validatedData.startDate ? new Date(validatedData.startDate) : null,
      endDate: validatedData.endDate ? new Date(validatedData.endDate) : null,
      ownerId: owner.id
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
    ResponseUtil.success(project, 'Project has been created')
  );
}

export const POST = withAdminAuth(withErrorHandler(handler));
