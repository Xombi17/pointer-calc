// Utility to map API marks format to calculator format

import type {
    CIEMarks,
    CalculatorComponentMarks,
    MappedMarks,
} from "@/types/contineo";

/**
 * Subject name mappings from API subject codes to calculator subject names
 */
const SUBJECT_NAME_OVERRIDES: Record<string, string> = {};

/**
 * Maps API mark types to calculator field names
 */
function mapApiMarkToCalculatorField(
    apiMarks: CIEMarks[string]
): CalculatorComponentMarks {
    const calculatorMarks: CalculatorComponentMarks = {};

    // Map theory components
    if (apiMarks["TH-ISE1"] !== undefined) {
        calculatorMarks.ise1 = apiMarks["TH-ISE1"];
    }

    if (apiMarks.MSE !== undefined) {
        calculatorMarks.mse = apiMarks.MSE;
    }

    if (apiMarks["TH-ISE2"] !== undefined) {
        calculatorMarks.ise2 = apiMarks["TH-ISE2"];
    }

    if (apiMarks.ESE !== undefined) {
        calculatorMarks.ese = apiMarks.ESE;
    }

    // Combine practical marks (PR-ISE1 + PR-ISE2)
    const prIse1 = apiMarks["PR-ISE1"] || 0;
    const prIse2 = apiMarks["PR-ISE2"] || 0;

    // Combine tutorial marks (TU-ISE1 + TU-ISE2) - used for double minor courses
    const tuIse1 = apiMarks["TU-ISE1"] || 0;
    const tuIse2 = apiMarks["TU-ISE2"] || 0;

    // Use tutorial marks if available, otherwise practical marks
    if (tuIse1 || tuIse2) {
        calculatorMarks.practical_ise = tuIse1 + tuIse2;
    } else if (prIse1 || prIse2) {
        calculatorMarks.practical_ise = prIse1 + prIse2;
    }

    return calculatorMarks;
}

/**
 * Smart subject code to name mapping - handles all elective variations
 */
export function mapSubjectCodeToName(subjectCode: string): string {
    // Check exact match first
    if (SUBJECT_CODE_TO_NAME_MAP[subjectCode]) {
        return SUBJECT_CODE_TO_NAME_MAP[subjectCode];
    }

    // Handle Modern Indian Languages (all variations)
    if (subjectCode.includes('AEC') ||
        subjectCode.includes('KANNADA') ||
        subjectCode.includes('KAN') ||
        subjectCode.includes('HINDI') ||
        subjectCode.includes('MARATHI') ||
        subjectCode.includes('SANSKRIT') ||
        subjectCode.includes('TAMIL')) {
        return "Modern Indian Languages";
    }

    // Handle MDM courses
    if (subjectCode.includes('MDM') || subjectCode.includes('MDMBM')) {
        if (subjectCode.includes('1') || subjectCode.includes('BM1')) {
            return "MDM Course-1";
        } else if (subjectCode.includes('2') || subjectCode.includes('BM2')) {
            return "MDM Course-2";
        }
        return "MDM Course-1";
    }

    // Handle Open Electives
    if (subjectCode.includes('OE')) {
        return "Law for Engineers / Financial Planning";
    }

    // Handle Double Minor (25DM41, 25DM42, etc.)
    if (subjectCode.includes('DM') || subjectCode.startsWith('25DM')) {
        if (subjectCode.includes('41') || subjectCode.endsWith('1')) {
            return "Double Minor Course-1";
        } else if (subjectCode.includes('42') || subjectCode.endsWith('2')) {
            return "Double Minor Course-2";
        }
        return "Double Minor Course";
    }

    return subjectCode;
}

/**
 * Maps API CIE marks to calculator format
 */
export function mapCIEMarksToCalculatorFormat(
    cieMarks: CIEMarks,
    _subjectCodeToNameMap?: Record<string, string>
): MappedMarks {
    const mapped: MappedMarks = {};

    for (const [subjectCode, apiMarks] of Object.entries(cieMarks)) {
        // Use smart mapping function
        let subjectName = mapSubjectCodeToName(subjectCode);
        subjectName = SUBJECT_NAME_OVERRIDES[subjectName] || subjectName;
        mapped[subjectName] = mapApiMarkToCalculatorField(apiMarks);
    }

    return mapped;
}

