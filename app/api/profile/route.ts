import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import { requireAdminAuth } from "@/lib/auth";
import { Profile } from "@/models/Profile";
import { DEFAULT_SITE_CONFIG } from "@/lib/site-config";

export async function GET() {
  try {
    await connectToDatabase();
    let profile = await Profile.findOne();
    if (!profile) {
      profile = await Profile.create(DEFAULT_SITE_CONFIG);
    }
    const current = { ...DEFAULT_SITE_CONFIG, ...profile.toObject(), id: profile._id.toString() };
    // Update known outdated values without overwriting other CMS content.
    if (["https://www.fiverr.com/musman079", "https://www.fiverr.com/s/K383BqW"].includes(current.fiverrUrl)) current.fiverrUrl = DEFAULT_SITE_CONFIG.fiverrUrl;
    if (current.github === "https://github.com/mani78979") current.github = DEFAULT_SITE_CONFIG.github;
    if (current.location === "Faisalabad, Pakistan • Working with Global Clients" || current.location === "Faisalabad, Pakistan") current.location = DEFAULT_SITE_CONFIG.location;
    return NextResponse.json(current);
  } catch (error) {
    return NextResponse.json(DEFAULT_SITE_CONFIG);
  }
}

export async function PUT(req: Request) {
  if (!requireAdminAuth(req)) {
    return NextResponse.json({ error: "Unauthorized. Admin session required." }, { status: 401 });
  }

  try {
    await connectToDatabase();
    const data = await req.json();
    let profile = await Profile.findOne();
    if (profile) {
      profile = await Profile.findByIdAndUpdate(profile._id, data, { new: true });
    } else {
      profile = await Profile.create(data);
    }
    return NextResponse.json({ ...DEFAULT_SITE_CONFIG, ...profile.toObject(), id: profile._id.toString() });
  } catch (error) {
    return NextResponse.json({ error: "Failed to update site configuration" }, { status: 500 });
  }
}
