
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import { Box, Button, IconButton, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import moment from "moment";
import React from "react";
import "react-calendar/dist/Calendar.css";
import { DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";
import { useTranslation } from "react-i18next";
import "./CustomCalendar.css";
export default function MobileArrivalCalendar({ selectedIndex, formik, toggleCalendarVisibility, isMobile, formatWeekdayName, isRoundtripRangeSet, setCalendarVisibility, doneSelectDate, handleDateChange }: any) {
    const { t } = useTranslation();
    const theme = useTheme();
    const isRTL = localStorage.getItem("isRtl") === "true";
    return (
        <Box
            sx={{
                zIndex: 9999,
                top: "0px",
                right: "0px",
                backgroundColor: theme?.palette?.customColors?.white[0],
                width: "100vw",
                height: "100vh",
                position: "absolute",
                display: "flex",
                flexDirection: "column",
                borderRadius: 2,
                overflow: "hidden",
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
                    backgroundColor: theme?.palette?.customColors?.blue[10],
                    borderTopLeftRadius: 2,
                    borderTopRightRadius: 2,
                    position: "sticky",
                    top: 0,
                    zIndex: 10,
                }}
            >
                <Typography sx={{ color: theme?.palette?.customColors?.white[0] }}>
                    {t("select_date")}
                </Typography>
                <IconButton
                    onClick={() => setCalendarVisibility(null)}
                >
                    <CloseIcon

                        sx={{ color: theme?.palette?.customColors?.white[0], fontSize: isMobile ? "10px" : "20px" }}
                    />
                </IconButton>
            </Box>

            {/* Scrollable Calendar Section */}
            <Box
                sx={{
                    flexGrow: 1,
                    overflowY: "auto",
                    backgroundColor: theme?.palette?.customColors?.white[0],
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
                                handleDateChange(0, rangeOrDate.to, "return");
                                formik.setFieldValue("tripType", "roundtrip");
                            }
                        } else if (formik.values.tripType === "oneway") {
                            if (rangeOrDate?.from) {
                                // Handle departure date change
                                handleDateChange(selectedIndex, rangeOrDate.from, "departure");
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
                            flexDirection: "column",
                            gap: "16px",
                            fontSize: "14px",
                        },
                        day: {
                            width: "30px",
                            height: "30px",
                            fontSize: "12px",
                            lineHeight: "30px",
                            textAlign: "center",
                            borderRadius: "50%",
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
                            before: new Date(),
                            after: new Date(
                                moment().add(1, "year").toISOString()
                            ),
                        },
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
                    backgroundColor: theme?.palette?.customColors?.white[0],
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
                            backgroundColor: theme?.palette?.customColors?.lightWhite[2],
                            padding: 1,
                            borderRadius: 1,
                        }}
                    >
                        {/* Departure Date Picker */}
                        <label
                            className="calendar-label"
                            style={{ cursor: "pointer" }}
                            onClick={() =>
                                toggleCalendarVisibility(selectedIndex, "departure")
                            }
                        >
                            <div className="text-[16px] text-gray-500 ">
                                {t("departure_dt")}
                            </div>

                            {/* Ensure consistent min-height for the date display */}
                            <div
                                className="date-line"
                                style={{
                                    display: "flex",
                                    alignItems: "center",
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
                                ? formik.values.multiCitySegments?.[selectedIndex]?.departureDate
                                : formik.values.multiCitySegments?.[selectedIndex]?.departureDate) && (
                                    <div className="day text-[12px] text-gray-500">
                                        {moment(
                                            formik.values.multiCitySegments[selectedIndex]?.departureDate,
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
                            backgroundColor: theme?.palette?.customColors?.lightWhite[2],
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
                                    toggleCalendarVisibility(selectedIndex, "return");
                                }
                            }}
                        >
                            <div className="text-[16px] text-gray-500">
                                {t("return_dt")}
                            </div>

                            {/* Ensure default "Add Date" is shown if no return date is selected */}
                            <div
                                className="date-line"
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    position: "relative",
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
                                                e.stopPropagation();
                                                formik.setFieldValue(
                                                    "returnDate",
                                                    null
                                                );
                                                formik.setFieldValue(
                                                    "tripType",
                                                    "oneway"
                                                );
                                                formik.setTouched({
                                                    ...formik.touched,
                                                    returnDate: false,
                                                }); // Prevent error message
                                            }}
                                            style={{
                                                position: "absolute",
                                                [isRTL ? "left" : "right"]: "0",
                                                top: "7px",
                                                transform: "translateY(-50%)",
                                                backgroundColor: theme?.palette?.customColors?.blue[10],
                                                color: theme?.palette?.customColors?.white[0],
                                                fontSize: "6px",
                                                padding: "4px",
                                                cursor: "pointer",
                                            }}
                                        >
                                            <CloseIcon

                                                sx={{ color: theme?.palette?.customColors?.white[0], fontSize: "20px" }}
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
                    <></>
                )}

                <Button
                    onClick={() => doneSelectDate(selectedIndex)}
                    sx={{
                        color: theme?.palette?.customColors?.white[0],
                        width: "100%",
                        height: "40px",
                        backgroundColor: theme?.palette?.customColors?.blue[10],
                        borderRadius: 2,
                    }}
                >
                    Done
                </Button>
            </Box>
        </Box>
    )
}