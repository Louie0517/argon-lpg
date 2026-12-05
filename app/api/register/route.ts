import { db } from "@/lib/db";
import { inspectRegistration } from "@/lib/validation/registration";
import { hashPassword } from "@/lib/auth/password";
import { isDuplicateEntry } from "@/lib/db/errors";


export async function POST(request: Request) {
    const registration = inspectRegistration(await request.json().catch(() => null));    
    if ("message" in registration) {
        return Response.json({ message: registration.message }, { status: 400 });
    }

    try {
        const storedHash = await hashPassword(registration.password);
        await db.execute(
            `INSERT INTO users(full_name, email, password, role)
            VALUES(?,?,?, 'CUSTOMER')`, [registration.fullName, registration.email, storedHash],
        ); 
        return Response.json({code:"REGISTERED"}, {status:201});
    } catch (err) {
        if(isDuplicateEntry(err)) 
            return Response.json({code:"EMAIL_ALREADY_REGISTERED"}, {status:409});
        return Response.json({code:"REGISTRATION_FAILED"}, {status: 500});
    }
    


}


