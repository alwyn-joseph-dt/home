
import ClearIcon from '@mui/icons-material/Clear';
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import { Box, Tooltip } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { FormikErrors } from "formik";
import moment from "moment";
import React from "react";
import "react-calendar/dist/Calendar.css";
import { DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";
import { useTranslation } from "react-i18next";
import {
    MultiCitySegment
} from "../../../utility/types/flights/flight-search/FlightSearch";
import "./CustomCalendar.css";


export default function HomeDepartureDateCalendar({ selectedIndex, formik, index, toggleCalendarVisibility, isMobile, calendarVisibility, calendarRef, handlePrevMonth, formatWeekdayName, handleNextMonth, currentMonth, setCurrentMonth, isRoundtripRangeSet, segment, setCalendarVisibility, doneSelectDate, removeSegment, handleDateChange }: any) {
    const { t } = useTranslation();
    const theme = useTheme();
    const isRTL = localStorage.getItem("isRtl") === "true";
    const [roundTripStatus, setRoundTripStatus] = React.useState(false);
    return (
        <Box
            sx={{
                position: "relative",
                width: {
                    xs: formik.values.tripType === "roundtrip" ||
                        formik.values.tripType === "oneway" ? "65%" : "100px"
                },
                height: formik.values.tripType == "multicity" ? "60px" : "auto",
                margin: 0,
                border: "1px solid transparent",
            }}
        >
            <Box sx={{ marginBottom: "0.5rem", display: "flex", flexDirection: "row", width: "100%" }}>
                <Box

                    sx={{
                        backgroundColor: theme?.palette?.customColors?.white[0],
                        width: formik.values.multiCitySegments.length > 2 && index === formik.values.multiCitySegments.length - 1 ? "auto" : "100%",
                        marginRight: formik.values.tripType != "multicity" ? "0.5rem" : "",
                        height: formik.values.tripType == "multicity" ? "60px" : "60px",
                        borderRadius: formik.values.tripType == "multicity" ? "10px" : "10px 0px 0px 10px",
                        padding: "5px 10px",
                        border: formik.touched.multiCitySegments?.[index]?.departureDate &&
                            (
                                formik.errors.multiCitySegments?.[
                                index
                                ] as FormikErrors<MultiCitySegment>
                            )?.departureDate ? `1px solid red` : `1px solid ${theme.palette.customColors?.brightGray[1]}`,
                    }}
                >
                    <label
                        className="calendar-label"
                        style={{ cursor: "pointer" }}
                        onClick={() => toggleCalendarVisibility(index, "departure")}
                    >
                        {formik.values.tripType != "multicity" && <div style={{ color: theme.palette.customColors?.black[1] }}
                            className={`text-[10px]  mb-0   ml-1.5   
                }`}
                        >
                            {t("departure_dt")}
                        </div>}

                        {/* Ensure consistent min-height for the date display */}
                        <div
                            className="date-line"
                            style={{
                                display: "flex",
                                alignItems: "center",
                                marginTop: "-5px",
                                [isRTL ? "marginRight" : "marginLeft"]: "6px",
                                paddingTop: formik.values.tripType == "multicity" ? "0.5em" : ""
                            }}
                        >
                            {formik.values.tripType === "multicity" ? (
                                formik.values.multiCitySegments?.[index]
                                    ?.departureDate ? (
                                    <>
                                        <Tooltip title={moment(
                                            formik.values.multiCitySegments[index]?.departureDate,
                                            "DD/MM/YY"
                                        ).format("dddd")} >
                                            <div className="flex flex-col justify-center">

                                                {isMobile ? (<span className="font-bold">
                                                    <span style={{ fontSize: "12px" }}>
                                                        {moment(formik.values.multiCitySegments[index]?.departureDate, "DD/MM/YY").format("DD")}
                                                    </span>
                                                    <span className="ml-0.5" style={{ fontSize: "9px" }}>
                                                        {moment(formik.values.multiCitySegments[index]?.departureDate, "DD/MM/YY").format("MMM")}
                                                    </span>
                                                </span>
                                                ) : (<span className="font-bold" style={{ fontSize: "12px" }}>
                                                    {moment(formik.values.multiCitySegments[index]?.departureDate, "DD/MM/YY").format("DD MMM")}
                                                </span>)}
                                                <span className="month-year text-[12px] text-gray-500 ml-1">
                                                    {moment(formik.values.multiCitySegments[index]?.departureDate, "DD/MM/YY").format("YYYY")}
                                                </span>

                                            </div></Tooltip>


                                    </>
                                ) : (
                                    <span className="add-city-text text-[12px]">{formik.values.tripType === "multicity" ? "Date" : t("add_date")}</span>
                                )
                            ) : formik.values.multiCitySegments[index]
                                ?.departureDate ? (
                                <>
                                    <div style={{ marginTop: "3px", marginBottom: "1.8px" }}>
                                        <span className="font-bold " style={{ fontSize: "12px" }}>
                                            {moment(
                                                formik.values.multiCitySegments[index]
                                                    ?.departureDate,
                                                "DD/MM/YY"
                                            ).format("Do")}
                                        </span>
                                        <span className="month-year text-[12px] text-gray-500 ml-1">
                                            {moment(
                                                formik.values.multiCitySegments[index]
                                                    ?.departureDate,
                                                "DD/MM/YY"
                                            ).format("MMM'YY")}
                                        </span></div>
                                </>
                            ) : (
                                <span className="add-city-text text-[12px]">{t("add_date")}</span>
                            )}
                        </div>

                        {/* Display the day of the week for the selected date */}
                        {formik.values.tripType === "multicity" &&
                            formik.values.multiCitySegments?.[index]?.departureDate ? (<></>

                        ) : formik.values.tripType === "roundtrip" &&
                            formik.values.multiCitySegments?.[index]
                                ?.departureDate ? (
                            <Box className={`day text-[12px] text-gray-500 ml-2}`}
                                sx={{
                                    fontSize: '10px',
                                    fontWeight: 400,
                                    marginLeft: "7px"
                                }}>

                                {moment(
                                    formik.values.multiCitySegments[index]?.departureDate,
                                    "DD/MM/YY"
                                ).format("dddd")}
                            </Box>
                        ) : formik.values.multiCitySegments?.[index]
                            ?.departureDate ? (
                            <Box className={`day text-[12px] text-gray-500 }`}
                                sx={{
                                    fontSize: '10px',
                                    fontWeight: 400,
                                    marginLeft: "7px"
                                }}>

                                {moment(
                                    formik.values.multiCitySegments[index]?.departureDate,
                                    "DD/MM/YY"
                                ).format("dddd")}
                            </Box>
                        ) : null}
                    </label>
                </Box>


                <Box className="ml-2">{formik.values.multiCitySegments.length > 2 &&
                    index ===
                    formik.values.multiCitySegments.length - 1 && (
                        <ClearIcon style={{ color: theme.palette.customColors?.lightGray[11], width: "17px", height: "18px", marginTop: "0.75em", marginRight: "0.5em", cursor: "pointer", }} onClick={() => removeSegment(index)} />

                    )}
                </Box>
            </Box>

            {/* Display the calendar web view */}
            {/* calendar visible web view  for departure*/}
            {!isMobile && calendarVisibility?.type === "departure" &&
                calendarVisibility.index === index && (
                    <Box
                        className={`absolute ${formik.values.tripType != "multicity" ? "end-[-8rem]  bottom-[-10rem]" : "end-[0rem]  bottom-[-13rem]"} z-20 bg-white rounded-md shadow-lg p-5 flex flex-row gap-2 w-[295px]`}
                        sx={{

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
                                style={{ left: '-3%' }}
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
                            {formik.values.tripType === "roundtrip" ? (


                                <DayPicker
                                    weekStartsOn={1}
                                    mode="range"
                                    month={currentMonth}
                                    onMonthChange={(month) => {
                                        setCurrentMonth(month);
                                    }}
                                    numberOfMonths={1}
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
                                            // Handle roundtrip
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
                                                            moment(rangeOrDate.from).format("DD/MM/YY")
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
                                    styles={{
                                        root: {
                                            display: "flex",
                                            gap: "2px",
                                            width: "100%",
                                            fontSize: "0.7rem",
                                        },
                                        month: {
                                            flex: "1",
                                            fontSize: "0.9rem",
                                        },
                                        caption: {
                                            textAlign: "center",
                                            fontWeight: "bold",
                                            marginBottom: "2px",
                                            fontSize: "0.8rem",
                                        },
                                        table: {
                                            backgroundColor: "white",
                                            fontSize: "0.7rem",
                                        },
                                        head: {
                                            fontWeight: "bold",
                                            color: "rgba(160, 160, 160, 1)",
                                            fontFamily: "Poppins",
                                            fontSize: "9px",
                                            lineHeight: "12px",
                                            textAlign: "center",
                                        },
                                        day_button: {
                                            width: '20px',
                                            height: '20px'
                                        },
                                        day: {
                                            textAlign: "center",
                                            padding: "1px 2px",
                                            cursor: "pointer",
                                            fontSize: "12px",
                                            fontWeight: "400",
                                            fontFamily: "Poppins",
                                            lineHeight: "16px",
                                            color: "rgb(18, 18, 18)",
                                            width: '35px',
                                            height: '20px'
                                        },
                                        day_selected: {
                                            backgroundColor: "rgba(0, 135, 250, 1) !important",
                                            color: "white !important",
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
                                            fontSize: "9px",
                                            lineHeight: "12px",
                                            color: "rgba(160, 160, 160, 1)",
                                        },
                                        caption_label: {
                                            paddingLeft: "15px !important"
                                        }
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
                                    numberOfMonths={1}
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
                                                // Close the calendar
                                                toggleCalendarVisibility(selectedIndex, null);
                                            }
                                            if (formik.values.multiCitySegments[selectedIndex + 1]) {
                                                formik.setFieldValue(
                                                    `multiCitySegments[${selectedIndex + 1}].from`,
                                                    formik.values.multiCitySegments[selectedIndex]?.to
                                                );
                                                formik.setFieldValue(
                                                    `multiCitySegments[${selectedIndex + 1}].originData`,
                                                    formik.values.multiCitySegments[selectedIndex]?.destinationData
                                                );
                                                formik.setFieldTouched(
                                                    `multiCitySegments[${selectedIndex + 1}].from`,
                                                    false
                                                );
                                            }
                                        } else {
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
                                    styles={{
                                        root: {
                                            display: "flex",
                                            gap: "2px",
                                            width: "100%",
                                            fontSize: "0.7rem",
                                        },
                                        month: {
                                            flex: "1",
                                            fontSize: "0.9rem",
                                        },
                                        caption: {
                                            textAlign: "center",
                                            fontWeight: "bold",
                                            marginBottom: "2px",
                                            fontSize: "0.8rem",
                                        },
                                        table: {
                                            backgroundColor: "white",
                                            fontSize: "0.7rem",
                                        },
                                        head: {
                                            fontWeight: "bold",
                                            color: "rgba(160, 160, 160, 1)",
                                            fontFamily: "Poppins",
                                            fontSize: "9px",
                                            lineHeight: "12px",
                                            textAlign: "center",
                                        },
                                        day_button: {
                                            width: '20px',
                                            height: '20px'
                                        },
                                        day: {
                                            textAlign: "center",
                                            padding: "1px 2px",
                                            cursor: "pointer",
                                            fontSize: "12px",
                                            fontWeight: "400",
                                            fontFamily: "Poppins",
                                            lineHeight: "16px",
                                            color: "rgb(18, 18, 18)",
                                            width: '35px',
                                            height: '20px'
                                        },
                                        day_selected: {
                                            backgroundColor: "rgba(0, 135, 250, 1) !important",
                                            color: "white !important",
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
                                            fontSize: "9px",
                                            lineHeight: "12px",
                                            color: "rgba(160, 160, 160, 1)",
                                        },
                                        caption_label: {
                                            paddingLeft: "15px !important"
                                        }
                                    }}
                                    className="day-picker-container"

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
                            )}

                        </div>
                    </Box>
                )}

            {/* calendar visible web view  for return*/}
            {!isMobile &&
                calendarVisibility?.type === "return" &&
                calendarVisibility.index === selectedIndex && (
                    <div
                        className="absolute end-[-11rem] bottom-[-10rem] z-20 bg-white rounded-md shadow-lg p-5 flex flex-row gap-2"
                        style={{
                        }}
                        ref={calendarRef}
                    >
                        <div className="calendar-wrapper">
                            {/* Custom Arrow Buttons */}
                            <button
                                className="custom-arrow-button left"
                                onClick={(e) => {
                                    e.preventDefault();
                                    handlePrevMonth();
                                }}
                                aria-label="Previous Month"
                                style={{ left: '-3%' }}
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
                            <DayPicker
                                weekStartsOn={1}
                                mode="range"
                                month={currentMonth}
                                onMonthChange={(month) => {
                                    setCurrentMonth(month);
                                }}
                                numberOfMonths={1}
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
                                            handleDateChange(selectedIndex, rangeOrDate.to, "return");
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
                                    root: {
                                        display: "flex",
                                        gap: "2px",
                                        width: "100%",
                                        fontSize: "0.7rem",
                                    },
                                    month: {
                                        flex: "1",
                                        fontSize: "0.9rem",
                                    },
                                    caption: {
                                        textAlign: "center",
                                        fontWeight: "bold",
                                        marginBottom: "2px",
                                        fontSize: "0.8rem",
                                    },
                                    table: {
                                        backgroundColor: "white",
                                        fontSize: "0.7rem",
                                    },
                                    head: {
                                        fontWeight: "bold",
                                        color: "rgba(160, 160, 160, 1)",
                                        fontFamily: "Poppins",
                                        fontSize: "9px",
                                        lineHeight: "12px",
                                        textAlign: "center",
                                    },
                                    day_button: {
                                        width: '20px',
                                        height: '20px'
                                    },
                                    day: {
                                        textAlign: "center",
                                        padding: "1px 2px",
                                        cursor: "pointer",
                                        fontSize: "12px",
                                        fontWeight: "400",
                                        fontFamily: "Poppins",
                                        lineHeight: "16px",
                                        color: "rgb(18, 18, 18)",
                                        width: '35px',
                                        height: '20px'
                                    },
                                    day_selected: {
                                        backgroundColor: "rgba(0, 135, 250, 1) !important",
                                        color: "white !important",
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
                                        fontSize: "9px",
                                        lineHeight: "12px",
                                        color: "rgba(160, 160, 160, 1)",
                                    },
                                    caption_label: {
                                        paddingLeft: "15px !important"
                                    }
                                }}
                                className="day-picker-container"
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
                        </div>
                    </div>
                )}



        </Box>

    )

}