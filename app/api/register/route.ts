import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    console.log("1. Starting registration..."); // Debug log

    const body = await req.json();
    const { email, password } = body;
    
    console.log("2. Received data for:", email); // Debug log

    if (!email || !password) {
      return NextResponse.json({ message: "Missing fields" }, { status: 400 });
    }

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      console.log("3. User already exists"); // Debug log
      return NextResponse.json({ message: "User already exists" }, { status: 409 });
    }

    // Hash password
    console.log("4. Hashing password..."); // Debug log
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    console.log("5. Creating user in DB..."); // Debug log
    const newUser = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
      },
    });

    console.log("6. Success! User ID:", newUser.id); // Debug log
    return NextResponse.json(
      { message: "User created", user: { id: newUser.id, email: newUser.email } },
      { status: 201 }
    );

  } catch (error: any) {
    // THIS IS THE CRITICAL PART
    console.error("❌ REGISTRATION FAILED:", error);
    return NextResponse.json(
      { message: "Server Error", error: error.message },
      { status: 500 }
    );
  }
}