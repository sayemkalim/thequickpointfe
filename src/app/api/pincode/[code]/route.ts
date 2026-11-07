import { NextRequest, NextResponse } from "next/server";
import pincodeLookup from "india-pincode-lookup";

function toTitleCase(str?: string | null): string {
  if (!str) return "";
  return str
    .toLowerCase()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
    .trim();
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    const cleanPin = (code || "").replace(/\D/g, "").slice(0, 6);

    if (cleanPin.length !== 6) {
      return NextResponse.json(
        { success: false, message: "Invalid 6-digit postal pincode" },
        { status: 400 }
      );
    }

    const results = pincodeLookup.lookup(cleanPin);

    if (Array.isArray(results) && results.length > 0) {
      const match = results[0];
      const city =
        toTitleCase(match.districtName) ||
        toTitleCase(match.taluk) ||
        toTitleCase(match.officeName);
      const state = toTitleCase(match.stateName);

      return NextResponse.json({
        success: true,
        data: {
          city,
          state,
          district: toTitleCase(match.districtName),
          officeName: toTitleCase(match.officeName),
        },
      });
    }

    return NextResponse.json(
      { success: false, message: "Pincode not found" },
      { status: 404 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err?.message || "Internal error" },
      { status: 500 }
    );
  }
}

