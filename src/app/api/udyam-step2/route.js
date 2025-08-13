import { NextResponse } from 'next/server';
import dbConnect from '../../../../lib/mongodb';
import Registration from '../../../../models/Registration';

export async function POST(request) {
    try {
        await dbConnect();

        const data = await request.json();

        const registration = new Registration({
            aadhaar: data["ctl00$ContentPlaceHolder1$txtadharno"],
            name: data["ctl00$ContentPlaceHolder1$txtownername"],
            businessName: data.BusinessName,
            businessType: data.BusinessType,
            businessAddress: data.BusinessAddress,
            acceptTerms: data.AcceptTerms,
        });

        await registration.save();

        return NextResponse.json({ message: "Registration successful!" });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}