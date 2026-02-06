interface Month {
    label: string;
    value: string;
}

interface Year {
    label: string;
    value: string;
}

export const monthsArray = (lan: string): Month[] => [
    { label: lan === "ar" ? "يناير" : "January", value: "1" },
    { label: lan === "ar" ? "فبراير" : "February", value: "2" },
    { label: lan === "ar" ? "مارس" : "March", value: "3" },
    { label: lan === "ar" ? "أبريل" : "April", value: "4" },
    { label: lan === "ar" ? "مايو" : "May", value: "5" },
    { label: lan === "ar" ? "يونيو" : "June", value: "6" },
    { label: lan === "ar" ? "يوليو" : "July", value: "7" },
    { label: lan === "ar" ? "أغسطس" : "August", value: "8" },
    { label: lan === "ar" ? "سبتمبر" : "September", value: "9" },
    { label: lan === "ar" ? "أكتوبر" : "October", value: "10" },
    { label: lan === "ar" ? "نوفمبر" : "November", value: "11" },
    { label: lan === "ar" ? "ديسمبر" : "December", value: "12" },
];

const currentYear = new Date().getFullYear();

// Initialize an empty array to store the years
const yearsArray: Year[] = [];

// Populate the array with the current year and the past 5 years
for (let i = 0; i < 6; i++) {
    yearsArray.push({
        label: (currentYear - i).toString(),
        value: (currentYear - i).toString(),
    });
}
export default yearsArray;
