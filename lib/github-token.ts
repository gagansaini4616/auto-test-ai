import { cookies } from "next/headers";

export async function getValidGithubToken(): Promise<string | null> {
    const cookieStore = await cookies();
    const token = cookieStore.get('gh_token')?.value;
    const expiresAt = cookieStore.get('gh_token_expires_at')?.value;
    const refreshToken = cookieStore.get('gh_refresh_token')?.value;

    // No token at all — user needs to connect GitHub
    if (!token) return null;

    // If we don't have expiry info, assume it's still valid (backward compatibility)
    const isExpired = expiresAt ? Date.now() > Number(expiresAt) : false;

    if (!isExpired) {
        return token;
    }

    // Token expired — try to refresh it
    if (!refreshToken) {
        console.error("GitHub token expired and no refresh token available");
        return null;
    }

    try {
        const res = await fetch('https://github.com/login/oauth/access_token', {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                client_id: process.env.GITHUB_CLIENT_ID,
                client_secret: process.env.GITHUB_CLIENT_SECRET,
                grant_type: 'refresh_token',
                refresh_token: refreshToken
            })
        });

        if (!res.ok) {
            console.error("Failed to refresh GitHub token:", res.status, await res.text());
            return null;
        }

        const data = await res.json();

        if (data.error || !data.access_token) {
            console.error("GitHub refresh error:", data.error, data.error_description);
            return null;
        }

        // NOTE: cookies() in a route handler can only be set on the outgoing
        // NextResponse, not written here directly. See usage note below.
        return data.access_token;

    } catch (error) {
        console.error("Error refreshing GitHub token:", error);
        return null;
    }
}