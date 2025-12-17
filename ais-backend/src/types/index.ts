import { z } from 'zod';

// Auth Types
export const LoginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters')
});

export const SignUpSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  phoneNumber: z.string().optional(),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']),
  major: z.enum(['CS', 'DS', 'IT', 'SE', 'AI', 'IS', 'OTHER']),
  academicYear: z.enum(['FIRST_YEAR', 'SECOND_YEAR', 'THIRD_YEAR', 'FOURTH_YEAR', 'FIFTH_YEAR', 'GRADUATE']),
  interests: z.array(z.string()).default([])
});

export type LoginInput = z.infer<typeof LoginSchema>;
export type SignUpInput = z.infer<typeof SignUpSchema>;

// Project Types
export const ProjectCreationSchema = z.object({
  name: z.string().min(1, 'Project name is required'),
  description: z.string().optional(),
  status: z.enum(['PLANNING', 'IN_PROGRESS', 'COMPLETED', 'ON_HOLD', 'CANCELLED']).default('PLANNING'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).default('MEDIUM'),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional()
});

export const ProjectUpdateSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  status: z.enum(['PLANNING', 'IN_PROGRESS', 'COMPLETED', 'ON_HOLD', 'CANCELLED']).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional()
});

export type ProjectCreationInput = z.infer<typeof ProjectCreationSchema>;
export type ProjectUpdateInput = z.infer<typeof ProjectUpdateSchema>;

// Chat Types
export const DirectRoomSchema = z.object({
  participant1Id: z.string().uuid(),
  participant2Id: z.string().uuid()
});

export const GroupRoomSchema = z.object({
  name: z.string().min(1, 'Room name is required'),
  description: z.string().optional(),
  memberIds: z.array(z.string().uuid()).min(1, 'At least one member is required')
});

export const ChatMessageSchema = z.object({
  content: z.string().min(1, 'Message content is required'),
  roomId: z.string().uuid(),
  roomType: z.enum(['direct', 'group']),
  attachmentType: z.enum(['NONE', 'IMAGE', 'FILE', 'VIDEO']).default('NONE'),
  attachmentData: z.string().optional()
});

export type DirectRoomInput = z.infer<typeof DirectRoomSchema>;
export type GroupRoomInput = z.infer<typeof GroupRoomSchema>;
export type ChatMessageInput = z.infer<typeof ChatMessageSchema>;

// Task Types
export const TaskCreationSchema = z.object({
  title: z.string().min(1, 'Task title is required'),
  description: z.string().optional(),
  projectId: z.string().uuid(),
  assigneeId: z.string().uuid().optional(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'COMPLETED', 'BLOCKED']).default('TODO'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).default('MEDIUM'),
  dueDate: z.string().datetime().optional()
});

export type TaskCreationInput = z.infer<typeof TaskCreationSchema>;

// Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface JWTPayload {
  email: string;
  roles: string[];
  iat?: number;
  exp?: number;
}
