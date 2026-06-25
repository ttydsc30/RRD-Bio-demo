import { NextRequest, NextResponse } from "next/server";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

type FeedbackEntry = {
  id: string;
  name: string;
  email: string;
  category: string;
  message: string;
  submitted_at: string;
};

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const category = String(formData.get("category") || "feature-request").trim();
  const message = String(formData.get("message") || "").trim();

  if (!message) {
    return NextResponse.json({ detail: "Feedback message is required" }, { status: 400 });
  }

  const feedbackDir = path.join(process.cwd(), "data");
  const feedbackPath = path.join(feedbackDir, "feedback-submissions.json");
  const submittedAt = new Date().toISOString();
  const feedbackId = `fb-${Date.now()}`;
  const entry: FeedbackEntry = {
    id: feedbackId,
    name,
    email,
    category,
    message,
    submitted_at: submittedAt
  };

  try {
    await mkdir(feedbackDir, { recursive: true });
    let existingEntries: FeedbackEntry[] = [];

    try {
      const existing = await readFile(feedbackPath, "utf8");
      existingEntries = JSON.parse(existing) as FeedbackEntry[];
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
        throw error;
      }
    }

    existingEntries.push(entry);
    await writeFile(feedbackPath, `${JSON.stringify(existingEntries, null, 2)}\n`, "utf8");

    return NextResponse.json({
      feedback_id: feedbackId,
      submitted_at: submittedAt
    });
  } catch {
    return NextResponse.json(
      { detail: "Feedback service is unavailable" },
      { status: 502 }
    );
  }
}