/**
 * Filters marks by semester (DISABLED - returns all marks)
 */
export function filterMarksBySemester(
    cieMarks: CIEMarks,
    semester: "Sem3" | "Sem4" | "Sem5" | "Sem6"
): CIEMarks {
    // For now, return all marks without filtering
    return cieMarks;
}

/**
 * Subject code to name mapping - Core subjects only
 */
export const SUBJECT_CODE_TO_NAME_MAP: Record<string, string> = {
    // Semester 3 (SE)
    "25BSC12CE05": "Discrete Mathematics and Graph Theory",  // 100 marks, 2 credits
    "25PCC12CE05": "Computer Organization and Architecture",
    "25PCC12CE06": "Data Structures",
    "25PCC12CE07": "Object Oriented Programming with JAVA",
    "25VEC12CE01": "Human Values and Professional Ethics",
    "25AEC12CE023": "Modern Indian Languages", // Kannada

    // Semester 4 (SE)
    "25BSC12CE06": "Linear Algebra and Business Statistics",
    "25PCC12CE08": "Database Management Systems",
    "25PCC12CE09": "Analysis of Algorithm",
    "25PCC12CE10": "Operating Systems",

    // Semester 5 (TE)
    "25PCC13CE11": "Computer Network",
    "25PCC13CE12": "Theory of Computer Science",
    "25PCC13CE13": "Operating Systems",
    "25PCC13CE14": "Data Warehousing and Mining",
    "25PEC13CE16": "Human Machine Interface",
    "25PECL13CE14": "Innovative Product Development Lab Phase 1",

    // Semester 6 (TE)
    "CSC601": "System Programming & Compiler Construction",
    "CSC602": "Cryptography and System Security",
    "CSC603": "Mobile Computing",
    "CSC604": "Artificial Intelligence",
    "CSL601": "SPCC Lab",
    "CSL602": "CSS Lab",
    "CSL603": "MC Lab",
    "CSL604": "AI Lab",
    "CSL605": "Skill-Based Lab",
    "CSM601": "Mini Project 2B",
};

/**
 * Get max marks for a subject based on its code
 * COA (Computer Organization): 150 marks, 3 credits
 * MDM (Modern Data Management): 100 marks, 2 credits
 * FPTI/Law: 100 marks, 2 credits
 * DS (Data Structures): 200 marks, 4 credits
 * Default: 150 marks, 3 credits
 */
export function getSubjectMaxMarks(subjectCode: string, totalMarks: number): { maxMarks: number; credits: number } {
    // DSGT - Discrete Mathematics and Graph Theory (100 marks, 2 credits) - Check first
    if (subjectCode.includes("BSC12CE05")) {
        return { maxMarks: 100, credits: 2 };
    }

    // COA - Computer Organization and Architecture (150 marks, 3 credits)
    if (subjectCode.includes("PCC12CE05") || subjectCode.includes("COA")) {
        return { maxMarks: 150, credits: 3 };
    }

    // Data Structures (200 marks, 4 credits)
    if (subjectCode.includes("CE06") || subjectCode.includes("DS")) {
        return { maxMarks: 200, credits: 4 };
    }

    // MDM Courses (100 marks, 2 credits)
    if (subjectCode.includes("MDM") || subjectCode.includes("MDMBM")) {
        return { maxMarks: 100, credits: 2 };
    }

    // FPTI / Law / Open Electives (100 marks, 2 credits)
    if (subjectCode.includes("OE") || subjectCode.includes("FPTI") || subjectCode.includes("LAW")) {
        return { maxMarks: 100, credits: 2 };
    }

    // Default: Use tiered system based on total marks (50 marks = 1 credit)
    if (totalMarks >= 151) {
        return { maxMarks: 200, credits: 4 };
    } else if (totalMarks >= 101) {
        return { maxMarks: 150, credits: 3 };
    } else if (totalMarks >= 51) {
        return { maxMarks: 100, credits: 2 };
    }
    return { maxMarks: 50, credits: 1 };
}
