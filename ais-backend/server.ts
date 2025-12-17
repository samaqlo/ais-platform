import { Server as SocketIOServer } from 'socket.io';
import { createServer } from 'http';
import { parse } from 'url';
import next from 'next';
import { JWTUtil } from './src/lib/utils';
import prisma from './src/lib/prisma';

const dev = process.env.NODE_ENV !== 'production';
const hostname = 'localhost';
const port = parseInt(process.env.PORT || '3001', 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

// Store connected clients
const connectedClients = new Map<string, string>(); // socketId -> userEmail

app.prepare().then(() => {
  const server = createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url!, true);
      await handle(req, res, parsedUrl);
    } catch (err) {
      console.error('Error occurred handling', req.url, err);
      res.statusCode = 500;
      res.end('internal server error');
    }
  });

  // Initialize Socket.IO
  const io = new SocketIOServer(server, {
    cors: {
      origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
      methods: ['GET', 'POST'],
      credentials: true
    },
    path: '/socket.io'
  });

  // WebSocket authentication middleware
  io.use((socket, next) => {
    const token = socket.handshake.auth.token || socket.handshake.query.token;

    if (!token) {
      return next(new Error('Authentication token required'));
    }

    const user = JWTUtil.verifyToken(token as string);

    if (!user) {
      return next(new Error('Invalid token'));
    }

    socket.data.user = user;
    next();
  });

  // Handle WebSocket connections
  io.on('connection', (socket) => {
    const userEmail = socket.data.user.email;
    connectedClients.set(socket.id, userEmail);

    console.log(`User connected: ${userEmail} (${socket.id})`);

    // Join personal room for direct messaging
    socket.join(`user:${userEmail}`);

    // Send connection confirmation
    socket.emit('connected', {
      message: 'Connected to chat server',
      email: userEmail
    });

    // Handle joining rooms
    socket.on('join_room', async (data: { roomId: string; roomType: 'direct' | 'group' }) => {
      try {
        const { roomId, roomType } = data;
        
        // Verify user has access to the room
        if (roomType === 'direct') {
          const member = await prisma.member.findUnique({
            where: { email: userEmail }
          });

          if (!member) return;

          const room = await prisma.directRoom.findFirst({
            where: {
              id: roomId,
              OR: [
                { participant1Id: member.id },
                { participant2Id: member.id }
              ]
            }
          });

          if (room) {
            socket.join(`room:${roomId}`);
            socket.emit('joined_room', { roomId, roomType });
            console.log(`${userEmail} joined direct room: ${roomId}`);
          }
        } else if (roomType === 'group') {
          const member = await prisma.member.findUnique({
            where: { email: userEmail }
          });

          if (!member) return;

          const membership = await prisma.groupRoomMember.findFirst({
            where: {
              roomId,
              memberId: member.id
            }
          });

          if (membership) {
            socket.join(`room:${roomId}`);
            socket.emit('joined_room', { roomId, roomType });
            console.log(`${userEmail} joined group room: ${roomId}`);
          }
        }
      } catch (error) {
        console.error('Error joining room:', error);
        socket.emit('error', { message: 'Failed to join room' });
      }
    });

    // Handle sending messages
    socket.on('send_message', async (data: {
      content: string;
      roomId: string;
      roomType: 'direct' | 'group';
      attachmentType?: 'NONE' | 'IMAGE' | 'FILE' | 'VIDEO';
      attachmentData?: string;
    }) => {
      try {
        const { content, roomId, roomType, attachmentType, attachmentData } = data;

        // Get sender
        const sender = await prisma.member.findUnique({
          where: { email: userEmail },
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true
          }
        });

        if (!sender) {
          socket.emit('error', { message: 'User not found' });
          return;
        }

        // Create message in database
        const message = await prisma.chatMessage.create({
          data: {
            content,
            senderId: sender.id,
            directRoomId: roomType === 'direct' ? roomId : null,
            groupRoomId: roomType === 'group' ? roomId : null,
            attachmentType: attachmentType || 'NONE',
            attachmentData
          },
          include: {
            sender: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true
              }
            }
          }
        });

        // Broadcast message to room
        io.to(`room:${roomId}`).emit('new_message', {
          ...message,
          roomId,
          roomType
        });

        console.log(`Message sent in ${roomType} room ${roomId} by ${userEmail}`);
      } catch (error) {
        console.error('Error sending message:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Handle typing indicator
    socket.on('typing', (data: { roomId: string; isTyping: boolean }) => {
      socket.to(`room:${data.roomId}`).emit('user_typing', {
        email: userEmail,
        isTyping: data.isTyping
      });
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      connectedClients.delete(socket.id);
      console.log(`User disconnected: ${userEmail} (${socket.id})`);
    });
  });

  server
    .once('error', (err) => {
      console.error(err);
      process.exit(1);
    })
    .listen(port, () => {
      console.log(`> Ready on http://${hostname}:${port}`);
      console.log(`> WebSocket server running on ws://${hostname}:${port}`);
    });
});
