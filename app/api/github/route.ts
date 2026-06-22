import { redirect } from "next/navigation";

export async function GET() {
    const params = new URLSearchParams({
        client_id: process.env.GITHUB_CLIENT_ID!,
        redirect_uri: process.env.GITHUB_REDIRECT_URL!,
        scope: 'repo read:user'
    });

    // The redirect must happen INSIDE the GET function, and use .toString()
    redirect(`https://github.com/login/oauth/authorize?${params.toString()}`);
}