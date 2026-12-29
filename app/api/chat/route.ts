
import { NextResponse } from "next/server";
import { fal } from "@fal-ai/client";

export async function POST(request: Request) {
  try {
    // 1. Check API key
    const apiKey = process.env.FAL_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "FAL_KEY is missing. Check your .env.local file." },
        { status: 500 }
      );
    }

    // 2. Configure fal on the server
    fal.config({
      credentials: apiKey,
    });

    // 3. Read form data
    const formData = await request.formData();

    const prompt = formData.get("prompt");
    const file = formData.get("file");

    if (typeof prompt !== "string" || !prompt.trim()) {
      return NextResponse.json(
        { error: "Please enter a prompt." },
        { status: 400 }
      );
    }

    // 4. Select generation or editing model
    let model = "google/nano-banana-2.1";

    const input: {
      prompt: string;
      image_urls?: string[];
      resolution: "1K";
    } = {
      prompt: prompt.trim(),
      resolution: "1K",
    };

    // 5. If an image is uploaded, use the editing model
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

    // 6. Generate or edit the image
    const result = await fal.subscribe(model, {
      input,
      logs: true,
      onQueueUpdate(update) {
        console.log("Fal status:", update.status);
      },
    });

    // 7. Get generated images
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

    // 8. Send image URLs to the frontend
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
