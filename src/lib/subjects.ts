/**
 * Complete subject configuration for all branches and semesters
 */

export interface SubjectConfig {
  courseCode: string;
  name: string;
  credits: number;
  maxMarks: number;
  placeholder: boolean;
}

export type Branch = 'Computer' | 'CSE' | 'ECS' | 'Mechanical';
export type Semester = 'FE' | 'SE' | 'TE';

// FE (First Year) Subjects - Common for all branches
export const FE_SUBJECTS: Record<Branch, SubjectConfig[]> = {
  Computer: [
    {
      courseCode: "25BSC11CE01",
      name: "Matrices and Differential Calculus",
      credits: 3,
      maxMarks: 150,
      placeholder: true,
    },
    {
      courseCode: "25BSC11CE04",
      name: "Engineering Chemistry",
      credits: 3,
      maxMarks: 150,
      placeholder: true,
    },
    {
      courseCode: "25ESC11CE03",
      name: "Programming Fundamentals",
      credits: 4,
      maxMarks: 200,
      placeholder: true,
    },
    {
      courseCode: "25PCC11CE03",
      name: "Digital Electronics",
      credits: 3,
      maxMarks: 150,
      placeholder: true,
    },
    {
      courseCode: "25PCC11CE01",
      name: "Innovation and Design Thinking",
      credits: 1,
      maxMarks: 50,
      placeholder: false,
    },
    {
      courseCode: "25PCC11CE04",
      name: "Essential Psychomotor Skills for Engineers",
      credits: 2,
      maxMarks: 100,
      placeholder: false,
    },
    {
      courseCode: "25PCC11CE02",
      name: "Essential Computing Skills for Engineers",
      credits: 2,
      maxMarks: 100,
      placeholder: false,
    },
    {
      courseCode: "25IKS11CE01",
      name: "Indian Knowledge System",
      credits: 2,
      maxMarks: 100,
      placeholder: false,
    },
  ],
  CSE: [
    {
      courseCode: "25BSC11CS01",
      name: "Matrices and Differential Calculus",
      credits: 3,
      maxMarks: 150,
      placeholder: true,
    },
    {
      courseCode: "25BSC11CS02",
      name: "Engineering Physics",
      credits: 3,
      maxMarks: 150,
      placeholder: true,
    },
    {
      courseCode: "25ESC11CS01",
      name: "Engineering Graphics",
      credits: 3,
      maxMarks: 150,
      placeholder: true,
    },
    {
      courseCode: "25ESC11CS02",
      name: "Programming Fundamentals",
      credits: 4,
      maxMarks: 200,
      placeholder: true,
    },
    {
      courseCode: "25PCC11CS01",
      name: "Innovation and Design Thinking",
      credits: 1,
      maxMarks: 50,
      placeholder: false,
    },
    {
      courseCode: "25PCC11CS02",
      name: "Essential Computing Skills for Engineers",
      credits: 1,
      maxMarks: 50,
      placeholder: false,
    },
    {
      courseCode: "25VSE11CS01",
      name: "Measuring Instruments and Testing Tools",
      credits: 2,
      maxMarks: 100,
      placeholder: false,
    },
    {
      courseCode: "25AEC11CS01",
      name: "Art of Communication",
      credits: 2,
      maxMarks: 100,
      placeholder: false,
    },
  ],
  ECS: [
    {
      courseCode: "25BSC11CS01",
      name: "Matrices and Differential Calculus",
      credits: 3,
      maxMarks: 150,
      placeholder: true,
    },
    {
      courseCode: "25BSC11EC02",
      name: "Fundamentals of Electromagnetics and Semiconductor Devices",
      credits: 3,
      maxMarks: 150,
      placeholder: true,
    },
    {
      courseCode: "25ESC11CS01",
      name: "Engineering Graphics",
      credits: 3,
      maxMarks: 150,
      placeholder: true,
    },
    {
      courseCode: "25ESC11CS02",
      name: "Programming Fundamentals",
      credits: 4,
      maxMarks: 200,
      placeholder: true,
    },
    {
      courseCode: "25PCC11CS01",
      name: "Innovation and Design Thinking",
      credits: 1,
      maxMarks: 50,
      placeholder: false,
    },
    {
      courseCode: "25PCC11CS02",
      name: "Essential Computing Skills for Engineers",
      credits: 1,
      maxMarks: 50,
      placeholder: false,
    },
    {
      courseCode: "25VSE11CS01",
      name: "Measuring Instruments and Testing Tools",
      credits: 2,
      maxMarks: 100,
      placeholder: false,
    },
    {
      courseCode: "25AEC11CS01",
      name: "Art of Communication",
      credits: 2,
      maxMarks: 100,
      placeholder: false,
    },
  ],
  Mechanical: [
    {
      courseCode: "25BSC11ME01",
      name: "Matrices and Differential Calculus",
      credits: 3,
      maxMarks: 150,
      placeholder: true,
    },
    {
      courseCode: "25BSC11ME04",
      name: "Engineering Chemistry",
      credits: 3,
      maxMarks: 150,
      placeholder: true,
    },
    {
      courseCode: "25ESC11ME03",
      name: "Programming Fundamentals",
      credits: 4,
      maxMarks: 200,
      placeholder: true,
    },
    {
      courseCode: "25PCC11ME03",
      name: "Basic Manufacturing Process",
      credits: 3,
      maxMarks: 150,
      placeholder: true,
    },
    {
      courseCode: "25PCC11ME01",
      name: "Innovation and Design Thinking",
      credits: 1,
      maxMarks: 50,
      placeholder: false,
    },
    {
      courseCode: "25PCC11ME04",
      name: "Essential Psychomotor Skills for Engineers",
      credits: 2,
      maxMarks: 100,
      placeholder: false,
    },
    {
      courseCode: "25PCC11ME02",
      name: "Essential Computing Skills for Engineers",
      credits: 2,
      maxMarks: 100,
      placeholder: false,
    },
    {
      courseCode: "25IKS11ME01",
      name: "Indian Knowledge System",
      credits: 2,
      maxMarks: 100,
      placeholder: false,
    },
  ],
};

