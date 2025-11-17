import { NextResponse } from "next/server";

export async function GET() {
    const token = process.env.CALENDLY_API_KEY;
    const userUri = "https://api.calendly.com/users/me";


    if (!token) {
        console.error("Calendly token is missing");
        return new NextResponse("Calendly token missing", { status: 500 });
    }

    try {
        // Step 1: Get your user URI
        const userRes = await fetch(userUri, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        if (!userRes.ok) {
            const err = await userRes.text();
            console.error("Failed to fetch user:", err);
            return new NextResponse("Failed to fetch user", { status: 500 });
        }

        const userData = await userRes.json();
        const user = userData.resource;

        // Step 2: Fetch scheduled events
        const eventsRes = await fetch(
            `https://api.calendly.com/scheduled_events?user=${user.uri}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );


        if (!eventsRes.ok) {
            const err = await eventsRes.text();
            console.error("Failed to fetch events:", err);
            return new NextResponse("Failed to fetch events", { status: 500 });
        }

        const events = await eventsRes.json();
        // ✅ Serialize manually to ensure JSON-safe
        const safeEvents = events.collection.map((event: any) => ({
            uri: event.uri,
            name: event.name,
            start_time: event.start_time,
            end_time: event.end_time,
            location: event.location,
        }));
        return NextResponse.json(safeEvents);
    } catch (error) {
        console.error(error);
        return new NextResponse("Failed to fetch meetings", { status: 500 });
    }
}
