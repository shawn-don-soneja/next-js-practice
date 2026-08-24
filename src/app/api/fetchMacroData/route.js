import { NextResponse } from "next/server";
import { formatMacroData } from "@/lib/macroDataFormatter";
import { scanMacroTable } from "@/lib/scanMacroTable";

export async function GET() {
  try {
    const items = await scanMacroTable();
    const data = formatMacroData(items);

    return NextResponse.json(data);
  } catch (error) {
    console.error("Error fetching macro data:", error);
    return NextResponse.json(
      { error: error.message ?? "Failed to fetch macro data" },
      { status: 500 }
    );
  }
}
