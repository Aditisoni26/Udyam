import { NextResponse } from "next/server";

const step2Fields = [
    { name: "BusinessName", label: "Business Name", type: "text" },
    { name: "BusinessType", label: "Business Type", type: "text" },
    { name: "BusinessAddress", label: "Business Address", type: "text" },
    { name: "AcceptTerms", label: "Accept Terms", type: "checkbox" },
];

export async function POST(request) {
    try {
        const { aadhaar, name } = await request.json();

        if (!aadhaar || !name) {
            return NextResponse.json({ error: "Aadhaar and Name are required." }, { status: 400 });
        }

        // Return mock fields for step 2
        return NextResponse.json({ fields: step2Fields });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}