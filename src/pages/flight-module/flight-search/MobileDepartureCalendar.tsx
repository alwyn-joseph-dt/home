
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import { Box, Button, IconButton, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import moment from "moment";
import React, { useState } from "react";
import "react-calendar/dist/Calendar.css";
import { DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";
import { useTranslation } from "react-i18next";
import "./CustomCalendar.css";
export default function MobileDepartureCalendar({ selectedIndex, formik, toggleCalendarVisibility, isMobile, formatWeekdayName, isRoundtripRangeSet, setCalendarVisibility, doneSelectDate }: any) {
    const { t } = useTranslation();
    const theme = useTheme();
    const isRTL = localStorage.getItem("isRtl") === "true";
    const [roundTripStatus, setRoundTripStatus] = React.useState(false);
    const [clickCount, setClickCount] = useState(false);
    const handleSelect = (selectedRange) => {
        if ((selectedRange?.from && selectedRange?.to && moment(selectedRange?.from).isSame(selectedRange?.to))) {
            setClickCount(true);
        } else if ((selectedRange?.from && selectedRange?.to && !moment(selectedRange?.from).isSame(selectedRange?.to)) && !formik?.values?.returnDate) {
            setClickCount(true)
        }
        else {
            setClickCount(false);
        }
    };
    const submitDate = (index) => {
        if (
            formik?.values?.multiCitySegments[index]?.departureDate &&
            formik?.values?.returnDate &&
            moment(formik?.values?.multiCitySegments[index]?.departureDate, "DD/MM/YY").isSame(moment(formik?.values?.returnDate, "DD/MM/YY"))
        ) {
            formik.setFieldValue("returnDate", null);
        }
        doneSelectDate(index)
    }
    return (<Box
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
            <IconButton onClick={(e) => {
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
                });
                setCalendarVisibility(null)
            }}>
                <CloseIcon

                    sx={{ color: theme?.palette?.customColors?.white[0], fontSize: "20px" }}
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
            {formik.values.tripType === "roundtrip" ? (
                <DayPicker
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
                    weekStartsOn={1}
                    mode="range"
                    numberOfMonths={12}


                    selected={{
                        from: formik.values.multiCitySegments?.[0]?.departureDate
                            ? new Date(
                                moment(formik.values.multiCitySegments?.[0]?.departureDate, "DD/MM/YY").toISOString()
                            )
                            : undefined,
                        to: formik.values.returnDate
                            ? new Date(moment(formik.values.returnDate, "DD/MM/YY").toISOString())
                            : undefined,
                    }}
                    onSelect={(rangeOrDate) => {
                        if (formik.values.tripType === "roundtrip") {
                            handleSelect(rangeOrDate)
                            if (isRoundtripRangeSet) {
                                const currentDepartureDate = formik.values.multiCitySegments?.[selectedIndex]?.departureDate;
                                const currentReturnDate = formik.values.returnDate;
                                // Ensure that rangeOrDate has 'from' and 'to' properties
                                if (rangeOrDate?.from && rangeOrDate?.to) {
                                    const selectedDepartureDate = moment(rangeOrDate.from).format("DD/MM/YY");
                                    const selectedReturnDate = moment(rangeOrDate.to).format("DD/MM/YY");
                                    const departure = moment(currentDepartureDate, "DD/MM/YY");
                                    const returnDate = moment(currentReturnDate, "DD/MM/YY");
                                    const totalDays = returnDate.diff(departure, 'days') - 1;
                                    // Calculate the middle timestamp
                                    const middleTimestamp = (departure.valueOf() + returnDate.valueOf()) / 2;
                                    const middleDate = moment(middleTimestamp).startOf('day');
                                    const middleDateForDeparture = totalDays % 2 === 0
                                        ? middleDate.clone().add(1, 'day')
                                        : middleDate;
                                    // Determine if the selected date is before or after the current dates
                                    const isNewDateDeparture = moment(selectedDepartureDate, "DD/MM/YY").isBefore(
                                        moment(currentDepartureDate, "DD/MM/YY")
                                    );
                                    const isNewDateDepartureRange = moment(selectedReturnDate, "DD/MM/YY").isBefore(
                                        middleDateForDeparture
                                    );

                                    const isNewDateReturn = moment(currentReturnDate, "DD/MM/YY").isAfter(
                                        moment(selectedReturnDate, "DD/MM/YY")
                                    );

                                    const isNewDateReturnRange = moment(selectedReturnDate, "DD/MM/YY").isAfter(
                                        middleDate
                                    );


                                    if (isNewDateDeparture || isNewDateDepartureRange) {
                                        if (isNewDateDeparture) {
                                            formik.setFieldValue(
                                                `multiCitySegments[${selectedIndex}].departureDate`,
                                                selectedDepartureDate
                                            );
                                        }
                                        if (isNewDateDepartureRange) {
                                            formik.setFieldValue(
                                                `multiCitySegments[${selectedIndex}].departureDate`,
                                                selectedReturnDate
                                            );
                                        }


                                        toggleCalendarVisibility(selectedIndex, "departure");
                                    } else if (isNewDateReturn || isNewDateReturnRange) {
                                        if (isNewDateReturn && isNewDateReturnRange) {
                                            formik.setFieldValue(
                                                `returnDate`,
                                                selectedReturnDate
                                            );
                                        }
                                        if (isNewDateReturnRange && !isNewDateReturn) {
                                            if (roundTripStatus) {
                                                formik.setFieldValue(
                                                    `returnDate`,
                                                    selectedReturnDate
                                                );
                                                setRoundTripStatus(false)
                                            }
                                            else {
                                                const nextReturnDate = moment(rangeOrDate.to).add(1, 'day').format("DD/MM/YY");
                                                formik.setFieldValue(
                                                    `multiCitySegments[${selectedIndex}].departureDate`,
                                                    selectedReturnDate
                                                );
                                                formik.setFieldValue(
                                                    `returnDate`,
                                                    nextReturnDate
                                                );
                                            }
                                        }



                                        toggleCalendarVisibility(selectedIndex, "departure");
                                        return;
                                    }
                                }
                                if (rangeOrDate?.from && rangeOrDate?.to && !moment(rangeOrDate.from).isSame(rangeOrDate.to)) {
                                    toggleCalendarVisibility(selectedIndex, null);
                                }
                            }
                            else {
                                // If range is not set, set the selected departure and return dates
                                if (rangeOrDate?.from) {
                                    if (rangeOrDate.to && !moment(rangeOrDate.from).isSame(rangeOrDate.to)) {
                                        formik.setFieldValue(
                                            `multiCitySegments[0].departureDate`,
                                            moment(rangeOrDate.to).format("DD/MM/YY")
                                        );
                                        formik.setFieldValue(
                                            "returnDate",
                                            moment(rangeOrDate.to).format("DD/MM/YY")
                                        );
                                        setRoundTripStatus(true)
                                    } else {
                                        formik.setFieldValue(
                                            `multiCitySegments[0].departureDate`,
                                            moment(rangeOrDate.from).format("DD/MM/YY")
                                        );
                                        formik.setFieldValue(
                                            "returnDate",
                                            moment(rangeOrDate.to).format("DD/MM/YY")
                                        );
                                        setRoundTripStatus(true)
                                        if (rangeOrDate?.from && rangeOrDate?.to && !moment(rangeOrDate.from).isSame(rangeOrDate.to)) {
                                            toggleCalendarVisibility(selectedIndex, null);
                                        }
                                    }
                                }
                            }

                        }

                    }}
                    formatters={{ formatWeekdayName }}

                    disabled={[
                        {
                            before: new Date(),
                            after: new Date(
                                moment().add(1, "year").toISOString()
                            ),
                        },

                    ]}
                    required={false}
                />
            ) : (
                <DayPicker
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
                    weekStartsOn={1}
                    mode="single"
                    numberOfMonths={12}


                    selected={

                        formik.values.tripType === "multicity"
                            ? formik.values.multiCitySegments?.[selectedIndex]
                                ?.departureDate
                                ? new Date(
                                    moment(
                                        formik.values.multiCitySegments[selectedIndex]
                                            ?.departureDate,
                                        "DD/MM/YY"
                                    ).toISOString()
                                )
                                : undefined
                            : formik.values.multiCitySegments?.[0]
                                ?.departureDate
                                ? new Date(
                                    moment(
                                        formik.values.multiCitySegments?.[0]
                                            ?.departureDate,
                                        "DD/MM/YY"
                                    ).toISOString()
                                )
                                : undefined
                    }
                    onSelect={(rangeOrDate) => {
                        if (formik.values.tripType === "multicity") {
                            // Handle multi-city
                            if (!rangeOrDate) return;

                            const selectedDate = moment(rangeOrDate);
                            const formattedDate = selectedDate.format("DD/MM/YY");

                            if (rangeOrDate) {
                                formik.setFieldValue(
                                    `multiCitySegments[${selectedIndex}].departureDate`,
                                    formattedDate
                                );
                                const segments = formik.values.multiCitySegments;
                                for (let i = selectedIndex + 1; i < segments.length; i++) {
                                    const nextSegmentDate = segments[i]?.departureDate;

                                    if (nextSegmentDate) {
                                        const nextDate = moment(nextSegmentDate, "DD/MM/YY");

                                        if (!nextDate.isAfter(selectedDate)) {
                                            for (let j = i; j < segments.length; j++) {
                                                formik.setFieldValue(`multiCitySegments[${j}].departureDate`, undefined);
                                            }
                                            break;
                                        }
                                    }
                                }

                                toggleCalendarVisibility(selectedIndex, null);
                            }
                            if (formik.values.multiCitySegments[selectedIndex + 1]) {
                                formik.setFieldValue(
                                    `multiCitySegments[${selectedIndex + 1}].from`,
                                    formik.values.multiCitySegments[selectedIndex]?.to
                                );
                                formik.setFieldValue(
                                    `multiCitySegments[${selectedIndex + 1}].originData`,
                                    formik.values.multiCitySegments[selectedIndex].destinationData
                                );
                                formik.setFieldTouched(
                                    `multiCitySegments[${selectedIndex + 1}].from`,
                                    false
                                );
                            }
                        } else {
                            // Handle one-way
                            if (rangeOrDate) {
                                formik.setFieldValue(
                                    `multiCitySegments[${selectedIndex}].departureDate`,
                                    moment(rangeOrDate).format("DD/MM/YY")
                                );

                                toggleCalendarVisibility(selectedIndex, null);
                            }
                        }
                    }}
                    formatters={{ formatWeekdayName }}

                    disabled={[
                        {
                            before: new Date(),
                            after: new Date(
                                moment().add(1, "year").toISOString()
                            ),
                        },
                        ...(formik.values.tripType === "multicity" &&
                            selectedIndex > 0
                            ? [
                                {
                                    before: new Date(
                                        moment(
                                            formik.values.multiCitySegments[
                                                selectedIndex - 1
                                            ]?.departureDate,
                                            "DD/MM/YY"
                                        )

                                            .toISOString()
                                    ),
                                },
                            ]
                            : []),
                    ]}
                    required={false}
                />
            )};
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
                        width: formik.values.tripType === "multicity" ? "100%" : "50%", backgroundColor: theme?.palette?.customColors?.lightWhite[2],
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
                        <div className="text-[16px] text-gray-500">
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
                            {formik.values.tripType === "multicity" ? (
                                formik.values.multiCitySegments?.[selectedIndex]
                                    ?.departureDate ? (
                                    <>
                                        <span className="font-bold text-base">
                                            {moment(
                                                formik.values.multiCitySegments[selectedIndex]
                                                    ?.departureDate,
                                                "DD/MM/YY"
                                            ).format("Do")}
                                        </span>
                                        <span className="month-year text-[12px] text-gray-500 ml-1">
                                            {moment(
                                                formik.values.multiCitySegments[selectedIndex]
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
                                            formik.values.multiCitySegments[selectedIndex]
                                                ?.departureDate,
                                            "DD/MM/YY"
                                        ).format("Do")}
                                    </span>
                                    <span className="month-year text-[12px] text-gray-500 ml-1">
                                        {moment(
                                            formik.values.multiCitySegments[selectedIndex]
                                                ?.departureDate,
                                            "DD/MM/YY"
                                        ).format("MMM'YY")}
                                    </span>
                                </>
                            ) : (
                                <span className="add-city-text">
                                    {t("add_date")}
                                </span>
                            )}
                        </div>

                        {/* Display the day of the week for the selected date */}
                        {formik.values.tripType === "multicity" &&
                            formik.values.multiCitySegments?.[selectedIndex]
                                ?.departureDate ? (
                            <div className="day text-[12px] text-gray-500">
                                {moment(
                                    formik.values.multiCitySegments[selectedIndex]
                                        ?.departureDate,
                                    "DD/MM/YY"
                                ).format("dddd")}
                            </div>
                        ) : formik.values.tripType === "roundtrip" &&
                            formik.values.multiCitySegments?.[selectedIndex]
                                ?.departureDate ? (
                            <div className="day text-[12px] text-gray-500">
                                {moment(
                                    formik.values.multiCitySegments[selectedIndex]
                                        ?.departureDate,
                                    "DD/MM/YY"
                                ).format("dddd")}
                            </div>
                        ) : formik.values.multiCitySegments?.[selectedIndex]
                            ?.departureDate ? (
                            <div className="day text-[12px] text-gray-500">
                                {moment(
                                    formik.values.multiCitySegments[selectedIndex]
                                        ?.departureDate,
                                    "DD/MM/YY"
                                ).format("dddd")}
                            </div>
                        ) : null}
                    </label>
                </Box>
                {/* returndate*/}
                {formik.values.tripType != "multicity" && (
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
                            <Typography
                                sx={{
                                    fontSize: "16px",
                                    color: formik?.values?.returnDate && !clickCount
                                        ? theme?.palette?.customColors?.grey[5]
                                        : theme?.palette?.customColors?.blue[10],
                                }}
                            >
                                {formik?.values?.returnDate && !clickCount ? (
                                    t("return_date")
                                ) : (
                                    <>
                                        <AddIcon />
                                        {t("return")}
                                    </>
                                )}
                            </Typography>

                            {/* Ensure default "Add Date" is shown if no return date is selected */}
                            <div
                                className="date-line"
                                style={{
                                    display: "flex",
                                    alignItems: "center", // Vertically align the content
                                    position: "relative", // For positioning the cross icon
                                }}
                            >
                                {formik.values.returnDate && !clickCount ? (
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
                                                });
                                            }}
                                            style={{
                                                position: "absolute",
                                                [isRTL ? "left" : "right"]: "0",
                                                bottom: "38%",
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
                            {formik.values.returnDate && !clickCount && (
                                <div className="day text-[12px] text-gray-500">
                                    {moment(
                                        formik.values.returnDate,
                                        "DD/MM/YY"
                                    ).format("dddd")}
                                </div>
                            )}
                        </label>
                    </Box>
                )}
                {formik.touched.returnDate &&
                    formik.errors.returnDate && (
                        <></>
                        // <ValidationTooltip
                        //     error={formik.errors?.returnDate}
                        //     zindex='1'
                        // />
                    )}
            </Box>
            <Button
                onClick={() => submitDate(selectedIndex)}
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
    </Box>)
}