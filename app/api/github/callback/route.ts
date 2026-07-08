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

        if (!res.ok) {
            const errorText = await res.text();
            console.error("GitHub Token Exchange Failed HTTP Error:", res.status, errorText);
            return NextResponse.redirect(new URL('/workspace?error=http_exchange_failed', req.url));
        }

        const data = await res.json();

        if (data.error) {
             console.error("GitHub Auth Error Payload:", data.error, data.error_description);
             return NextResponse.redirect(new URL('/workspace?error=github_rejected_code', req.url));
        }

        const token = data.access_token;
        const refreshToken = data.refresh_token;
        const expiresIn = data.expires_in; // seconds until access_token expires (e.g. 28800 = 8hrs)
        const refreshTokenExpiresIn = data.refresh_token_expires_in; // seconds until refresh_token expires (~6 months)

        if (!token) {
            console.error("OAuth Error: GitHub did not return an access token");
            return NextResponse.redirect(new URL('/workspace?error=missing_access_token', req.url));
        }

        const response = NextResponse.redirect(new URL('/workspace', req.url));

        // Access token — short-lived (8hrs once expiration is opted in)
        response.cookies.set('gh_token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: expiresIn ? Number(expiresIn) : 60 * 60 * 8,
            path: '/',
            sameSite: 'lax'
        });

        // Store expiry timestamp so we know when to refresh (client-readable not needed, keep httpOnly)
        if (expiresIn) {
            const expiresAt = Date.now() + Number(expiresIn) * 1000;
            response.cookies.set('gh_token_expires_at', String(expiresAt), {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                maxAge: Number(expiresIn),
                path: '/',
                sameSite: 'lax'
            });
        }

        // Refresh token — long-lived (~6 months), only set if GitHub returned one
        if (refreshToken) {
            response.cookies.set('gh_refresh_token', refreshToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                maxAge: refreshTokenExpiresIn ? Number(refreshTokenExpiresIn) : 60 * 60 * 24 * 180,
                path: '/',
                sameSite: 'lax'
            });
        }

        return response;

    } catch (error) {
        console.error("CRITICAL OAUTH CRASH:", error);
        return NextResponse.redirect(new URL('/workspace?error=internal_server_crash', req.url));
    }
}