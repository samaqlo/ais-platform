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

  // Find and update member
  const member = await prisma.member.update({
    where: { id: memberId },
    data: { status: 'ACTIVE' }
  });

  // Send activation email (async, don't wait)
  EmailService.sendActivationEmail(
    member.email,
    member.firstName,
    member.lastName
  ).catch(err => console.error('Email send error:', err));

  return NextResponse.json(
    ResponseUtil.success(
      { email: member.email },
      `User ${member.email} account has been activated`
    )
  );
}

export const PUT = withAdminAuth(
  withErrorHandler(
    (request: NextRequest, user: JWTPayload) => 
      handler(request, { params: { id: request.url.split('/').pop()! } })
  )
);
