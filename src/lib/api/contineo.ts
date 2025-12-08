// API client - Now uses Next.js API routes exclusively

import type {
    FetchDataResponse,
    RegisterUserData,
    ContineoError,
    FetchCredentials,
} from "@/types/contineo";

class ContineoAPIError extends Error {
    status?: number;

    constructor(message: string, status?: number) {
        super(message);
        this.name = "ContineoAPIError";
        this.status = status;
    }
}

async function handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
        const error: ContineoError = await response.json().catch(() => ({
            detail: `HTTP ${response.status}: ${response.statusText}`,
        }));
        throw new ContineoAPIError(error.detail, response.status);
    }
    return response.json();
}

/**
 * Fetch student data (attendance + CIE marks) from Contineo portal
 * Always uses Next.js API route
 */
export async function fetchStudentData(
    username: string,
    forceRefresh: boolean = false,
    credentials?: FetchCredentials
): Promise<FetchDataResponse> {
    const response = await fetch("/api/fetch-student-data", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            username,
            prn: credentials?.prn,
            dobDay: credentials?.dobDay,
            dobMonth: credentials?.dobMonth,
            dobYear: credentials?.dobYear,
            fullName: credentials?.fullName,
            forceRefresh,
        }),
    });

    return handleResponse<FetchDataResponse>(response);
}

/**
 * Register a new user in the system
 * Stores user credentials in database for future fetches
 */
export async function registerUser(data: RegisterUserData): Promise<{ message: string; username: string }> {
    // This function is now handled by directly adding users to the database
    // Registration happens via the Prisma database, not an API call
    throw new Error("Registration should be done via database scripts. Use scripts/add-user.js");
}

export { ContineoAPIError };
