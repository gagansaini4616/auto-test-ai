import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const MAX_PAGES = 20; 

export async function GET() {
    const cookieStore = await cookies();
    const token = cookieStore.get('gh_token')?.value;

    if (!token) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const allRepo = [];
    let page = 1;

    try {
        while (page <= MAX_PAGES) {
            const res = await fetch(`https://api.github.com/user/repos?per_page=100&page=${page}&sort=updated`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/vnd.github.v3+json',
                    'User-Agent': 'your-app-name',
                },
                cache: 'no-store', 
            });

            if (!res.ok) {
                console.error("GitHub API Error:", await res.text());
                return NextResponse.json({ error: "Failed to fetch from GitHub" }, { status: res.status });
            }

            const repos = await res.json();

            if (!Array.isArray(repos) || repos.length === 0) {
                break;
            }

            allRepo.push(...repos);

            if (repos.length < 100) {
                break;
            }

            page++;
        }

        const formattedRepos = allRepo.map((r: any) => ({
            id: r.id,
            name: r.name,
            full_name: r.full_name,
            private_: r.private,
            html_url: r.html_url,
            description: r.description,
            updated_at: r.updated_at,
            language: r.language,
            default_branch: r.default_branch,
            owner: r.owner.login
        }));

        return NextResponse.json(formattedRepos);

    } catch (error) {
        console.error("Error fetching repositories:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}