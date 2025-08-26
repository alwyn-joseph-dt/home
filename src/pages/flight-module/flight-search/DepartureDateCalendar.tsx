import { Box, Typography, IconButton, Button } from '@mui/material';
import { FormikErrors } from 'formik';
import React, { useState } from 'react'
import { MultiCitySegment } from '../../../utility/types/flights/flight-search/FlightSearch';
import { useTranslation } from 'react-i18next';
import moment from 'moment';
import ValidationTooltip from '../../../components/core-module/validation-tooltip/ValidationTooltip';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import { DayPicker } from "react-day-picker";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import { useTheme } from "@mui/material/styles";

export default function DepartureDateCalendar({ formik, index, toggleCalendarVisibility, isMobile, calendarVisibility, calendarRef, handlePrevMonth, formatWeekdayName, handleNextMonth, currentMonth, setCurrentMonth, isRoundtripRangeSet, segment, setCalendarVisibility, doneSelectDate }: any) {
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
    return (
        <Box
            sx={{
                position: "relative",
                width: { xs: "100%", sm: "30%" },
                margin: 0,
                border:
                    formik.touched.multiCitySegments?.[index]?.departureDate &&
                        (
                            formik.errors.multiCitySegments?.[
                            index
                            ] as FormikErrors<MultiCitySegment>
                        )?.departureDate
                        ? "1px solid red"
                        : "1px solid transparent",
            }}
        >
            <Box
                className="rounded-sm  shadow-md "
                sx={{
                    height: { xs: "65px", sm: "80px" },
                    borderRadius: { xs: "15px", sm: "0" },
                    padding: "5px 10px",
                    backgroundColor: theme?.palette.customColors.lightWhite[0],
                }}
            >
                <label
                    className="calendar-label"
                    style={{ cursor: "pointer" }}
                    onClick={() => toggleCalendarVisibility(index, "departure")}
                >
                    <div
                        className={`text-[10px] text-gray-500 mb-0 sm:mb-2.5 ${isMobile ? "ml-1.5" : "ml-0"
                            }`}
                    >
                        {t("departure_date")}:
                    </div>

                    {/* Ensure consistent min-height for the date display */}
                    <Box
                        className="date-line"
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            marginLeft: isMobile ? "6px" : "0",
                        }}
                    >
                        {formik?.values?.tripType === "multicity" ? (
                            formik?.values?.multiCitySegments?.[index]
                                ?.departureDate ? (
                                <>
                                    <span className="font-bold text-base">
                                        {moment(
                                            formik?.values?.multiCitySegments[index]
                                                ?.departureDate,
                                            "DD/MM/YY"
                                        ).format("Do")}
                                    </span>
                                    <span className="month-year text-[12px] text-gray-500 ml-1">
                                        {moment(
                                            formik?.values?.multiCitySegments[index]
                                                ?.departureDate,
                                            "DD/MM/YY"
                                        ).format("MMM'YY")}
                                    </span>
                                </>
                            ) : (
                                <span className="add-city-text">{t("add_date")}</span>
                            )
                        ) : formik?.values?.multiCitySegments[index]
                            ?.departureDate ? (
                            <>
                                <span className="font-bold text-base">
                                    {moment(
                                        formik?.values?.multiCitySegments[index]
                                            ?.departureDate,
                                        "DD/MM/YY"
                                    ).format("Do")}
                                </span>
                                <span className="month-year text-[12px] text-gray-500 ml-1">
                                    {moment(
                                        formik?.values?.multiCitySegments[index]
                                            ?.departureDate,
                                        "DD/MM/YY"
                                    ).format("MMM'YY")}
                                </span>
                            </>
                        ) : (
                            <span className="add-city-text">{t("add_date")}</span>
                        )}
                    </Box>

                    {/* Display the day of the week for the selected date */}
                    {formik?.values?.tripType === "multicity" &&
                        formik?.values?.multiCitySegments?.[index]?.departureDate ? (
                        <div className={`day text-[12px] text-gray-500 ${isMobile ? "ml-2" : "ml-0"}`}
                            style={{
                                fontSize: '10px',
                                fontWeight: 400,
                            }}>

                            {moment(
                                formik?.values?.multiCitySegments[index]?.departureDate,
                                "DD/MM/YY"
                            ).format("dddd")}
                        </div>
                    ) : formik?.values?.tripType === "roundtrip" &&
                        formik?.values?.multiCitySegments?.[index]
                            ?.departureDate ? (
                        <div className={`day text-[12px] text-gray-500 ${isMobile ? "ml-2" : "ml-0"}`}
                            style={{
                                fontSize: '10px',
                                fontWeight: 400,
                            }}>

                            {moment(
                                formik?.values?.multiCitySegments[index]?.departureDate,
                                "DD/MM/YY"
                            ).format("dddd")}
                        </div>
                    ) : formik?.values?.multiCitySegments?.[index]
                        ?.departureDate ? (
                        <div className={`day text-[12px] text-gray-500 ${isMobile ? "ml-2" : "ml-0"}`}
                            style={{
                                fontSize: '10px',
                                fontWeight: 400,
                            }}>

                            {moment(
                                formik?.values?.multiCitySegments[index]?.departureDate,
                                "DD/MM/YY"
                            ).format("dddd")}
                        </div>
                    ) : null}
                </label>
            </Box>
            {formik.touched.multiCitySegments?.[index]?.departureDate &&
                (
                    formik.errors.multiCitySegments?.[
                    index
                    ] as FormikErrors<MultiCitySegment>
                )?.departureDate && (
                    <ValidationTooltip error={(formik.errors?.multiCitySegments?.[index] as FormikErrors<MultiCitySegment>)?.departureDate} zindex='1' />
                )}

            {/* Display the calendar web view */}
            {!isMobile && calendarVisibility?.type === "departure" &&
                calendarVisibility.index === index && (
                    <div
                        className="absolute end-[-250px] top-8 z-10 bg-white rounded-md p-7 shadow-lg flex flex-row gap-2"
                        style={{
                            minWidth: "800px",
                        }}
                        ref={calendarRef}
                    >
                        <div className="calendar-wrapper">


                            <button
                                className="custom-arrow-button left"
                                onClick={(e) => {
                                    e.preventDefault();
                                    handlePrevMonth();
                                }}
                                aria-label="Previous Month"
                            >
                                <KeyboardArrowLeftIcon style={{ fontSize: 24 }} />
                            </button>
                            <button
                                className="custom-arrow-button right"
                                onClick={(e) => {
                                    e.preventDefault();
                                    handleNextMonth();
                                }}
                                aria-label="Next Month"
                            >
                                <KeyboardArrowRightIcon style={{ fontSize: 24 }} />
                            </button>
                            {/* calendar */}
                            {formik?.values?.tripType === "roundtrip" ? (

                                <DayPicker
                                    weekStartsOn={1}
                                    mode="range"
                                    month={currentMonth}
                                    onMonthChange={(month) => {
                                        setCurrentMonth(month);
                                    }}
                                    numberOfMonths={2}
                                    selected={{
                                        from: formik?.values?.multiCitySegments?.[0]?.departureDate
                                            ? new Date(
                                                moment(formik?.values?.multiCitySegments?.[0]?.departureDate, "DD/MM/YY").toISOString()
                                            )
                                            : undefined,
                                        to: formik?.values?.returnDate
                                            ? new Date(moment(formik?.values?.returnDate, "DD/MM/YY").toISOString())
                                            : undefined,
                                    }}
                                    onSelect={(rangeOrDate) => {
                                        if (formik?.values?.tripType === "roundtrip") {
                                            if (isRoundtripRangeSet) {
                                                const currentDepartureDate = formik?.values?.multiCitySegments?.[index]?.departureDate;
                                                const currentReturnDate = formik?.values?.returnDate;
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
                                                                `multiCitySegments[${index}].departureDate`,
                                                                selectedDepartureDate
                                                            );
                                                        }
                                                        if (isNewDateDepartureRange) {
                                                            formik.setFieldValue(
                                                                `multiCitySegments[${index}].departureDate`,
                                                                selectedReturnDate
                                                            );
                                                        }


                                                        toggleCalendarVisibility(index, "departure");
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
                                                                    `multiCitySegments[${index}].departureDate`,
                                                                    selectedReturnDate
                                                                );
                                                                formik.setFieldValue(
                                                                    `returnDate`,
                                                                    nextReturnDate
                                                                );
                                                            }
                                                        }



                                                        toggleCalendarVisibility(index, "departure");
                                                        return;
                                                    }
                                                }
                                                if (rangeOrDate?.from && rangeOrDate?.to && !moment(rangeOrDate.from).isSame(rangeOrDate.to)) {
                                                    toggleCalendarVisibility(index, null);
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
                                                            moment(rangeOrDate.from).format("DD/MM/YY")
                                                        );
                                                        setRoundTripStatus(true)
                                                        if (rangeOrDate?.from && rangeOrDate?.to && !moment(rangeOrDate.from).isSame(rangeOrDate.to)) {
                                                            toggleCalendarVisibility(index, null);
                                                        }
                                                    }
                                                }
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
                                            backgroundColor: theme?.palette?.customColors?.white[0],
                                            fontSize: "0.9rem",
                                        },
                                        head: {
                                            fontWeight: "bold",
                                            color: theme?.palette?.customColors?.lightWhite[4],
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
                                            color: theme?.palette?.customColors?.black[1],
                                        },
                                        day_selected: {
                                            backgroundColor:
                                                `${theme?.palette?.customColors?.blue[10]} !important`,
                                            color: `${theme?.palette?.customColors?.white[0]} !important`,
                                            fontWeight: "bold",
                                            borderRadius: "50%",
                                            boxShadow: "none !important",
                                        },
                                        day_disabled: {
                                            color: theme?.palette?.customColors?.lightWhite[3],
                                            cursor: "not-allowed",
                                        },
                                        weekday: {
                                            fontFamily: "Poppins",
                                            fontWeight: "400",
                                            fontSize: "13px",
                                            lineHeight: "16px",
                                            color: theme?.palette?.customColors?.lightWhite[4],
                                        },
                                    }}
                                    className="day-picker-container"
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
                                    weekStartsOn={1}
                                    mode="single"
                                    month={currentMonth}
                                    onMonthChange={(month) => {
                                        setCurrentMonth(month);
                                    }}
                                    numberOfMonths={2}
                                    selected={

                                        formik?.values?.tripType === "multicity"
                                            ? formik?.values?.multiCitySegments?.[index]
                                                ?.departureDate
                                                ? new Date(
                                                    moment(
                                                        formik?.values?.multiCitySegments[index]
                                                            ?.departureDate,
                                                        "DD/MM/YY"
                                                    ).toISOString()
                                                )
                                                : undefined
                                            : formik?.values?.multiCitySegments?.[0]
                                                ?.departureDate
                                                ? new Date(
                                                    moment(
                                                        formik?.values?.multiCitySegments?.[0]
                                                            ?.departureDate,
                                                        "DD/MM/YY"
                                                    ).toISOString()
                                                )
                                                : undefined
                                    }
                                    onSelect={(rangeOrDate) => {
                                        if (formik?.values?.tripType === "multicity") {
                                            // Handle multi-city
                                            if (!rangeOrDate) return;

                                            const selectedDate = moment(rangeOrDate);
                                            const formattedDate = selectedDate.format("DD/MM/YY");

                                            if (rangeOrDate) {
                                                formik.setFieldValue(
                                                    `multiCitySegments[${index}].departureDate`,
                                                    formattedDate
                                                );
                                                const segments = formik?.values?.multiCitySegments;
                                                for (let i = index + 1; i < segments.length; i++) {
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

                                                toggleCalendarVisibility(index, null);
                                            }
                                            if (formik?.values?.multiCitySegments[index + 1]) {
                                                formik.setFieldValue(
                                                    `multiCitySegments[${index + 1}].from`,
                                                    formik?.values?.multiCitySegments[index]?.to
                                                );
                                                formik.setFieldValue(
                                                    `multiCitySegments[${index + 1}].originData`,
                                                    segment.destinationData
                                                );
                                                formik.setFieldTouched(
                                                    `multiCitySegments[${index + 1}].from`,
                                                    false
                                                );
                                            }
                                        } else {
                                            // Handle one-way
                                            if (rangeOrDate) {
                                                formik.setFieldValue(
                                                    `multiCitySegments[${index}].departureDate`,
                                                    moment(rangeOrDate).format("DD/MM/YY")
                                                );
                                                toggleCalendarVisibility(index, null);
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
                                            backgroundColor: theme?.palette?.customColors?.white[0],
                                            fontSize: "0.9rem",
                                        },
                                        head: {
                                            fontWeight: "bold",
                                            color: theme?.palette?.customColors?.lightWhite[4],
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
                                            color: theme?.palette?.customColors?.black[1],
                                        },
                                        day_selected: {
                                            backgroundColor:
                                                `${theme?.palette?.customColors?.blue[10]} !important`,
                                            color: `${theme?.palette?.customColors?.white[0]} !important`,
                                            fontWeight: "bold",
                                            borderRadius: "50%",
                                            boxShadow: "none !important",
                                        },
                                        day_disabled: {
                                            color: theme?.palette?.customColors?.lightWhite[3],
                                            cursor: "not-allowed",
                                        },
                                        weekday: {
                                            fontFamily: "Poppins",
                                            fontWeight: "400",
                                            fontSize: "13px",
                                            lineHeight: "16px",
                                            color: theme?.palette?.customColors?.lightWhite[4],
                                        },
                                    }}
                                    className="day-picker-container"
                                    disabled={[
                                        {
                                            before: new Date(),
                                            after: new Date(
                                                moment().add(1, "year").toISOString()
                                            ),
                                        },
                                        ...(formik?.values?.tripType === "multicity" &&
                                            index > 0
                                            ? [
                                                {
                                                    before: new Date(
                                                        moment(
                                                            formik?.values?.multiCitySegments[
                                                                index - 1
                                                            ]?.departureDate,
                                                            "DD/MM/YY"
                                                        ).toISOString()
                                                    ),
                                                },
                                            ]
                                            : []),
                                    ]}
                                    required={false}
                                />
                            )}
                        </div>
                    </div>
                )}
            {isMobile &&
                calendarVisibility?.type === "departure" &&
                calendarVisibility.index === index && (
                    <Box
                        sx={{
                            zIndex: 9999,
                            bottom: "-235px",
                            right: "-58px",
                            backgroundColor: theme?.palette?.customColors?.white[0],
                            width: "390px",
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
                                <CloseIcon sx={{ color: theme?.palette?.customColors?.white[0] }} />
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
                            {formik?.values?.tripType === "roundtrip" ? (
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
                                        from: formik?.values?.multiCitySegments?.[0]?.departureDate
                                            ? new Date(
                                                moment(formik?.values?.multiCitySegments?.[0]?.departureDate, "DD/MM/YY").toISOString()
                                            )
                                            : undefined,
                                        to: formik?.values?.returnDate
                                            ? new Date(moment(formik?.values?.returnDate, "DD/MM/YY").toISOString())
                                            : undefined,
                                    }}
                                    onSelect={(rangeOrDate) => {
                                        if (formik?.values?.tripType === "roundtrip") {
                                            handleSelect(rangeOrDate)
                                            if (isRoundtripRangeSet) {
                                                const currentDepartureDate = formik?.values?.multiCitySegments?.[index]?.departureDate;
                                                const currentReturnDate = formik?.values?.returnDate;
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
                                                                `multiCitySegments[${index}].departureDate`,
                                                                selectedDepartureDate
                                                            );
                                                        }
                                                        if (isNewDateDepartureRange) {
                                                            formik.setFieldValue(
                                                                `multiCitySegments[${index}].departureDate`,
                                                                selectedReturnDate
                                                            );
                                                        }

                                                        toggleCalendarVisibility(index, "departure");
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
                                                                    `multiCitySegments[${index}].departureDate`,
                                                                    selectedReturnDate
                                                                );
                                                                formik.setFieldValue(
                                                                    `returnDate`,
                                                                    nextReturnDate
                                                                );
                                                            }
                                                        }



                                                        toggleCalendarVisibility(index, "departure");
                                                        return;
                                                    }
                                                }
                                                if (rangeOrDate?.from && rangeOrDate?.to && !moment(rangeOrDate.from).isSame(rangeOrDate.to)) {
                                                    toggleCalendarVisibility(index, null);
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
                                                            moment(rangeOrDate.from).format("DD/MM/YY")
                                                        );
                                                        setRoundTripStatus(true)
                                                        if (rangeOrDate?.from && rangeOrDate?.to && !moment(rangeOrDate.from).isSame(rangeOrDate.to)) {
                                                            toggleCalendarVisibility(index, null);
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

                                        formik?.values?.tripType === "multicity"
                                            ? formik?.values?.multiCitySegments?.[index]
                                                ?.departureDate
                                                ? new Date(
                                                    moment(
                                                        formik?.values?.multiCitySegments[index]
                                                            ?.departureDate,
                                                        "DD/MM/YY"
                                                    ).toISOString()
                                                )
                                                : undefined
                                            : formik?.values?.multiCitySegments?.[0]
                                                ?.departureDate
                                                ? new Date(
                                                    moment(
                                                        formik?.values?.multiCitySegments?.[0]
                                                            ?.departureDate,
                                                        "DD/MM/YY"
                                                    ).toISOString()
                                                )
                                                : undefined
                                    }
                                    onSelect={(rangeOrDate) => {
                                        if (formik?.values?.tripType === "multicity") {
                                            // Handle multi-city
                                            if (!rangeOrDate) return;

                                            const selectedDate = moment(rangeOrDate);
                                            const formattedDate = selectedDate.format("DD/MM/YY");

                                            if (rangeOrDate) {
                                                formik.setFieldValue(
                                                    `multiCitySegments[${index}].departureDate`,
                                                    formattedDate
                                                );
                                                const segments = formik?.values?.multiCitySegments;
                                                for (let i = index + 1; i < segments.length; i++) {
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
                                                toggleCalendarVisibility(index, null);
                                            }
                                            if (formik?.values?.multiCitySegments[index + 1]) {
                                                formik.setFieldValue(
                                                    `multiCitySegments[${index + 1}].from`,
                                                    formik?.values?.multiCitySegments[index]?.to
                                                );
                                                formik.setFieldValue(
                                                    `multiCitySegments[${index + 1}].originData`,
                                                    segment.destinationData
                                                );
                                            }
                                        } else {
                                            // Handle one-way
                                            if (rangeOrDate) {
                                                formik.setFieldValue(
                                                    `multiCitySegments[${index}].departureDate`,
                                                    moment(rangeOrDate).format("DD/MM/YY")
                                                );
                                                toggleCalendarVisibility(index, null);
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
                                        ...(formik?.values?.tripType === "multicity" &&
                                            index > 0
                                            ? [
                                                {
                                                    before: new Date(
                                                        moment(
                                                            formik?.values?.multiCitySegments[
                                                                index - 1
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
                                boxShadow: `${theme?.palette?.customColors?.black[6]} 0px 1px 4px`,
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
                                        width: formik?.values?.tripType === "multicity" ? "100%" : "50%", backgroundColor: theme?.palette?.customColors?.lightWhite[2],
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
                                        <div className="text-[16px] text-gray-500">
                                            {t("departure_date")}:
                                        </div>

                                        {/* Ensure consistent min-height for the date display */}
                                        <div
                                            className="date-line"
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                            }}
                                        >
                                            {formik?.values?.tripType === "multicity" ? (
                                                formik?.values?.multiCitySegments?.[index]
                                                    ?.departureDate ? (
                                                    <>
                                                        <span className="font-bold text-base">
                                                            {moment(
                                                                formik?.values?.multiCitySegments[index]
                                                                    ?.departureDate,
                                                                "DD/MM/YY"
                                                            ).format("Do")}
                                                        </span>
                                                        <span className="month-year text-[12px] text-gray-500 ml-1">
                                                            {moment(
                                                                formik?.values?.multiCitySegments[index]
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
                                            ) : formik?.values?.multiCitySegments[0]
                                                ?.departureDate ? (
                                                <>
                                                    <span className="font-bold text-base">
                                                        {moment(
                                                            formik?.values?.multiCitySegments[index]
                                                                ?.departureDate,
                                                            "DD/MM/YY"
                                                        ).format("Do")}
                                                    </span>
                                                    <span className="month-year text-[12px] text-gray-500 ml-1">
                                                        {moment(
                                                            formik?.values?.multiCitySegments[index]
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
                                        {formik?.values?.tripType === "multicity" &&
                                            formik?.values?.multiCitySegments?.[index]
                                                ?.departureDate ? (
                                            <div className="day text-[12px] text-gray-500">
                                                {moment(
                                                    formik?.values?.multiCitySegments[index]
                                                        ?.departureDate,
                                                    "DD/MM/YY"
                                                ).format("dddd")}
                                            </div>
                                        ) : formik?.values?.tripType === "roundtrip" &&
                                            formik?.values?.multiCitySegments?.[index]
                                                ?.departureDate ? (
                                            <div className="day text-[12px] text-gray-500">
                                                {moment(
                                                    formik?.values?.multiCitySegments[index]
                                                        ?.departureDate,
                                                    "DD/MM/YY"
                                                ).format("dddd")}
                                            </div>
                                        ) : formik?.values?.multiCitySegments?.[index]
                                            ?.departureDate ? (
                                            <div className="day text-[12px] text-gray-500">
                                                {moment(
                                                    formik?.values?.multiCitySegments[index]
                                                        ?.departureDate,
                                                    "DD/MM/YY"
                                                ).format("dddd")}
                                            </div>
                                        ) : null}
                                    </label>
                                </Box>
                                {/* returndate*/}
                                {formik?.values?.tripType != "multicity" && (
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
                                                    toggleCalendarVisibility(index, "return");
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
                                                    alignItems: "center",
                                                    position: "relative",
                                                }}
                                            >
                                                {formik?.values?.returnDate && !clickCount ? (
                                                    <>
                                                        <span className="font-bold text-base">
                                                            {moment(
                                                                formik?.values?.returnDate,
                                                                "DD/MM/YY"
                                                            ).format("Do")}
                                                        </span>
                                                        <span className="month-year text-[12px] text-gray-500 ml-1">
                                                            {moment(
                                                                formik?.values?.returnDate,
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
                                                                fontSize="small"
                                                                style={{ color: theme?.palette?.customColors?.white[0] }}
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
                                            {formik?.values?.returnDate && !clickCount && (
                                                <div className="day text-[12px] text-gray-500">
                                                    {moment(
                                                        formik?.values?.returnDate,
                                                        "DD/MM/YY"
                                                    ).format("dddd")}
                                                </div>
                                            )}
                                        </label>
                                    </Box>
                                )}
                                {formik.touched.returnDate &&
                                    formik.errors.returnDate && (
                                        <ValidationTooltip
                                            error={formik.errors?.returnDate}
                                            zindex='1'
                                        />
                                    )}
                            </Box>
                            <Button
                                onClick={() => submitDate(index)}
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
                )}
        </Box>
    )
}
