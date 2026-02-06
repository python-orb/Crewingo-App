export function firstMessageBuilder(
    firstNumber: number | undefined,
    secondNumber: number | undefined,
    thirdNumber: number | undefined
) {
    return (
        "You have " +
        firstNumber +
        " days available out of " +
        secondNumber +
        " total days. You have " +
        thirdNumber +
        " already pending."
    );
}

export function secondMessageBuilder(firstNumber: number) {
    return "This time off request will result in " + firstNumber + " newly pending days";
}

export function thirdMessageBuilder(firstNumber: number) {
    return "You do not have enough available days to allocate " + firstNumber + " days required for this request";
}

export const invalidDates =
    "You have selected dates that are invalid. For example. dat(s) are in the past, or end date precedes the start date.";

export const overlap = "This request overlaps with a different request that you have pending or approved.";

export const resultZeroDaysPending = "This request only occupies days that are already non-working";