// SE (Second Year) Subjects
export const SE_SUBJECTS: Record<string, SubjectConfig[]> = {
  Computer: [
    {
      courseCode: "25BSC12CE05",
      name: "Discrete Mathematics and Graph Theory",
      credits: 2,
      maxMarks: 100,
      placeholder: true,
    },
    {
      courseCode: "25PCC12CE05",
      name: "Computer Organization and Architecture",
      credits: 3,
      maxMarks: 150,
      placeholder: true,
    },
    {
      courseCode: "25PCC12CE06",
      name: "Data Structures",
      credits: 4,
      maxMarks: 200,
      placeholder: true,
    },
    {
      courseCode: "25PCC12CE07",
      name: "Object Oriented Programming with JAVA",
      credits: 1,
      maxMarks: 50,
      placeholder: false,
    },
    {
      courseCode: "25OE13CE1X",
      name: "Open Elective",
      credits: 2,
      maxMarks: 100,
      placeholder: true,
    },
    {
      courseCode: "25MDM",
      name: "MDM Course",
      credits: 2,
      maxMarks: 100,
      placeholder: false,
    },
    {
      courseCode: "25AEC12CE02X",
      name: "Modern Indian Languages",
      credits: 2,
      maxMarks: 100,
      placeholder: false,
    },
    {
      courseCode: "25VEC12CE01",
      name: "Human Values and Professional Ethics",
      credits: 2,
      maxMarks: 100,
      placeholder: false,
    },
  ],
  CSE: [
    {
      courseCode: "25BSC12CS05",
      name: "Discrete Maths and Statistics",
      credits: 2,
      maxMarks: 100,
      placeholder: true,
    },
    {
      courseCode: "25PCC12CS05",
      name: "Analysis of Algorithms",
      credits: 3,
      maxMarks: 150,
      placeholder: true,
    },
    {
      courseCode: "25PCC12CS06",
      name: "Data Structure",
      credits: 4,
      maxMarks: 200,
      placeholder: true,
    },
    {
      courseCode: "25PCC12CS07",
      name: "Object Oriented Programming with JAVA",
      credits: 1,
      maxMarks: 50,
      placeholder: false,
    },
    {
      courseCode: "25OE01",
      name: "Open Elective",
      credits: 2,
      maxMarks: 100,
      placeholder: true,
    },
    {
      courseCode: "25MDM",
      name: "MDM Course",
      credits: 2,
      maxMarks: 100,
      placeholder: false,
    },
    {
      courseCode: "25AEC12CS02X",
      name: "Modern Indian Language",
      credits: 2,
      maxMarks: 100,
      placeholder: false,
    },
    {
      courseCode: "25VEC12CS01",
      name: "Human Values and Professional Ethics",
      credits: 2,
      maxMarks: 100,
      placeholder: false,
    },
  ],
  ECS: [
    {
      courseCode: "25PCC12EC05",
      name: "Electronic Devices",
      credits: 3,
      maxMarks: 150,
      placeholder: true,
    },
    {
      courseCode: "25PCC12EC06",
      name: "Computer Organization and Architecture",
      credits: 3,
      maxMarks: 150,
      placeholder: true,
    },
    {
      courseCode: "25PCC12EC07",
      name: "Database Management System",
      credits: 3,
      maxMarks: 150,
      placeholder: true,
    },
    {
      courseCode: "25PCC12EC08",
      name: "Object Oriented Programming with JAVA",
      credits: 1,
      maxMarks: 50,
      placeholder: false,
    },
    {
      courseCode: "25OE1X",
      name: "Open Elective",
      credits: 2,
      maxMarks: 100,
      placeholder: true,
    },
    {
      courseCode: "25MDM",
      name: "MDM Course",
      credits: 2,
      maxMarks: 100,
      placeholder: false,
    },
    {
      courseCode: "25EEM12EC1X",
      name: "Modern Indian Language",
      credits: 2,
      maxMarks: 100,
      placeholder: false,
    },
    {
      courseCode: "25VEC12EC01",
      name: "Human Values and Professional Ethics",
      credits: 2,
      maxMarks: 100,
      placeholder: false,
    },
  ],
  Mechanical: [
    {
      courseCode: "25BSC12ME05",
      name: "Statistical Techniques and Partial Differential Equations",
      credits: 3,
      maxMarks: 150,
      placeholder: true,
    },
    {
      courseCode: "25PCC12ME05",
      name: "Advanced Manufacturing Processes",
      credits: 2,
      maxMarks: 100,
      placeholder: true,
    },
    {
      courseCode: "25PCC12ME06",
      name: "Engineering Mechanics",
      credits: 4,
      maxMarks: 200,
      placeholder: true,
    },
    {
      courseCode: "25PCC12ME07",
      name: "Machine Shop Practice",
      credits: 1,
      maxMarks: 50,
      placeholder: false,
    },
    {
      courseCode: "25OE1X",
      name: "Open Elective",
      credits: 2,
      maxMarks: 100,
      placeholder: true,
    },
    {
      courseCode: "25MDM",
      name: "MDM Course",
      credits: 2,
      maxMarks: 100,
      placeholder: false,
    },
    {
      courseCode: "25AEC12ME02X",
      name: "Modern Indian Language",
      credits: 2,
      maxMarks: 100,
      placeholder: false,
    },
    {
      courseCode: "25VEC12ME01",
      name: "Human Values and Professional Ethics",
      credits: 2,
      maxMarks: 100,
      placeholder: false,
    },
  ],
};

