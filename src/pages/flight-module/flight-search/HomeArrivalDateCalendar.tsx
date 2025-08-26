
import CloseIcon from "@mui/icons-material/Close";
import { Box } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import moment from "moment";
import React from "react";
import "react-calendar/dist/Calendar.css";
import "react-day-picker/dist/style.css";
import { useTranslation } from "react-i18next";
import "./CustomCalendar.css";



export default function HomeArrivalDateCalendar({ formik, index, toggleCalendarVisibility, isMobile }: any) {
    const { t } = useTranslation();
    const theme = useTheme();
    const isRTL = localStorage.getItem("isRtl") === "true";
    return (<Box
        onClick={() => formik.setFieldValue('tripType', 'roundtrip')}
        sx={{
            position: "relative",
            width: { xs: "50%", sm: "200px" },
            border:

                "1px solid transparent",
        }}
    >
        <Box sx={{
            backgroundColor: theme?.palette?.customColors?.white[0],
            borderRadius: "0px 10px 10px 0px",
            height: "60px",
            padding: "5px 10px",
            border: formik.touched.returnDate && formik.errors.returnDate ? "1px solid red" : `1px solid ${theme.palette.customColors?.brightGray[1]}`,
            marginBottom: "0.5rem",


        }}
        >
            {/* Close icon to cancel the return date */}
            <span
                className="cross-icon"
                onClick={(e) => {
                    e.stopPropagation();
                    formik.setFieldValue("returnDate", null);
                    formik.setFieldValue("tripType", "oneway");
                    formik.setTouched({
                        ...formik.touched,
                        returnDate: false,
                    });
                }}
                style={{
                    position: "absolute",
                    zIndex: 100,
                    top: isMobile ? "11px" : "13px",
                    [isRTL ? "left" : "right"]: 0,
                    transform: "translateY(-50%)",
                    backgroundColor: formik.values.tripType === "oneway" ? "transparent" : theme?.palette?.customColors?.blue[10],
                    color: theme?.palette?.customColors?.white[0],
                    fontSize: "6px",
                    padding: isMobile ? "1px" : "4px",
                    cursor: "pointer",
                    borderRadius: isRTL ? "10px 0px 0px 0px" : "0px 10px 0px 0px",

                }}
            >

                <CloseIcon

                    sx={{ color: theme?.palette?.customColors?.white[0], fontSize: "20px" }}
                />
            </span>
            <label
                className="calendar-label"
                style={{ cursor: "pointer", position: "relative", color: theme.palette.customColors?.black[1] }}
                onClick={(e) => {

                    // Prevent opening the calendar if the cross icon is clicked
                    if (e.target instanceof HTMLElement && !e.target.closest(".cross-icon")) {
                        toggleCalendarVisibility(index, "return");
                    }

                }}
            >
                <div
                    className={`text-[10px] mb-0   ml-1.5
                }`}
                >
                    {t("return_dt")}
                </div>

                {/* Ensure default "Add Date" is shown if no return date is selected */}
                <div
                    className="date-line"
                    style={{
                        display: "flex",
                        alignItems: "center",
                        position: "relative",
                        marginTop: "-5px",
                        [isRTL ? "marginRight" : "marginLeft"]: "6px",
                    }}
                >
                    {formik.values.returnDate ? (
                        <>
                            <span className="font-bold " style={{ fontSize: "12px" }}>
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


                        </>
                    ) : (
                        <span className="add-city-text text-[12px]">{t("add_date")}</span>
                    )}
                </div>

                {/* Display the day of the week for the selected return date */}
                {formik.values.returnDate && (
                    <div className={`day text-[12px] text-gray-500 ml-2`}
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
    </Box>)
}