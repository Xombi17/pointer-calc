import { NextRequest, NextResponse } from 'next/server';
import { getPrisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export const runtime = 'nodejs';

export async function GET(
  request: NextRequest,
    { params }: { params: Promise<{ username: string }> }
) {
    try {
      const prisma = getPrisma();
      const { username } = await params;

    if (!username || typeof username !== 'string') {
      return NextResponse.json(
        { error: 'Username is required' },
        { status: 400 }
      );
    }

    // Fetch user from Neon database
    const user = await prisma.user.findUnique({
      where: { firstName: username },
      select: {
        firstName: true,
        fullName: true,
        prn: true,
        dobDay: true,
        dobMonth: true,
        dobYear: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      username: user.firstName,
      fullName: user.fullName,
      prn: user.prn,
      dobDay: user.dobDay,
      dobMonth: user.dobMonth,
      dobYear: user.dobYear,
    });
  } catch (error) {
    console.error('Error fetching user:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
