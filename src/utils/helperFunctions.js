export function calculateTimeDifference(startTime, endTime) {
    // Split the time values into hours and minutes
    const [startHour, startMinute] = startTime.split(":").map(Number);
    const [endHour, endMinute] = endTime.split(":").map(Number);

    // Calculate the difference in minutes
    const totalStartMinutes = startHour * 60 + startMinute;
    let totalEndMinutes = endHour * 60 + endMinute;
    if (totalEndMinutes < totalStartMinutes) {
        // If the clock-out time is earlier than the clock-in time, it's the next day
        // Adjust the clock-out time to account for crossing midnight
        totalEndMinutes += 24 * 60; // Add 24 hours' worth of minutes
    }

    const timeDifferenceMinutes = totalEndMinutes - totalStartMinutes;

    // Calculate hours and minutes from the difference
    const hours = Math.floor(timeDifferenceMinutes / 60);
    const minutes = timeDifferenceMinutes % 60;

    // Format hours and minutes as two-digit strings
    const formattedHours = String(hours).padStart(2, "0");
    const formattedMinutes = String(minutes).padStart(2, "0");

    // Return the result in "hh:mm" format
    return `${formattedHours}:${formattedMinutes}`;
}
const formatTime = time => {
    // Split the time into hours and minutes
    const [hours, minutes] = time.split(":");

    // Check if hours have a single digit and prepend '0' if necessary
    const formattedHours = hours.length === 1 ? `0${hours}` : hours;
    const formattedMinutes = minutes.length === 1 ? `0${minutes}` : minutes;

    // Return the formatted time
    return `${formattedHours}:${formattedMinutes}`;
};
export function FormatTime(text) {
    const timePattern = /^([0-9]{1,2}):([0-9]{2})$/;
    if (timePattern.test(text)) {
        // Format the time if it's in the correct format
        return formatTime(text);
    } else {
        // Update the input without formatting if not in the correct format
        return text;
    }
}
export function containsOnlyNumbers(str) {
    return /^[0-9]+$/.test(str);
}

export function isWorkingHoursExceeded(expectedInTime, expectedOutTime, actualInTime, actualOutTime) {
    const actualWorkedHours = calculateTimeDifference(actualInTime, actualOutTime);
    const expectedWorkedHours = calculateTimeDifference(expectedInTime, expectedOutTime);
    const [expectedHours, expectedMinute] = expectedWorkedHours?.split(":").map(Number);
    const [actualHours, actualMinute] = actualWorkedHours?.split(":").map(Number);
    // const expectedWorkedHours = expectedOutHour - expectedInHour;
    if (actualHours < expectedHours) return false;
    return true;
}
