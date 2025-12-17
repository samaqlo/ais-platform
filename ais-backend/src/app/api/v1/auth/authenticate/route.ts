import { NextRequest, NextResponse } from 'next/server';
import { LoginSchema } from '@/types';
import { JWTUtil, PasswordUtil, ResponseUtil } from '@/lib/utils';
import { withErrorHandler } from '@/middleware/error';
import prisma from '@/lib/prisma';

async function handler(request: NextRequest) {
  const body = await request.json();
  
  // Validate input
  const validatedData = LoginSchema.parse(body);

  // Find user by email
  const member = await prisma.member.findUnique({
    where: { email: validatedData.email }
  });

  if (!member) {
    return NextResponse.json(
      { success: false, error: 'Invalid credentials' },
      { status: 401 }
    );
  }

  // Check if account is active
  if (member.status !== 'ACTIVE') {
    return NextResponse.json(
      { success: false, error: 'Account is not activated. Please wait for admin approval.' },
      { status: 403 }
    );
  }

  // Verify password
  const isPasswordValid = await PasswordUtil.comparePassword(
    validatedData.password,
    member.password
  );

  if (!isPasswordValid) {
    return NextResponse.json(
      { success: false, error: 'Invalid credentials' },
      { status: 401 }
    );
  }

  // Generate JWT token
  const token = JWTUtil.generateToken(member.email, member.roles);

  return NextResponse.json(
    ResponseUtil.success({ token }, 'Login successful')
  );
}

export const POST = withErrorHandler(handler);
