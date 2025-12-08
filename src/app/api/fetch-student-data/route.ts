// pointer-calc/src/app/api/fetch-student-data/route.ts
// EDGE FUNCTION - Replace Render API with this
// Scrapes CRCE Contineo portal for attendance and marks

import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';
import { wrapper } from 'axios-cookiejar-support';
import { CookieJar } from 'tough-cookie';
import * as cheerio from 'cheerio';

// Use Node.js runtime because axios/cheerio rely on Node APIs not available in Edge
export const runtime = 'nodejs';
export const preferredRegion = 'auto';

// Configuration for CRCE Contineo portal
const LOGIN_URL = 'https://crce-students.contineo.in/parents/index.php?option=com_studentdashboard&controller=studentdashboard&task=dashboard';
const LOGIN_FORM_ID = 'login-form';
const PRN_FIELD = 'username';        // Portal field name for PRN
const DAY_FIELD = 'dd';
const MONTH_FIELD = 'mm';
const YEAR_FIELD = 'yyyy';
const PASSWORD_FIELD = 'passwd';

interface ScraperRequest {
    username?: string;
    prn: string;
    dobDay: string;
    dobMonth: string;
    dobYear: string;
    fullName: string;
    forceRefresh?: boolean;
}

interface AttendanceRecord {
    subject: string;
    subject_name: string;
    percentage: number;
    present: number;
    absent: number;
    total: number;
}

interface CIEMarksRecord {
    [examType: string]: number | null | undefined;
}

interface ScraperResponse {
    user: {
        username?: string;
        full_name: string;
        prn: string;
    };
    attendance: AttendanceRecord[];
    cie_marks: { [subjectCode: string]: CIEMarksRecord };
    scraped_at: string;
    cached?: boolean;
}

async function scrapeStudentData(
    prn: string,
    dobDay: string,
    dobMonth: string,
    dobYear: string
): Promise<{ attendance: AttendanceRecord[]; cieMarks: { [key: string]: CIEMarksRecord } }> {
    const jar = new CookieJar();
    const client = wrapper(axios.create({
        timeout: 20000,
        withCredentials: true,
        jar,
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Content-Type': 'application/x-www-form-urlencoded',
            'Referer': LOGIN_URL,
        },
        validateStatus: () => true,
    }));

    try {
        console.log('[SCRAPER] Starting login...');

        // Step 1: Get login page
        const loginPageRes = await client.get(LOGIN_URL);
        const $ = cheerio.load(loginPageRes.data);

        const loginForm = $(`#${LOGIN_FORM_ID}`);
        if (!loginForm.length) {
            throw new Error(`Login form with id="${LOGIN_FORM_ID}" not found`);
        }

        // Step 2: Build login payload
        const passwordString = `${dobYear}-${dobMonth.padStart(2, '0')}-${dobDay.padStart(2, '0')}`;
        const payload = new URLSearchParams();
        payload.append(PRN_FIELD, prn);
        payload.append(DAY_FIELD, dobDay);
        payload.append(MONTH_FIELD, dobMonth);
        payload.append(YEAR_FIELD, dobYear);
        payload.append(PASSWORD_FIELD, passwordString);

        // Add hidden fields
        loginForm.find('input[type="hidden"]').each((_, el) => {
            const name = $(el).attr('name');
            const value = $(el).attr('value');
            if (name && !payload.has(name)) {
                payload.append(name, value || '');
            }
        });

        console.log('[SCRAPER] Submitting login credentials...');

        // Step 3: Submit login
        const formAction = loginForm.attr('action');
        const loginUrl = formAction ? new URL(formAction, LOGIN_URL).toString() : LOGIN_URL;

        const dashboardRes = await client.post(loginUrl, payload.toString(), {
            maxRedirects: 10,
            validateStatus: () => true,
        });

        const dashboardHtml = dashboardRes.data;

        // Verify login success
        if (dashboardHtml.includes('id="login-form"')) {
            throw new Error('Login failed - login form still present');
        }

        console.log('[SCRAPER] Login successful, parsing data...');

        // Step 4: Parse attendance and marks from JavaScript charts
        const attendance = parseAttendance(dashboardHtml);
        const cieMarks = parseCieMarks(dashboardHtml);

        console.log(`[SCRAPER] Parsed ${attendance.length} subjects, ${Object.keys(cieMarks).length} have marks`);
        console.log('[SCRAPER] CIE Marks detail:', JSON.stringify(cieMarks, null, 2));

        return { attendance, cieMarks };
    } catch (error) {
        console.error('[SCRAPER] Error:', error instanceof Error ? error.message : String(error));
        throw error;
    }
}

function parseAttendance(html: string): AttendanceRecord[] {
    const attendance: AttendanceRecord[] = [];

    // Find the gauge chart script for attendance
    const gaugeRegex = /gaugeTypeMulti[\s\S]*?columns\s*:\s*(\[[\s\S]*?\])\s*,\s*type\s*:\s*"gauge"/;
    const gaugeMatch = gaugeRegex.exec(html);

    if (!gaugeMatch) {
        console.warn('[SCRAPER] Attendance chart not found');
        return attendance;
    }

    const columnsStr = gaugeMatch[1];
    // Extract [subject, percentage] pairs
    const pairRegex = /\[\s*["']([^"']+)["']\s*,\s*(\d+)\s*\]/g;
    let match;

    while ((match = pairRegex.exec(columnsStr)) !== null) {
        const subject = match[1].trim();
        const percentage = Number.parseInt(match[2], 10);

        attendance.push({
            subject: subject.substring(0, 10), // Subject code
            subject_name: subject,
            percentage,
            present: 0,    // Not available in this format
            absent: 0,     // Not available in this format
            total: 0,      // Not available in this format
        });
    }

    return attendance;
}

