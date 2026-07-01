import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const backendUrl = process.env.BACKEND_URL || "http://localhost:8000";
    const secretKey = process.env.API_SECRET_KEY;

    if (!secretKey) {
      console.error("API_SECRET_KEY is missing in frontend/.env.local");
      return NextResponse.json({ error: "Server Configuration Error" }, { status: 500 });
    }

    const backendResponse = await fetch(`${backendUrl}/api/upload`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
      },
      body: formData,
    });

    if (!backendResponse.ok) {
      const errorText = await backendResponse.text();
      return NextResponse.json(
        { error: `Backend error: ${errorText}` },
        { status: backendResponse.status }
      );
    }

    const data = await backendResponse.json();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error("Upload Proxy Error:", error);
    return NextResponse.json(
      { error: "Failed to upload file to backend." },
      { status: 500 }
    );
  }
}
