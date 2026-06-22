import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
    const code = req.nextUrl.searchParams.get('code');

    // 1. Corrected query string formatting
    if (!code) {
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
    
    const data = await res.json();
    const token = data.access_token;
    
    if (!token) {
        return NextResponse.redirect(new URL('/workspace?error=missing_access_token', req.url));
    }

    // 2. Create the redirect response object
    const response = NextResponse.redirect(new URL('/workspace', req.url));
    
    // 3. Attach the secure cookie to the response
    response.cookies.set('gh_token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 60 * 60 * 24 * 7,
        path: '/',
        sameSite: 'lax'
    });
    
    // 4. Return the response to finish the request
    return response;
}