function parseCieMarks(html: string): { [key: string]: CIEMarksRecord } {
    const cieMarks: { [key: string]: CIEMarksRecord } = {};

    // Find the stacked bar chart script for CIE marks
    const barRegex = /stackedBarChart_1[\s\S]*?bb\.generate\s*\(\s*(\{[\s\S]*?bindto\s*:\s*["']#stackedBarChart_1["'][\s\S]*?\})\s*\);/;
    const barMatch = barRegex.exec(html);

    if (!barMatch) {
        console.warn('[SCRAPER] CIE marks chart not found');
        return cieMarks;
    }

    const chartConfig = barMatch[1];

    // Extract subject codes (categories)
    const categoriesRegex = /categories\s*:\s*(\[[\s\S]*?\])/;
    const categoriesMatch = categoriesRegex.exec(chartConfig);

    if (!categoriesMatch) {
        return cieMarks;
    }

    const categoriesStr = categoriesMatch[1];
    const subjects: string[] = [];
    const subjectRegex = /["']([^"']+)["']/g;
    let subjectMatch;

    while ((subjectMatch = subjectRegex.exec(categoriesStr)) !== null) {
        subjects.push(subjectMatch[1]);
    }

    console.log('[SCRAPER] Found subjects:', subjects);

    // Extract columns (exam types and marks)
    const columnsRegex = /columns\s*:\s*(\[[\s\S]*?\])\s*,\s*type\s*:\s*"bar"/;
    const columnsMatch = columnsRegex.exec(chartConfig);

    if (!columnsMatch || subjects.length === 0) {
        return cieMarks;
    }

    const columnsStr = columnsMatch[1];
    console.log('[SCRAPER] Raw columns string:', columnsStr);
    
    // Extract series: ["ExamType", mark1, mark2, ...]
    // Updated regex to handle both with/without trailing commas and spaces
    const seriesRegex = /\[\s*["']([^"']+)["']\s*,?\s*([^\]]*?)\s*\]/g;
    let seriesMatch;

    while ((seriesMatch = seriesRegex.exec(columnsStr)) !== null) {
        const examType = seriesMatch[1].trim();
        const marksStr = seriesMatch[2];

        console.log(`[SCRAPER] Processing exam type: "${examType}", marks string: "${marksStr}"`);

        if (!marksStr || marksStr.trim() === '' || examType.toLowerCase() === 'x') {
            console.log(`[SCRAPER] Skipping ${examType} - empty or invalid`);
            continue;
        }

        // Parse individual marks
        const marks = marksStr
            .trim()
            .replace(/^,+/, '') // Remove leading commas
            .replace(/,+$/, '') // Remove trailing commas
            .split(',')
            .map(m => {
                let mark = m.trim();
                if (!mark || mark === 'null' || mark === '""' || mark === "''") {
                    return null;
                }
                // Remove quotes if present
                if ((mark.startsWith('"') && mark.endsWith('"')) || (mark.startsWith("'") && mark.endsWith("'"))) {
                    mark = mark.slice(1, -1).trim();
                    if (!mark || mark.toLowerCase() === 'null') return null;
                }
                const num = Number.parseFloat(mark);
                return Number.isNaN(num) ? null : num;
            });

        // Assign marks to subjects
        for (let idx = 0; idx < subjects.length; idx++) {
            const subject = subjects[idx];
            if (!cieMarks[subject]) {
                cieMarks[subject] = {};
            }
            if (idx < marks.length) {
                cieMarks[subject][examType] = marks[idx];
            }
        }
    }

    return cieMarks;
}

export async function POST(request: NextRequest): Promise<NextResponse<ScraperResponse | { detail: string }>> {
    try {
        const body = (await request.json()) as ScraperRequest;
        const { username = 'anonymous', prn, dobDay, dobMonth, dobYear, fullName } = body;

        // Validate required fields
        if (!prn || !dobDay || !dobMonth || !dobYear) {
            return NextResponse.json(
                { detail: 'Missing required fields: prn, dobDay, dobMonth, dobYear' },
                { status: 400 }
            );
        }

        console.log(`[API] Fetch request from user: ${username}`);

        const { attendance, cieMarks } = await scrapeStudentData(prn, dobDay, dobMonth, dobYear);

        const response: ScraperResponse = {
            user: {
                username,
                full_name: fullName,
                prn,
            },
            attendance,
            cie_marks: cieMarks,
            scraped_at: new Date().toISOString(),
            cached: false,
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('[API] Error:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        return NextResponse.json({ detail: `Failed to fetch data: ${message}` }, { status: 500 });
    }
}

// Optional: Health check endpoint
export async function GET(): Promise<NextResponse<{ status: string }>> {
    return NextResponse.json({ status: 'healthy' });
}
