import { NextRequest, NextResponse } from 'next/server';
import { withAdminAuth } from '@/middleware/auth';
import { withErrorHandler } from '@/middleware/error';
import { ResponseUtil } from '@/lib/utils';
import { EmailService } from '@/lib/email';
import prisma from '@/lib/prisma';
import type { JWTPayload } from '@/types';

async function handler(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const memberId = params.id;

  // Find and update member to add ADMIN role
  const member = await prisma.member.findUnique({
    where: { id: memberId }
  });

  if (!member) {
    return NextResponse.json(
      { success: false, error: 'User not found' },
      { status: 404 }
    );
  }

  // Add ADMIN role if not already present
  const updatedRoles = member.roles.includes('ADMIN') 
    ? member.roles 
    : [...member.roles, 'ADMIN' as const];

  const updatedMember = await prisma.member.update({
    where: { id: memberId },
    data: { roles: { set: updatedRoles } }
  });

  // Send promotion email (async, don't wait)
  EmailService.sendAdminPromotionEmail(
    member.email,
    member.firstName,
    member.lastName
  ).catch(err => console.error('Email send error:', err));

  return NextResponse.json(
    ResponseUtil.success(
      { id: updatedMember.id, email: updatedMember.email, roles: updatedMember.roles },
      `User ${member.email} has been promoted to admin`
    )
  );
}

export const PUT = withAdminAuth(
  withErrorHandler(
    (request: NextRequest, user: JWTPayload) => 
      handler(request, { params: { id: request.url.split('/').pop()! } })
  )
);
