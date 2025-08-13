import puppeteer from 'puppeteer';

async function run() {
    const browser = await puppeteer.launch({ headless: false }); // runs browser with UI to see the process
    const page = await browser.newPage();

    // Go to the Udyam registration page
    await page.goto('https://udyamregistration.gov.in/Udyam_Register.aspx', { waitUntil: 'networkidle0' });

    // Wait until Aadhaar input field is visible
    await page.waitForSelector('#ctl00_ContentPlaceHolder1_txtadharno');

    // Fill Aadhaar number and name
    await page.type('#ctl00_ContentPlaceHolder1_txtadharno', '123456789123');
    await page.type('#ctl00_ContentPlaceHolder1_txtownername', 'abc');

    // Click the "Validate Aadhaar" button
    await page.click('#ctl00_ContentPlaceHolder1_btnValidateAadhaar');

    // Wait for a bit to let page respond (adjust as needed)
    await page.waitForTimeout(8000);

    // Take a screenshot or get the updated page content
    await page.screenshot({ path: 'after-submit.png' });
    const html = await page.content();

    console.log('Page HTML after submit:', html);

    await browser.close();
}

run();