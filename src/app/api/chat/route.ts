import { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    
    // Get backend URL from environment variables, fallback to local dev
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://127.0.0.1:8000";
    
    // Get the secret key from environment variables (hidden from browser)
    const secretKey = process.env.API_SECRET_KEY || "dev_secret_key";
    
    // Forward the request to the secure AWS backend
    const backendResponse = await fetch(`${backendUrl}/api/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${secretKey}`
      },
      body: JSON.stringify(body)
    });

    if (!backendResponse.ok) {
      console.error("Backend returned error:", backendResponse.status);
      return new Response("Backend error", { status: backendResponse.status });
    }

    // Proxy the stream back to the client browser!
    return new Response(backendResponse.body, {
      headers: {
        "Content-Type": "text/plain",
      }
    });

  } catch (error) {
    console.error("Proxy error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
