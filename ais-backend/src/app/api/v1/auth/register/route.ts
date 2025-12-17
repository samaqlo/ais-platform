import { NextRequest, NextResponse } from 'next/server';
import { SignUpSchema } from '@/types';
import { PasswordUtil, ValidationUtil, ResponseUtil } from '@/lib/utils';
import { withErrorHandler } from '@/middleware/error';
import { EmailService } from '@/lib/email';
import prisma from '@/lib/prisma';

async function handler(request: NextRequest) {
  const body = await request.json();
  
  // Validate input
  const validatedData = SignUpSchema.parse(body);

  // Validate phone number if provided
  let phoneNumber = validatedData.phoneNumber;
  if (phoneNumber) {
    phoneNumber = ValidationUtil.validatePhoneNumber(phoneNumber);
  }

  // Hash password
  const hashedPassword = await PasswordUtil.hashPassword(validatedData.password);

  // Create new member
  const newMember = await prisma.member.create({
    data: {
      email: validatedData.email,
      firstName: validatedData.firstName,
      lastName: validatedData.lastName,
      phoneNumber,
      gender: validatedData.gender,
      major: validatedData.major,
      academicYear: validatedData.academicYear,
      interests: validatedData.interests,
      password: hashedPassword,
      status: 'DISABLED', // Requires admin activation
      roles: ['USER']
    }
  });

  // Send welcome email (async, don't wait)
  EmailService.sendWelcomeEmail(
    newMember.email,
    newMember.firstName,
    newMember.lastName
  ).catch(err => console.error('Email send error:', err));

  return NextResponse.json(
    ResponseUtil.success(
      { email: newMember.email },
      'Registration successful. Please wait for admin approval.'
    ),
    { status: 201 }
  );
}

export const POST = withErrorHandler(handler);
