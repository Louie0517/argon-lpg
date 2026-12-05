export const registrationLimits = {
    fullnameMax: 150,
    emailMax: 150,
    passwordMin: 15,
    passwordMax: 128,
} as const;

export function inspectRegistration(input:unknown){
    if (typeof input !== "object" || input === null) {
        return { message: "Enter your name, email, and password." };
    }

    const fields = input as Record<string, unknown>;
    const fullName = typeof fields.fullName === "string" ? fields.fullName.trim() : "";
    const email = typeof fields.email === "string" ? fields.email.trim().toLowerCase() : "";
    const password = typeof fields.password === "string" ? fields.password : "";

    const { fullnameMax, emailMax, passwordMin, passwordMax } = registrationLimits;

    if (!fullName || fullName.length > fullnameMax) {
        return { message: `Enter your full name using up to ${fullnameMax} characters.` };
    }

    if (email.length > emailMax || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return { message: `Enter a valid email address using up to ${emailMax} characters.` };
    }

    if (password.length < passwordMin || password.length > passwordMax) {
        return { message: `Use ${passwordMin}–${passwordMax} characters for your password.` };
    }

    return { fullName, email, password };
}
