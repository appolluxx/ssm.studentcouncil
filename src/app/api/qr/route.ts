import { NextResponse } from "next/server";
import { getSiteUrl } from "@/lib/supabase/env";
import { generateQrSvg } from "@/lib/qr/generate-svg";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const pathParam = searchParams.get("path")?.trim();
  const baseUrl = getSiteUrl().replace(/\/$/, "");

  let targetUrl = baseUrl;
  if (pathParam && pathParam.startsWith("/") && !pathParam.startsWith("//")) {
    targetUrl = `${baseUrl}${pathParam}`;
  }

  const svg = await generateQrSvg(targetUrl, {
    darkColor: "#0A0D16",
    lightColor: "#FFFFFF",
    margin: 1,
  });

  return new NextResponse(svg, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
