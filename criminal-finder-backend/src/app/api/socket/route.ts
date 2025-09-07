import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({ 
    status: 'Socket.IO endpoint available',
    message: 'Use the standalone server for Socket.IO connections',
    socketUrl: process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3001'
  });
}

export async function POST(request: NextRequest) {
  const data = await request.json();
  
  return NextResponse.json({
    message: 'Socket.IO API endpoint',
    received: data,
    socketUrl: process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3001'
  });
}
