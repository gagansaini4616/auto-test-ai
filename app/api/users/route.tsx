import { NextRequest, NextResponse } from "next/server";
import { db} from "@/db";
import { users } from "@/db/schema";
import { currentUser } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm"; 

export async function POST(req: NextRequest) {
    const user = await currentUser();

    // 1. Guard against unauthenticated requests
    if (!user || !user.primaryEmailAddress?.emailAddress) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const email = user.primaryEmailAddress.emailAddress;
    const name = user.fullName ?? 'New User';

    try {       
        const userResult = await db.select().from(users).where(eq(users.email, email)); 
            
        if (userResult.length === 0) {
            const newUser = await db.insert(users).values({
                email: email,
                name: name,
            }).returning(); 
            
            return NextResponse.json({ user: newUser[0] }); 
        } else {
            return NextResponse.json({ user: userResult[0] });
        } 
    } catch (e) {
        console.error(e);
        return NextResponse.json({ error: "Failed to process user" }, { status: 500 });
    }
}