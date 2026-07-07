import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
    try {
        const code = req.nextUrl.searchParams.get('code');

        if (!code) {
            console.error("OAuth Error: No code provided in URL");
            return NextResponse.redirect(new URL('/workspace?error=missing_code', req.url));
        }

        const res = await fetch('https://github.com/login/oauth/access_token', {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                client_id: process.env.GITHUB_CLIENT_ID,
                client_secret: process.env.GITHUB_CLIENT_SECRET,
                code: code
            })
        });
        
        // SAFEGUARD 1: Check if GitHub outright rejected the request before trying to parse JSON
        if (!res.ok) {
            const errorText = await res.text();
            console.error("GitHub Token Exchange Failed HTTP Error:", res.status, errorText);
            return NextResponse.redirect(new URL('/workspace?error=http_exchange_failed', req.url));
        }

        const data = await res.json();
        
        // SAFEGUARD 2: GitHub often returns a 200 OK status but includes an error message in the JSON payload
        if (data.error) {
             console.error("GitHub Auth Error Payload:", data.error, data.error_description);
             return NextResponse.redirect(new URL('/workspace?error=github_rejected_code', req.url));
        }

        const token = data.access_token;
        
        if (!token) {
            console.error("OAuth Error: GitHub did not return an access token");
            return NextResponse.redirect(new URL('/workspace?error=missing_access_token', req.url));
        }

        const response = NextResponse.redirect(new URL('/workspace', req.url));
        
        response.cookies.set('gh_token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 60 * 60 * 24 * 7,
            path: '/',
            sameSite: 'lax'
        });
        
        return response;

    } catch (error) {
        // SAFEGUARD 3: This catches the 500 error and tells you exactly what blew up!
        console.error("CRITICAL OAUTH CRASH:", error);
        return NextResponse.redirect(new URL('/workspace?error=internal_server_crash', req.url));
    }
}