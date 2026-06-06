import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { connectToDatabase } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { AVATAR_OPTIONS } from "@/lib/avatars";

export async function POST(req: NextRequest) {
  try {
    const { avatar } = await req.json();

    if (!avatar) {
      return NextResponse.json(
        { error: "Avatar identifier is required" },
        { status: 400 }
      );
    }

    // Verify it is one of the allowed custom gaming avatars
    const isValidAvatar = AVATAR_OPTIONS.some((opt) => opt.id === avatar);
    if (!isValidAvatar) {
      return NextResponse.json(
        { error: "Invalid avatar selection. You can only select predefined gaming avatars." },
        { status: 400 }
      );
    }

    const cookieName = process.env.LOGIN_KEY || "login_token";
    const cookieStore = await cookies();
    const token = cookieStore.get(cookieName)?.value;

    if (!token) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { db } = await connectToDatabase();
    const sessionUser = await getSessionUser(db, token);

    if (!sessionUser) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Update user avatar
    await db.collection("users").updateOne(
      { userId: sessionUser.userId },
      { $set: { avatar } }
    );

    return NextResponse.json({
      success: true,
      user: {
        ...sessionUser,
        avatar,
      },
    });
  } catch (error: any) {
    console.error("Error in POST /api/auth/update-avatar:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