// TE (Third Year) Subjects
export const TE_SUBJECTS: Record<string, SubjectConfig[]> = {
  Computer: [
    {
      courseCode: "25PCC13CE11",
      name: "Computer Network",
      credits: 3,
      maxMarks: 150,
      placeholder: true,
    },
    {
      courseCode: "25PCC13CE12",
      name: "Theory of Computer Science and Compiler Construction",
      credits: 3,
      maxMarks: 150,
      placeholder: true,
    },
    {
      courseCode: "25PCC13CE13",
      name: "Operating System with System Programming",
      credits: 3,
      maxMarks: 150,
      placeholder: true,
    },
    {
      courseCode: "25PCC13CE14",
      name: "Data Warehousing and Mining",
      credits: 3,
      maxMarks: 150,
      placeholder: true,
    },
    {
      courseCode: "25PEC13CE1X",
      name: "Program Elective Course",
      credits: 3,
      maxMarks: 150,
      placeholder: true,
    },
    {
      courseCode: "25PECL13CE1X",
      name: "Program Elective Lab",
      credits: 1,
      maxMarks: 50,
      placeholder: false,
    },
    {
      courseCode: "25MDM4X",
      name: "MDM",
      credits: 2,
      maxMarks: 100,
      placeholder: false,
    },
    {
      courseCode: "25OE04X",
      name: "Open Elective-4",
      credits: 2,
      maxMarks: 100,
      placeholder: true,
    },
  ],
  CSE: [
    {
      courseCode: "25PCC13CS11",
      name: "Operating System",
      credits: 3,
      maxMarks: 150,
      placeholder: true,
    },
    {
      courseCode: "25PCC13CS12",
      name: "Computer Network",
      credits: 3,
      maxMarks: 150,
      placeholder: true,
    },
    {
      courseCode: "25PCC13CS13",
      name: "Artificial Intelligence",
      credits: 3,
      maxMarks: 150,
      placeholder: true,
    },
    {
      courseCode: "25PCC13CS14",
      name: "Machine Learning",
      credits: 1,
      maxMarks: 50,
      placeholder: false,
    },
    {
      courseCode: "25PCC13CS15",
      name: "Theoretical Computer Science",
      credits: 3,
      maxMarks: 150,
      placeholder: true,
    },
    {
      courseCode: "25PEC1CSXX",
      name: "Program Elective Course",
      credits: 3,
      maxMarks: 150,
      placeholder: true,
    },
    {
      courseCode: "25MDM03X",
      name: "MDM",
      credits: 2,
      maxMarks: 100,
      placeholder: false,
    },
    {
      courseCode: "25OECS3X",
      name: "Open Elective-4",
      credits: 2,
      maxMarks: 100,
      placeholder: true,
    },
  ],
  ECS: [
    {
      courseCode: "25PCC13EC11",
      name: "Control Systems",
      credits: 3,
      maxMarks: 150,
      placeholder: true,
    },
    {
      courseCode: "25PCC13EC12",
      name: "Computer Networks",
      credits: 3,
      maxMarks: 150,
      placeholder: true,
    },
    {
      courseCode: "25PCC13EC13",
      name: "Artificial Intelligence",
      credits: 3,
      maxMarks: 150,
      placeholder: true,
    },
    {
      courseCode: "25PCC13EC14",
      name: "Analysis of Algorithms",
      credits: 1,
      maxMarks: 50,
      placeholder: false,
    },
    {
      courseCode: "25PCC13EC15",
      name: "Data Warehousing and Mining",
      credits: 2,
      maxMarks: 100,
      placeholder: true,
    },
    {
      courseCode: "25PEC13ECXX",
      name: "Program Elective Course",
      credits: 3,
      maxMarks: 150,
      placeholder: true,
    },
    {
      courseCode: "25PECL13ECXX",
      name: "Program Elective Lab",
      credits: 1,
      maxMarks: 50,
      placeholder: false,
    },
    {
      courseCode: "25MDM03",
      name: "MDM",
      credits: 2,
      maxMarks: 100,
      placeholder: false,
    },
    {
      courseCode: "25OEEC41",
      name: "Cloud Computing",
      credits: 2,
      maxMarks: 100,
      placeholder: true,
    },
  ],
  Mechanical: [
    {
      courseCode: "25PCC13ME11",
      name: "Applied Thermodynamics",
      credits: 3,
      maxMarks: 150,
      placeholder: true,
    },
    {
      courseCode: "25PCC13ME12",
      name: "Theory of Machines",
      credits: 3,
      maxMarks: 150,
      placeholder: true,
    },
    {
      courseCode: "25PCC13ME13",
      name: "Metrology and Quality Engineering",
      credits: 3,
      maxMarks: 150,
      placeholder: true,
    },
    {
      courseCode: "25PCC13ME14",
      name: "CAD/CAM and FEA",
      credits: 2,
      maxMarks: 100,
      placeholder: true,
    },
    {
      courseCode: "25PCC13ME15",
      name: "FEA and CFD Lab",
      credits: 1,
      maxMarks: 50,
      placeholder: false,
    },
    {
      courseCode: "25PEC13MEXX",
      name: "Program Elective Course",
      credits: 3,
      maxMarks: 150,
      placeholder: true,
    },
    {
      courseCode: "25PECL13MEXX",
      name: "Program Elective Lab",
      credits: 1,
      maxMarks: 50,
      placeholder: false,
    },
    {
      courseCode: "25MDM0X",
      name: "MDM",
      credits: 2,
      maxMarks: 100,
      placeholder: false,
    },
    {
      courseCode: "25OE03X",
      name: "Open Elective-4",
      credits: 2,
      maxMarks: 100,
      placeholder: true,
    },
  ],
};

/**
 * Get subjects for a specific semester and branch
 */
export function getSubjectsForSemester(
  semester: Semester,
  branch: Branch
): SubjectConfig[] {
  if (semester === 'FE') {
    return FE_SUBJECTS[branch] || [];
  } else if (semester === 'SE') {
    return SE_SUBJECTS[branch] || [];
  } else {
    return TE_SUBJECTS[branch] || [];
  }
}
