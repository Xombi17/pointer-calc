"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Calculator, CheckCircle2, AlertCircle } from "lucide-react";
import type { FetchDataResponse } from "@/types/contineo";
import { getSubjectMaxMarks, mapSubjectCodeToName } from "@/lib/utils/mark-mapper";

interface Subject {
  code: string;
  name: string;
  credits: number;
  marks: number;
  maxMarks: number;
  pointer: number;
  autoFilled?: boolean;
}

interface ManualMarkEntryProps {
  readonly subject: Subject;
  readonly index: number;
  readonly onUpdate: (index: number, field: keyof Subject, value: unknown) => void;
  readonly onRemove: (index: number) => void;
}

function ManualMarkEntry({
  subject,
  index,
  onUpdate,
  onRemove,
}: ManualMarkEntryProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
      <div className="col-span-2 space-y-2">
        <Label className="text-zinc-400 text-xs">Subject</Label>
        <Input
          value={subject.name}
          onChange={(e) => onUpdate(index, "name", e.target.value)}
          className="bg-black border-zinc-800 text-white"
          placeholder="Subject name"
        />
      </div>
      <div className="space-y-2">
        <Label className="text-zinc-400 text-xs">Marks</Label>
        <Input
          type="number"
          value={subject.marks}
          onChange={(e) => {
            const marks = Number(e.target.value) || 0;
            onUpdate(index, "marks", marks);
          }}
          className="bg-black border-zinc-800 text-white"
          placeholder="0"
        />
      </div>
      <div className="space-y-2">
        <Label className="text-zinc-400 text-xs">Max</Label>
        <Input
          type="number"
          value={subject.maxMarks}
          disabled
          className="bg-zinc-800 border-zinc-700 text-white text-sm"
        />
      </div>
      <div className="space-y-2">
        <Label className="text-zinc-400 text-xs">Credits</Label>
        <Input
          type="number"
          value={subject.credits}
          disabled
          className="bg-zinc-800 border-zinc-700 text-white text-sm"
        />
      </div>
      <div className="flex items-end">
        <Button
          onClick={() => onRemove(index)}
          variant="outline"
          size="sm"
          className="w-full border-red-900 text-red-400 hover:bg-red-900/20"
        >
          Remove
        </Button>
      </div>
    </div>
  );
}

interface PointerCalculatorProps {
  readonly studentData: FetchDataResponse;
  readonly onBack: () => void;
}

function calculatePointer(marks: number, maxMarks: number): number {
  const ten = maxMarks * 0.85;
  const nine = maxMarks * 0.8;
  const eight = maxMarks * 0.7;
  const seven = maxMarks * 0.6;
  const six = maxMarks * 0.5;
  const five = maxMarks * 0.45;
  const four = maxMarks * 0.4;

  if (marks >= ten) return 10;
  if (marks >= nine) return 9;
  if (marks >= eight) return 8;
  if (marks >= seven) return 7;
  if (marks >= six) return 6;
  if (marks >= five) return 5;
  if (marks >= four) return 4;
  return 0;
}

