
import { NextRequest, NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
import { fal } from "@fal-ai/client";

// Verify the demo login session
function isAuthenticated(request: NextRequest): boolean {
  const token = request.cookies.get("creativeflow_demo")?.value;
  const secret = process.env.DEMO_SESSION_SECRET;

  if (!token || !secret) {
    return false;
  }

  const parts = token.split(":");

  if (parts.length !== 3 || parts[0] !== "demo") {
    return false;
  }

  const expires = Number(parts[1]);

  if (!Number.isFinite(expires) || expires < Date.now()) {
    return false;
  }

  const expectedSignature = createHmac("sha256", secret)
    .update(`demo:${expires}`)
    .digest("hex");

  const actual = Buffer.from(parts[2], "hex");
  const expected = Buffer.from(expectedSignature, "hex");

  if (actual.length !== expected.length) {
    return false;
  }

  return timingSafeEqual(actual, expected);
}

export async function POST(request: NextRequest) {
  try {
    // 1. Verify login
    if (!isAuthenticated(request)) {
      return NextResponse.json(
        { error: "Please log in to continue." },
        { status: 401 }
      );
    }

    // 2. Check API key
    const apiKey = process.env.FAL_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "FAL_KEY is missing. Check your environment variables." },
        { status: 500 }
      );
    }

    // 3. Configure fal on the server
    fal.config({
      credentials: apiKey,
    });

    // 4. Read form data
    const formData = await request.formData();

    const prompt = formData.get("prompt");
    const file = formData.get("file");

    if (typeof prompt !== "string" || !prompt.trim()) {
      return NextResponse.json(
        { error: "Please enter a prompt." },
        { status: 400 }
      );
    }

    // 5. Select generation model
    let model = "google/nano-banana-2.1";

    const input: {
      prompt: string;
      image_urls?: string[];
      resolution: "1K";
    } = {
      prompt: prompt.trim(),
      resolution: "1K",
    };

    // 6. If an image is uploaded, use the editing model
    if (file instanceof File && file.size > 0) {
      if (!file.type.startsWith("image/")) {
        return NextResponse.json(
          { error: "Please upload an image file." },
          { status: 400 }
        );
      }

      if (file.size > 10 * 1024 * 1024) {
        return NextResponse.json(
          { error: "Image size must be below 10 MB." },
          { status: 400 }
        );
      }

      const imageUrl = await fal.storage.upload(file);

      model = "google/nano-banana-2.1/edit";
      input.image_urls = [imageUrl];
    }

    // 7. Generate or edit image
    const result = await fal.subscribe(model, {
      input,
      logs: true,
      onQueueUpdate(update) {
        console.log("Fal status:", update.status);
      },
    });

    // 8. Read generated images
    const data = result.data as {
      images?: Array<{
        url: string;
        content_type?: string | null;
        file_name?: string | null;
      }>;
      description?: string;
    };

    const images = data.images ?? [];

    if (images.length === 0) {
      return NextResponse.json(
        { error: "fal returned no images. Please try again." },
        { status: 502 }
      );
    }

    // 9. Return generated image URLs
    return NextResponse.json({
      response: data.description || "Your image is ready!",
      artifacts: images.map((image) => ({
        url: image.url,
        content_type: image.content_type || "image/png",
        type: "image",
      })),
      status: "completed",
      requestId: result.requestId,
    });

  } catch (error) {
    console.error("Image generation error:", error);

    const message =
      error instanceof Error
        ? error.message
        : "An unexpected error occurred.";

    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
