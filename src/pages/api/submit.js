import { NextResponse } from 'next/server';
import fetch from 'node-fetch';
import * as cheerio from 'cheerio';


export async function POST(request) {
    const { aadhaar, name } = await request.json();

    // Load initial form page
    const initialRes = await fetch('https://udyamregistration.gov.in/Udyam_Register.aspx');
    const initialHtml = await initialRes.text();

    // Extract hidden ASP.NET fields from initialHtml
    const $initial = cheerio.load(initialHtml);
    const hiddenFields = {};
    [
        '__EVENTTARGET',
        '__EVENTARGUMENT',
        '__VIEWSTATE',
        '__VIEWSTATEGENERATOR',
        '__VIEWSTATEENCRYPTED',
        '__EVENTVALIDATION'
    ].forEach(field => {
        hiddenFields[field] = $initial(`input[name="${field}"]`).val() || '';
    });

    // Prepare POST data with hidden fields + user inputs
    const params = new URLSearchParams();
    Object.entries(hiddenFields).forEach(([key, val]) => {
        params.append(key, val);
    });
    params.append('ctl00$ContentPlaceHolder1$txtadharno', aadhaar);
    params.append('ctl00$ContentPlaceHolder1$txtownername', name);
    params.append('ctl00$ContentPlaceHolder1$chkDecarationA', 'on');
    params.append('ctl00$ContentPlaceHolder1$btnValidateAadhaar', 'Validate Aadhaar');

    // POST to Udyam website
    const postRes = await fetch('https://udyamregistration.gov.in/Udyam_Register.aspx', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'User-Agent': 'Mozilla/5.0',
        },
        body: params.toString(),
    });

    const postHtml = await postRes.text();

    // --- Extract only the form part ---
    const $ = cheerio.load(postHtml);

    // Find the main form by id (check actual id on Udyam page, often 'form1')
    const formHtml = $('#form1').html() || postHtml; // fallback to full HTML if form not found

    // Send only the form's inner HTML to frontend
    return NextResponse.json({ html: formHtml });
}