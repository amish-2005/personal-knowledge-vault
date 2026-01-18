import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route"; 

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user?.email) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    const body = await req.json();
    const { title, content } = body;

    const newNote = await prisma.note.create({
      data: {
        title,
        content,
        userId: user.id,
      },
    });

    return NextResponse.json(newNote, { status: 201 });

  } catch (error) {
    return NextResponse.json({ message: "Error creating note" }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user?.email) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) return NextResponse.json({ message: "User not found" }, { status: 404 });

    const notes = await prisma.note.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(notes);

  } catch (error) {
    return NextResponse.json({ message: "Error fetching notes" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.email) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ message: "ID required" }, { status: 400 });
    }

    // Verify the note belongs to this user before deleting
    const note = await prisma.note.findUnique({
      where: { id },
      include: { user: true }
    });

    if (!note || note.user.email !== session.user.email) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 403 });
    }

    await prisma.note.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Note deleted" }, { status: 200 });

  } catch (error) {
    return NextResponse.json({ message: "Error deleting note" }, { status: 500 });
  }
}