export default function PointerCalculator({
  studentData,
  onBack,
}: PointerCalculatorProps) {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [sgpa, setSgpa] = useState(0);
  const [totalCredits, setTotalCredits] = useState(0);
  const [mode, setMode] = useState<"automatic" | "manual">("automatic");

  // Auto-fill subjects from fetched data
  useEffect(() => {
    const initialSubjects: Subject[] = [];

    for (const [code, marks] of Object.entries(studentData.cie_marks)) {
      // Calculate total marks directly
      const theoryIse = (marks["TH-ISE1"] || 0) + (marks["TH-ISE2"] || 0);
      const mse = marks.MSE || 0;
      const ese = marks.ESE || 0;
      const prIse = (marks["PR-ISE1"] || 0) + (marks["PR-ISE2"] || 0);
      const tuIse = (marks["TU-ISE1"] || 0) + (marks["TU-ISE2"] || 0);
      const cep = marks.CEP || 0;

      // Use tutorial marks if available, otherwise practical marks
      const practicalTotal = tuIse > 0 ? tuIse : prIse;

      const totalMarks = theoryIse + mse + ese + practicalTotal + cep;

      // Get subject-specific max marks and credits
      const { maxMarks, credits } = getSubjectMaxMarks(code, totalMarks);

      const pointer =
        totalMarks > 0 ? calculatePointer(totalMarks, maxMarks) : 0;

      initialSubjects.push({
        code,
        name: mapSubjectCodeToName(code),
        credits,
        marks: totalMarks,
        maxMarks,
        pointer,
        autoFilled: totalMarks > 0,
      });
    }

    setSubjects(initialSubjects);
  }, [studentData]);

  // Calculate SGPA whenever subjects change
  useEffect(() => {
    let totalPoints = 0;
    let totalCreds = 0;

    for (const subject of subjects) {
      if (subject.marks > 0) {
        totalPoints += subject.pointer * subject.credits;
        totalCreds += subject.credits;
      }
    }

    setTotalCredits(totalCreds);
    setSgpa(totalCreds > 0 ? totalPoints / totalCreds : 0);
  }, [subjects]);

  const updateSubject = (index: number, field: keyof Subject, value: any) => {
    const updated = [...subjects];
    updated[index] = { ...updated[index], [field]: value };

    // Recalculate pointer if marks or maxMarks changed
    if (field === "marks" || field === "maxMarks") {
      const marks = field === "marks" ? value : updated[index].marks;
      const maxMarks = field === "maxMarks" ? value : updated[index].maxMarks;
      updated[index].pointer = marks > 0 ? calculatePointer(marks, maxMarks) : 0;
      updated[index].autoFilled = false;
    }

    setSubjects(updated);
  };

  const addSubject = () => {
    setSubjects([
      ...subjects,
      {
        code: `SUB${subjects.length + 1}`,
        name: "New Subject",
        credits: 3,
        marks: 0,
        maxMarks: 150,
        pointer: 0,
        autoFilled: false,
      },
    ]);
  };

  const removeSubject = (index: number) => {
    setSubjects(subjects.filter((_, i) => i !== index));
  };

  const getPointerColor = (pointer: number) => {
    if (pointer >= 9) return "text-emerald-500";
    if (pointer >= 7) return "text-blue-500";
    if (pointer >= 5) return "text-yellow-500";
    if (pointer >= 4) return "text-orange-500";
    return "text-red-500";
  };

  const getSGPABadgeColor = (sgpa: number) => {
    if (sgpa >= 9) return "bg-emerald-500";
    if (sgpa >= 7) return "bg-blue-500";
    if (sgpa >= 5) return "bg-yellow-500";
    return "bg-zinc-500";
  };

  const getGradeFromSGPA = (score: number) => {
    if (score >= 9) return "A+";
    if (score >= 7) return "A";
    if (score >= 5) return "B";
    if (score >= 4) return "C";
    return "F";
  };

  return (
    <div className="min-h-screen bg-black text-zinc-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between animate-in fade-in slide-in-from-top-4 duration-700">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={onBack}
              className="border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                <Calculator className="h-8 w-8" />
                SGPA Calculator
              </h1>
              <p className="text-zinc-400 mt-1">Calculate your semester grade point average</p>
            </div>
          </div>
          <Badge className={`${getSGPABadgeColor(sgpa)} text-white text-lg px-4 py-2`}>
            SGPA: {sgpa.toFixed(2)}
          </Badge>
        </div>

        {/* Mode Toggle */}
        <Card className="border-zinc-800 bg-zinc-900/50 backdrop-blur-sm animate-in fade-in slide-in-from-bottom-4 duration-700">
          <CardContent className="pt-6">
            <div className="flex items-center justify-center gap-2">
              <Button
                onClick={() => setMode("manual")}
                variant={mode === "manual" ? "default" : "outline"}
                className={mode === "manual" ? "bg-white text-black" : "border-zinc-800 bg-zinc-900 text-zinc-300"}
              >
                Manual Entry
              </Button>
              <Button
                onClick={() => setMode("automatic")}
                variant={mode === "automatic" ? "default" : "outline"}
                className={mode === "automatic" ? "bg-white text-black" : "border-zinc-800 bg-zinc-900 text-zinc-300"}
              >
                Auto-fill from Contineo
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Stats Summary */}
        <Card className="border-zinc-800 bg-zinc-900/50 backdrop-blur-sm animate-in fade-in slide-in-from-bottom-4 duration-700">
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center">
                <p className="text-zinc-500 text-sm">Total Subjects</p>
                <p className="text-2xl font-bold text-white">{subjects.length}</p>
              </div>
              <div className="text-center">
                <p className="text-zinc-500 text-sm">Total Credits</p>
                <p className="text-2xl font-bold text-white">{totalCredits}</p>
              </div>
              <div className="text-center">
                <p className="text-zinc-500 text-sm">Auto-Filled</p>
                <p className="text-2xl font-bold text-emerald-500">
                  {subjects.filter((s) => s.autoFilled).length}
                </p>
              </div>
              <div className="text-center">
                <p className="text-zinc-500 text-sm">Grade</p>
                <p className="text-2xl font-bold text-white">
                  {getGradeFromSGPA(sgpa)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Subjects List */}
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-150">
          {subjects.map((subject, index) => (
            <Card
              key={subject.code}
              className={`border-zinc-800 bg-zinc-900/50 backdrop-blur-sm hover:border-zinc-700 transition-all ${
                subject.autoFilled && mode === "automatic" ? "border-l-4 border-l-emerald-500" : ""
              }`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg text-white flex items-center gap-2">
                      {subject.name}
                      {subject.autoFilled && mode === "automatic" && (
                        <Badge variant="outline" className="border-emerald-500 text-emerald-500">
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          Auto-filled
                        </Badge>
                      )}
                    </CardTitle>
                    <CardDescription className="text-zinc-500 font-mono text-xs mt-1">
                      {subject.code}
                    </CardDescription>
                  </div>
                  <Badge className={`${getPointerColor(subject.pointer)} bg-zinc-800 text-2xl px-3 py-1`}>
                    {subject.pointer}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                {mode === "automatic" ? (
                  // Automatic mode - simple view
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor={`name-${index}`} className="text-zinc-400 text-xs">
                        Subject Name
                      </Label>
                      <Input
                        id={`name-${index}`}
                        value={subject.name}
                        onChange={(e) => updateSubject(index, "name", e.target.value)}
                        className="bg-black border-zinc-800 text-white"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`credits-${index}`} className="text-zinc-400 text-xs">
                        Credits
                      </Label>
                      <Input
                        id={`credits-${index}`}
                        type="number"
                        value={subject.credits}
                        onChange={(e) => updateSubject(index, "credits", Number(e.target.value))}
                        className="bg-black border-zinc-800 text-white"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`marks-${index}`} className="text-zinc-400 text-xs">
                        Total Marks
                      </Label>
                      <Input
                        id={`marks-${index}`}
                        type="number"
                        value={subject.marks}
                        onChange={(e) => updateSubject(index, "marks", Number(e.target.value))}
                        className="bg-black border-zinc-800 text-white"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`max-${index}`} className="text-zinc-400 text-xs">
                        Max Marks
                      </Label>
                      <Input
                        id={`max-${index}`}
                        type="number"
                        value={subject.maxMarks}
                        onChange={(e) => updateSubject(index, "maxMarks", Number(e.target.value))}
                        className="bg-black border-zinc-800 text-white"
                      />
                    </div>
                    <div className="flex items-end">
                      <Button
                        onClick={() => removeSubject(index)}
                        variant="outline"
                        className="w-full border-red-900 text-red-400 hover:bg-red-900/20"
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                ) : (
                  // Manual mode - detailed ISE/MSE/ESE entry
                  <ManualMarkEntry
                    subject={subject}
                    index={index}
                    onUpdate={updateSubject}
                    onRemove={removeSubject}
                  />
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Add Subject Button */}
        <Button
          onClick={addSubject}
          variant="outline"
          className="w-full border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
        >
          + Add Subject
        </Button>

        {/* Note */}
        <Card className="border-zinc-800 bg-blue-900/10 backdrop-blur-sm">
          <CardContent className="pt-6 flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-blue-400 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-zinc-300">
              <p className="font-semibold text-blue-400 mb-1">Auto-fill from Contineo</p>
              <p className="text-zinc-400">
                Subjects with marks are automatically filled from your Contineo data, You can edit any field manually or add additional subjects as needed.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
