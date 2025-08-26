import { Box, Button, IconButton, Typography } from '@mui/material';
import moment from 'moment';
import React from 'react'
import { useTranslation } from 'react-i18next';
import CloseIcon from "@mui/icons-material/Close";
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import ValidationTooltip from '../../../components/core-module/validation-tooltip/ValidationTooltip';
import { DayPicker } from 'react-day-picker';

export default function ArrivalDateCalendar({ formik, isMobile, toggleCalendarVisibility, index, calendarVisibility, calendarRef, handlePrevMonth, handleNextMonth, currentMonth, doneSelectDate, handleDateChange, formatWeekdayName, setCurrentMonth, setCalendarVisibility }: any) {
    const { t } = useTranslation();
    const isRTL = localStorage.getItem("isRtl") === "true";
    return (
        <Box
            onClick={() => formik.setFieldValue('tripType', 'roundtrip')}
            sx={{
                position: "relative",
                width: { xs: "100%", sm: "30%" },
                border:
                    formik.submitCount > 0 && formik.touched.returnDate && formik.errors.returnDate
                        ? "1px solid red"
                        : "1px solid transparent",
            }}
        >
            <Box
                className="rounded-sm bg-[#fff] shadow-md "
                sx={{
                    height: { xs: "65px", sm: "80px" }, // Ensure consistent height for the inner box
                    borderRadius: { xs: "15px", sm: "0" },
                    padding: "5px 10px",
                }}
            >
                <label
                    className="calendar-label"
                    style={{ cursor: "pointer", position: "relative" }}
                    onClick={(e) => {
                        // Prevent opening the calendar if the cross icon is clicked
                        if (e.target instanceof HTMLElement && !e.target.closest(".cross-icon")) {
                            toggleCalendarVisibility(index, "return");
                        }

                    }}
                >
                    <div
                        className={`text-[10px] text-gray-500 mb-0 sm:mb-2.5 ${isMobile ? "ml-1.5" : "ml-0"
                            }`}
                    >
                        {t("return_date")}:
                    </div>

                    {/* Ensure default "Add Date" is shown if no return date is selected */}
                    <Box
                        className="date-line"
                        sx={{
                            display: "flex",
                            alignItems: "center", // Vertically align the content
                            position: "relative", // For positioning the cross icon
                            marginLeft: isMobile ? "6px" : "0",
                        }}
                    >
                        {formik.values.returnDate ? (
                            <>
                                <span className="font-bold text-base">
                                    {moment(
                                        formik.values.returnDate,
                                        "DD/MM/YY"
                                    ).format("Do")}
                                </span>
                                <span className="month-year text-[12px] text-gray-500 ml-1">
                                    {moment(
                                        formik.values.returnDate,
                                        "DD/MM/YY"
                                    ).format("MMM'YY")}
                                </span>

                                {/* Close icon to cancel the return date */}
                                <span
                                    className="cross-icon"
                                    onClick={(e) => {
                                        e.stopPropagation(); // Prevent triggering calendar toggle
                                        formik.setFieldValue("returnDate", null); // Clear the return date
                                        formik.setFieldValue("tripType", "oneway"); // Set trip type to "oneway"
                                        formik.setTouched({
                                            ...formik.touched,
                                            returnDate: false,
                                        }); // Prevent error message
                                    }}
                                    style={{
                                        position: "absolute",
                                        [isRTL ? "left" : "right"]: "-10px", // Align the icon to the right edge of the container
                                        bottom: isMobile ? "20%" : "70%",
                                        transform: "translateY(-50%)", // Adjust to perfectly center
                                        backgroundColor: "#0087FA", // Blue background
                                        color: "#fff", // White color for the cross
                                        fontSize: "6px", // Adjust size of the icon
                                        padding: "4px", // Padding around the icon
                                        cursor: "pointer", // Pointer cursor to indicate it's clickable
                                    }}
                                >
                                    <CloseIcon
                                        fontSize="small"
                                        style={{ color: "#fff" }}
                                    />
                                </span>
                            </>
                        ) : (
                            <span className="add-city-text">{t("add_date")}</span>
                        )}
                    </Box>

                    {/* Display the day of the week for the selected return date */}
                    {formik.values.returnDate && (
                        <div className={`day text-[12px] text-gray-500 ${isMobile ? "ml-2" : "ml-0"}`}
                            style={{
                                fontSize: '10px',
                                fontWeight: 400,
                            }}>
                            {moment(formik.values.returnDate, "DD/MM/YY").format(
                                "dddd"
                            )}
                        </div>
                    )}
                </label>
            </Box>
            {formik.submitCount > 0 && formik.errors.returnDate && (
                <ValidationTooltip
                    error={formik.errors?.returnDate}
                    zindex='1'
                />
            )}
            {/* Display the calendar when visible */}
            {!isMobile &&
                calendarVisibility?.type === "return" &&
                calendarVisibility.index === index && (
                    <div
                        className="absolute end-[-250px] top-10 z-10 bg-white rounded-md shadow-lg p-5 flex flex-row gap-2"
                        style={{
                            minWidth: "800px", // Ensure enough space for two calendars
                        }}
                        ref={calendarRef}
                    >
                        <div className="calendar-wrapper">
                            {/* Custom Arrow Buttons */}
                            <button
                                className="custom-arrow-button left"
                                onClick={(e) => {
                                    e.preventDefault(); // Prevent any default behavior
                                    handlePrevMonth();
                                }}
                                aria-label="Previous Month"
                            >
                                <KeyboardArrowLeftIcon style={{ fontSize: 24 }} />
                            </button>
                            <button
                                className="custom-arrow-button right"
                                onClick={(e) => {
                                    e.preventDefault(); // Prevent any default behavior
                                    handleNextMonth();
                                }}
                                aria-label="Next Month"
                            >
                                <KeyboardArrowRightIcon style={{ fontSize: 24 }} />
                            </button>
                            <DayPicker
                                weekStartsOn={1}
                                mode="range"
                                month={currentMonth}
                                onMonthChange={(month) => {
                                    setCurrentMonth(month);
                                }}
                                numberOfMonths={2}
                                selected={{
                                    from: formik.values.tripType === "roundtrip"
                                        ? formik.values.multiCitySegments?.[0]?.departureDate
                                            ? new Date(moment(formik.values.multiCitySegments?.[0]?.departureDate, "DD/MM/YY").toISOString())
                                            : undefined
                                        : formik.values.multiCitySegments?.[0]?.departureDate
                                            ? new Date(moment(formik.values.multiCitySegments?.[0]?.departureDate, "DD/MM/YY").toISOString())
                                            : undefined,
                                    to: formik.values.returnDate
                                        ? new Date(moment(formik.values.returnDate, "DD/MM/YY").toISOString())
                                        : undefined
                                }}
                                onSelect={(rangeOrDate) => {
                                    if (formik.values.tripType === "roundtrip") {
                                        if (rangeOrDate?.to) {
                                            // Handle the return date change
                                            handleDateChange(index, rangeOrDate.to, "return");
                                            formik.setFieldValue("tripType", "roundtrip");
                                        }
                                    } else if (formik.values.tripType === "oneway") {
                                        if (rangeOrDate?.from) {
                                            // Handle departure date change
                                            handleDateChange(index, rangeOrDate.from, "departure");
                                            formik.setFieldValue(
                                                "returnDate",
                                                moment(rangeOrDate.to).format("DD/MM/YY")
                                            );
                                            formik.setFieldValue("tripType", "roundtrip");
                                        }
                                    }
                                }}
                                formatters={{ formatWeekdayName }}
                                styles={{
                                    root: {
                                        display: "flex",
                                        gap: "4px",
                                        width: "100%",
                                    },
                                    month: {
                                        flex: "1",

                                    },
                                    caption: {
                                        textAlign: "center",
                                        fontWeight: "bold",
                                        marginBottom: "4px",


                                    },
                                    table: {
                                        backgroundColor: "white",
                                        fontSize: "0.9rem",
                                    },
                                    head: {
                                        fontWeight: "bold",
                                        color: "rgba(160, 160, 160, 1)",
                                        fontFamily: "Poppins",
                                        fontSize: "13px",
                                        lineHeight: "16px",
                                        textAlign: "center",
                                    },
                                    day: {
                                        textAlign: "center",
                                        padding: "2px 4px",
                                        cursor: "pointer",
                                        fontSize: "15px",
                                        fontWeight: "400",
                                        fontFamily: "Poppins",
                                        lineHeight: "20px",
                                        color: "rgba(0, 0, 0, 1)",
                                    },
                                    day_selected: {
                                        backgroundColor:
                                            "rgba(0, 135, 250, 1) !important", // Custom background
                                        color: "white !important", // Custom text color
                                        fontWeight: "bold", // Emphasized text
                                        borderRadius: "50%", // Circular styling
                                        boxShadow: "none !important", // Remove shadow
                                    },
                                    day_disabled: {
                                        color: "#cbd5e0",
                                        cursor: "not-allowed",
                                    },
                                    weekday: {
                                        fontFamily: "Poppins",
                                        fontWeight: "400",
                                        fontSize: "13px",
                                        lineHeight: "16px",
                                        color: "rgba(160, 160, 160, 1)",
                                    },
                                }}
                                className="day-picker-container"
                                disabled={[
                                    {
                                        before: new Date(), // Disable past dates
                                        after: new Date(
                                            moment().add(1, "year").toISOString()
                                        ), // Disable dates after one year from today
                                    }, // Disable past dates
                                    ...(formik.values.multiCitySegments?.[0]?.departureDate
                                        ? [{
                                            before: new Date(
                                                moment(
                                                    formik.values.multiCitySegments?.[0]
                                                        ?.departureDate,
                                                    "DD/MM/YY"
                                                ).toISOString()
                                            ),
                                        }]
                                        : []),
                                ]}
                                required={false}
                            />
                        </div>
                    </div>
                )}
            {/* Mobile view calendar */}
            {isMobile &&
                calendarVisibility?.type === "return" &&
                calendarVisibility.index === index && (
                    <Box
                        sx={{
                            zIndex: 9999,
                            bottom: "-161px",
                            right: "-58px",
                            backgroundColor: "#fff",
                            width: "390px",
                            height: "100vh", // Full viewport height
                            position: "absolute",
                            display: "flex",
                            flexDirection: "column",
                            borderRadius: 2,
                            overflow: "hidden", // Prevent overflow from spilling out
                        }}
                    >
                        {/* Header: Fixed at the top */}
                        <Box
                            sx={{
                                padding: 2,
                                height: "60px",
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                backgroundColor: "#0087FA",
                                borderTopLeftRadius: 2,
                                borderTopRightRadius: 2,
                                position: "sticky",
                                top: 0,
                                zIndex: 10,
                            }}
                        >
                            <Typography sx={{ color: "#fff" }}>
                                {t("select_date")}
                            </Typography>
                            <IconButton
                                onClick={() => setCalendarVisibility(null)}
                            >
                                <CloseIcon sx={{ color: "#fff" }} />
                            </IconButton>
                        </Box>

                        {/* Scrollable Calendar Section */}
                        <Box
                            sx={{
                                flexGrow: 1, // Allow the calendar to take the remaining space
                                overflowY: "auto", // Make the calendar scrollable
                                backgroundColor: "#fff",
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                            }}
                            className="mobile-calendar"
                        >
                            <DayPicker
                                weekStartsOn={1}
                                mode="range"
                                numberOfMonths={12}
                                selected={{
                                    from: formik.values.tripType === "roundtrip"
                                        ? formik.values.multiCitySegments?.[0]?.departureDate
                                            ? new Date(moment(formik.values.multiCitySegments?.[0]?.departureDate, "DD/MM/YY").toISOString())
                                            : undefined
                                        : formik.values.multiCitySegments?.[0]?.departureDate
                                            ? new Date(moment(formik.values.multiCitySegments?.[0]?.departureDate, "DD/MM/YY").toISOString())
                                            : undefined,
                                    to: formik.values.returnDate
                                        ? new Date(moment(formik.values.returnDate, "DD/MM/YY").toISOString())
                                        : undefined
                                }}
                                onSelect={(rangeOrDate) => {
                                    if (formik.values.tripType === "roundtrip") {
                                        if (rangeOrDate?.to) {
                                            // Handle the return date change
                                            handleDateChange(index, rangeOrDate.to, "return");
                                            formik.setFieldValue("tripType", "roundtrip");
                                        }
                                    } else if (formik.values.tripType === "oneway") {
                                        if (rangeOrDate?.from) {
                                            // Handle departure date change
                                            handleDateChange(index, rangeOrDate.from, "departure");
                                            formik.setFieldValue(
                                                "returnDate",
                                                moment(rangeOrDate.to).format("DD/MM/YY")
                                            );
                                            formik.setFieldValue("tripType", "roundtrip");
                                        }
                                    }
                                }}

                                formatters={{ formatWeekdayName }}
                                styles={{
                                    months: {
                                        display: "flex",
                                        flexDirection: "column", // Set vertical stacking for months
                                        gap: "16px",
                                        fontSize: "14px",
                                    },
                                    day: {
                                        width: "30px", // Adjust size for better touch usability
                                        height: "30px",
                                        fontSize: "12px",
                                        lineHeight: "30px",
                                        textAlign: "center",
                                        borderRadius: "50%", // Circular days
                                    },
                                    caption: {
                                        fontSize: "14px",
                                        textAlign: "center",
                                        marginBottom: "10px",
                                        color: "blue",

                                    },
                                    weekdays: {
                                        fontSize: "12px",
                                        marginBottom: "5px",
                                    },
                                }}
                                disabled={[
                                    {
                                        before: new Date(), // Disable past dates
                                        after: new Date(
                                            moment().add(1, "year").toISOString()
                                        ), // Disable dates after one year from today
                                    }, // Disable past dates
                                    ...(formik.values.multiCitySegments?.[0]?.departureDate
                                        ? [{
                                            before: new Date(
                                                moment(
                                                    formik.values.multiCitySegments?.[0]
                                                        ?.departureDate,
                                                    "DD/MM/YY"
                                                ).toISOString()
                                            ),
                                        }]
                                        : []),
                                ]}
                                required={false}
                            />
                        </Box>
                        {/* Footer: Fixed at the bottom */}

                        <Box
                            sx={{
                                position: "sticky",
                                bottom: 0,
                                zIndex: 10,
                                backgroundColor: "#fff",
                                boxShadow: "rgba(0, 0, 0, 0.16) 0px 1px 4px",
                                padding: 1,
                                gap: 1,
                            }}
                        >
                            <Box
                                sx={{
                                    display: "flex",
                                    flexDirection: "row",
                                    width: "100%",
                                    gap: 1,
                                    padding: 1,
                                }}
                            >
                                <Box
                                    sx={{
                                        width: "50%",
                                        backgroundColor: "#e3e2e2",
                                        padding: 1,
                                        borderRadius: 1,
                                    }}
                                >
                                    {/* Departure Date Picker */}
                                    <label
                                        className="calendar-label"
                                        style={{ cursor: "pointer" }}
                                        onClick={() =>
                                            toggleCalendarVisibility(index, "departure")
                                        }
                                    >
                                        <div className="text-[16px] text-gray-500 ">
                                            {t("departure_date")}:
                                        </div>

                                        {/* Ensure consistent min-height for the date display */}
                                        <div
                                            className="date-line"
                                            style={{
                                                display: "flex",
                                                alignItems: "center", // Vertically align the content
                                            }}
                                        >
                                            {formik.values.tripType === "roundtrip" ? (
                                                formik.values.multiCitySegments?.[0]
                                                    ?.departureDate ? (
                                                    <>
                                                        <span className="font-bold text-base">
                                                            {moment(
                                                                formik.values.multiCitySegments[0]
                                                                    ?.departureDate,
                                                                "DD/MM/YY"
                                                            ).format("Do")}
                                                        </span>
                                                        <span className="month-year text-[12px] text-gray-500 ml-1">
                                                            {moment(
                                                                formik.values.multiCitySegments[0]
                                                                    ?.departureDate,
                                                                "DD/MM/YY"
                                                            ).format("MMM'YY")}
                                                        </span>
                                                    </>
                                                ) : (
                                                    <span className="font-bold text-base text-gray-500">
                                                        {t("add_date")}
                                                    </span>
                                                )
                                            ) : formik.values.multiCitySegments[0]
                                                ?.departureDate ? (
                                                <>
                                                    <span className="font-bold text-base">
                                                        {moment(
                                                            formik.values.multiCitySegments[0]
                                                                ?.departureDate,
                                                            "DD/MM/YY"
                                                        ).format("Do")}
                                                    </span>
                                                    <span className="month-year text-[12px] text-gray-500 ml-1">
                                                        {moment(
                                                            formik.values.multiCitySegments[0]
                                                                ?.departureDate,
                                                            "DD/MM/YY"
                                                        ).format("MMM'YY")}
                                                    </span>
                                                </>
                                            ) : (
                                                <span className="font-bold text-base text-gray-500 mt-1">
                                                    {t("add_date")}
                                                </span>
                                            )}
                                        </div>

                                        {/* Display the day of the week for the selected date */}
                                        {(formik.values.tripType === "roundtrip"
                                            ? formik.values.multiCitySegments?.[index]?.departureDate
                                            : formik.values.multiCitySegments?.[index]?.departureDate) && (
                                                <div className="day text-[12px] text-gray-500">
                                                    {moment(
                                                        formik.values.multiCitySegments[index]?.departureDate,
                                                        "DD/MM/YY"
                                                    ).format("dddd")}
                                                </div>
                                            )}
                                    </label>
                                </Box>
                                <Box
                                    sx={{
                                        width: "50%",
                                        height: "80px",
                                        backgroundColor: "#e3e2e2",
                                        padding: 1,
                                        borderRadius: 1,
                                    }}
                                >
                                    <label
                                        className="calendar-label"
                                        style={{ cursor: "pointer" }}
                                        onClick={(e) => {
                                            // Prevent opening the calendar if the cross icon is clicked
                                            if (e.target instanceof HTMLElement && !e.target.closest(".cross-icon")) {
                                                toggleCalendarVisibility(index, "return");
                                            }
                                        }}
                                    >
                                        <div className="text-[16px] text-gray-500">
                                            {t("return_date")}:
                                        </div>

                                        {/* Ensure default "Add Date" is shown if no return date is selected */}
                                        <div
                                            className="date-line"
                                            style={{
                                                display: "flex",
                                                alignItems: "center", // Vertically align the content
                                                position: "relative", // For positioning the cross icon
                                            }}
                                        >
                                            {formik.values.returnDate ? (
                                                <>
                                                    <span className="font-bold text-base">
                                                        {moment(
                                                            formik.values.returnDate,
                                                            "DD/MM/YY"
                                                        ).format("Do")}
                                                    </span>
                                                    <span className="month-year text-[12px] text-gray-500 ml-1">
                                                        {moment(
                                                            formik.values.returnDate,
                                                            "DD/MM/YY"
                                                        ).format("MMM'YY")}
                                                    </span>

                                                    {/* Close icon to cancel the return date */}
                                                    <span
                                                        className="cross-icon"
                                                        onClick={(e) => {
                                                            e.stopPropagation(); // Prevent triggering calendar toggle
                                                            formik.setFieldValue(
                                                                "returnDate",
                                                                null
                                                            ); // Clear the return date
                                                            formik.setFieldValue(
                                                                "tripType",
                                                                "oneway"
                                                            ); // Set trip type to "oneway"
                                                            formik.setTouched({
                                                                ...formik.touched,
                                                                returnDate: false,
                                                            }); // Prevent error message
                                                        }}
                                                        style={{
                                                            position: "absolute",
                                                            [isRTL ? "left" : "right"]: "0", // Align the icon to the right edge of the container
                                                            //bottom: "0px",
                                                            top: "7px",
                                                            transform: "translateY(-50%)", // Adjust to perfectly center
                                                            backgroundColor: "#0087FA", // Blue background
                                                            color: "#fff", // White color for the cross
                                                            fontSize: "6px", // Adjust size of the icon
                                                            padding: "4px", // Padding around the icon
                                                            cursor: "pointer", // Pointer cursor to indicate it's clickable
                                                        }}
                                                    >
                                                        <CloseIcon
                                                            fontSize="small"
                                                            style={{ color: "#fff" }}
                                                        />
                                                    </span>
                                                </>
                                            ) : (
                                                <span className="font-bold text-base text-gray-500 mt-1">
                                                    Return Date
                                                </span>
                                            )}
                                        </div>

                                        {/* Display the day of the week for the selected return date */}
                                        {formik.values.returnDate && (
                                            <div className="day text-[12px] text-gray-500">
                                                {moment(
                                                    formik.values.returnDate,
                                                    "DD/MM/YY"
                                                ).format("dddd")}
                                            </div>
                                        )}
                                    </label>
                                </Box>
                            </Box>
                            {formik.submitCount > 0 && formik.errors.returnDate && (
                                <ValidationTooltip
                                    error={formik.errors?.returnDate}
                                    zindex='1'
                                />
                            )}

                            <Button
                                onClick={() => doneSelectDate(index)}
                                sx={{
                                    color: "#fff",
                                    width: "100%",
                                    height: "40px",
                                    backgroundColor: "#0087FA",
                                    borderRadius: 2,
                                }}
                            >
                                Done
                            </Button>
                        </Box>
                    </Box>
                )}
        </Box>
    )
}
