"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Download, AlertCircle, CheckCircle2 } from "lucide-react";
import { fetchStudentData, ContineoAPIError } from "@/lib/api/contineo";
import {
    mapCIEMarksToCalculatorFormat,
    SUBJECT_CODE_TO_NAME_MAP,
} from "@/lib/utils/mark-mapper";
import type { MappedMarks } from "@/types/contineo";

interface ContineoFetchButtonProps {
    readonly semester: "Sem3" | "Sem4" | "Sem5" | "Sem6";
    readonly onMarksFetched: (marks: MappedMarks) => void;
}

export default function ContineoFetchButton({
    semester,
    onMarksFetched,
}: ContineoFetchButtonProps) {
    const [isOpen, setIsOpen] = useState(false);

    // Credentials state
    const [username, setUsername] = useState("");
    const [fullName, setFullName] = useState("");
    const [prn, setPrn] = useState("");
    const [dobDay, setDobDay] = useState("");
    const [dobMonth, setDobMonth] = useState("");
    const [dobYear, setDobYear] = useState("");

    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingUser, setIsLoadingUser] = useState(false);
    const [userLoadError, setUserLoadError] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const loadUserDetails = async (usernameValue: string) => {
        if (!usernameValue.trim()) return;

        setIsLoadingUser(true);
        setUserLoadError(null);

        try {
            const response = await fetch(`/api/user/${usernameValue.trim()}`);
            if (!response.ok) {
                throw new Error('User not found in database');
            }

            const userData = await response.json();
            setFullName(userData.fullName);
            setPrn(userData.prn);
            setDobDay(userData.dobDay);
            setDobMonth(userData.dobMonth);
            setDobYear(userData.dobYear);
            console.log("✅ User details loaded from database");
        } catch (err) {
            setUserLoadError(err instanceof Error ? err.message : 'Failed to load user');
            console.error("❌ Error loading user:", err);
        } finally {
            setIsLoadingUser(false);
        }
    };

    // Auto-load user details when username changes (after user stops typing)
    useEffect(() => {
        const timer = setTimeout(() => {
            if (username.trim()) {
                loadUserDetails(username);
            }
        }, 500); // 500ms debounce

        return () => clearTimeout(timer);
    }, [username]);

    const handleFetch = async () => {
        // Validate inputs
        const errors: string[] = [];
        if (!username.trim()) errors.push("Username required");
        if (!fullName.trim()) errors.push("Full name required");
        if (!prn.trim()) errors.push("PRN required");
        if (!dobDay.trim()) errors.push("DOB day required");
        if (!dobMonth.trim()) errors.push("DOB month required");
        if (!dobYear.trim()) errors.push("DOB year required");

        if (errors.length > 0) {
            setError(errors.join(", "));
            return;
        }

        setIsLoading(true);
        setError(null);
        setSuccess(false);

        try {
            console.log("🔍 Fetching data from Edge Function...");

            // Call Edge Function with credentials
            const data = await fetchStudentData(
                username.trim(),
                false,
                {
                    prn: prn.trim(),
                    dobDay: dobDay.trim(),
                    dobMonth: dobMonth.trim(),
                    dobYear: dobYear.trim(),
                    fullName: fullName.trim(),
                }
            );

            console.log("📥 Fetched data:", data);
            console.log("🔑 Subject codes:", Object.keys(data.cie_marks));

            // Map marks to calculator format
            const mappedMarks = mapCIEMarksToCalculatorFormat(
                data.cie_marks,
                SUBJECT_CODE_TO_NAME_MAP
            );
            console.log("📊 Mapped marks:", mappedMarks);

            onMarksFetched(mappedMarks);
            setSuccess(true);

            // Auto-close dialog after success
            setTimeout(() => {
                setIsOpen(false);
                resetForm();
                setSuccess(false);
            }, 1500);
        } catch (err) {
            const errorMessage = err instanceof ContineoAPIError
                ? err.message
                : "Failed to fetch marks. Please check your credentials and try again.";
            setError(errorMessage);
            console.error("❌ Fetch error:", err);
        } finally {
            setIsLoading(false);
        }
    };

    const resetForm = () => {
        setUsername("");
        setFullName("");
        setPrn("");
        setDobDay("");
        setDobMonth("");
        setDobYear("");
        setError(null);
    };

    const handleOpenChange = (open: boolean) => {
        setIsOpen(open);
        if (!open) {
            resetForm();
                setUserLoadError(null);
        }
    };

    return (
        <>
            <Button
                variant="outline"
                onClick={() => setIsOpen(true)}
                className="w-full flex items-center gap-2"
            >
                <Download className="w-4 h-4" />
                Fetch from Contineo
            </Button>

            <Dialog open={isOpen} onOpenChange={handleOpenChange}>
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle>Fetch Your Marks</DialogTitle>
                        <DialogDescription>
                            Enter your Contineo credentials to fetch your latest marks and attendance.
                            Data is scraped directly from the portal (no API delay).
                        </DialogDescription>
                    </DialogHeader>

                    {userLoadError && (
                        <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>{userLoadError}</AlertDescription>
                        </Alert>
                    )}

                    {error && (
                        <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}

                    {success && (
                        <Alert variant="default" className="border-green-500 bg-green-50">
                            <CheckCircle2 className="h-4 w-4 text-green-600" />
                            <AlertDescription className="text-green-800">
                                ✅ Marks fetched successfully!
                            </AlertDescription>
                        </Alert>
                    )}

                    <div className="grid gap-4">
                        {/* Username */}
                        <div className="grid gap-2">
                            <Label htmlFor="username">Username</Label>
                            <Input
                                id="username"
                                placeholder="Your Contineo username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                disabled={isLoading || isLoadingUser}
                            />
                            {isLoadingUser && (
                                <p className="text-xs text-blue-500">🔄 Loading your details...</p>
                            )}
                        </div>

                        {/* Full Name */}
                        <div className="grid gap-2">
                            <Label htmlFor="fullname">Full Name</Label>
                            <Input
                                id="fullname"
                                placeholder="Your full name (as in portal)"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                disabled={isLoading || isLoadingUser}
                            />
                        </div>

                        {/* PRN */}
                        <div className="grid gap-2">
                            <Label htmlFor="prn">PRN</Label>
                            <Input
                                id="prn"
                                placeholder="Your PRN (8 digits)"
                                value={prn}
                                onChange={(e) => setPrn(e.target.value)}
                                disabled={isLoading || isLoadingUser}
                                maxLength={8}
                            />
                        </div>

                        {/* DOB */}
                        <div className="grid grid-cols-3 gap-2">
                            <div className="grid gap-2">
                                <Label htmlFor="day">Day</Label>
                                <Input
                                    id="day"
                                    placeholder="DD"
                                    value={dobDay}
                                    onChange={(e) => setDobDay(e.target.value)}
                                    disabled={isLoading || isLoadingUser}
                                    maxLength={2}
                                    type="number"
                                    min="1"
                                    max="31"
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="month">Month</Label>
                                <Input
                                    id="month"
                                    placeholder="MM"
                                    value={dobMonth}
                                    onChange={(e) => setDobMonth(e.target.value)}
                                    disabled={isLoading || isLoadingUser}
                                    maxLength={2}
                                    type="number"
                                    min="1"
                                    max="12"
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="year">Year</Label>
                                <Input
                                    id="year"
                                    placeholder="YYYY"
                                    value={dobYear}
                                    onChange={(e) => setDobYear(e.target.value)}
                                    disabled={isLoading || isLoadingUser}
                                    maxLength={4}
                                    type="number"
                                    min="1980"
                                    max={new Date().getFullYear()}
                                />
                            </div>
                        </div>

                        <p className="text-xs text-zinc-500">
                            🔒 Your credentials are sent securely to Vercel Edge Function only. Never stored.
                        </p>
                    </div>

                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => handleOpenChange(false)}
                            disabled={isLoading}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleFetch}
                            disabled={isLoading}
                            className="gap-2"
                        >
                            {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                            {isLoading ? "Fetching..." : "Fetch Marks"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
