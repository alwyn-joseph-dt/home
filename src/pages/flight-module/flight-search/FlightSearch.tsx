import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import {
    Autocomplete,
    Box,
    Button,
    Checkbox,
    Divider,
    FormControl,
    FormControlLabel,
    IconButton,
    InputAdornment,
    Radio,
    RadioGroup,
    TextField,
    Typography,
    useMediaQuery,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { format } from "date-fns";
import { FormikErrors, useFormik } from "formik";
import i18n from "i18next";
import moment from "moment";
import forge from "node-forge";
import React, { useEffect, useMemo, useRef, useState } from "react";
import "react-calendar/dist/Calendar.css";
import "react-day-picker/dist/style.css";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import * as Yup from "yup";
import CustomAutocomplete from "../../../components/core-module/autocomplete-suggestion/CustomAutocomplete";
import TravellerModal from "../../../components/core-module/traveller-modal/TravellerModal";
import {
    useFetchAirlineMutation,
    useFetchCabinClassMutation,
    useFetchPaxMutation,
} from "../../../store/musafirFlightLookupApi";
import { useLazyGetAutoCompleteGraphQuery } from "../../../store/slice/AirportAutoCompletegqlSlice";
import {
    setSearchData,
    updateDestinationInfo,
} from "../../../store/slice/FlightSearchSlice";
import { RootState } from "../../../store/store";
import { ROUTES } from "../../../utility/constant";
import { buildOrderedQueryStringFromPayload, formatDropdownData, handleEncrypt } from "../../../utility/helper";
import { formatAirportDropdownData } from "../../../utility/helperAirport";
import { useCurrencyDetails } from "../../../utility/hooks/useCurrencyDetails";
import {
    FormValues,
    MultiCitySegment,
    Option,
    SegmentField
} from "../../../utility/types/flights/flight-search/FlightSearch";
import ArrivalDateCalendar from "./ArrivalDateCalendar";
import "./CustomCalendar.css";
import DepartureDateCalendar from "./DepartureDateCalendar";


/**
 * FlightSearch is a React functional component that provides a flight search interface.
 * It allows users to search for flights by selecting trip type (oneway, roundtrip, or multicity),
 * specifying origin and destination airports, selecting departure and return dates, and choosing
 * the number of travelers and cabin class. The component integrates with various APIs to fetch
 * data for airlines, cabin classes, and airport suggestions. It uses Formik for form management
 * and Yup for validation. The component supports adding, removing, and swapping multiple flight
 * segments for multicity trips. It leverages React hooks and Material-UI components for styling
 * and responsiveness. Upon form submission, it dispatches search data to the store and navigates
 * to the search results page.
 */

const FlightSearch: React.FC = () => {
    const theme = useTheme();
    const { t } = useTranslation();
    const searchData = useSelector(
        (state: RootState) => state?.flightSearchSlice
    );
    const [fetchCabinClass, { data: cabinClassData }] = useFetchCabinClassMutation();
    const formattedCabinClassData = formatDropdownData(cabinClassData?.Response) || [];
    const [fetchAirline, { data: airlineData }] = useFetchAirlineMutation();
    const [trigger, { data: airportOrigindata }] = useLazyGetAutoCompleteGraphQuery();
    const [fetchPax] = useFetchPaxMutation();
    const [from, setFrom] = useState("");
    const [to, setTo] = useState("");
    const [airline, setAirline] = useState("");
    const [isRoundTrip, setIsRoundTrip] = useState(false);
    const [swapped, setSwapped] = useState(false);
    const [currentViewDate, setCurrentViewDate] = useState(new Date());
    const [openModal, setOpenModal] = useState(false);
    const [loader, setLoader] = useState(false)
    const [calendarVisibility, setCalendarVisibility] = useState<{
        index: number;
        type: "departure" | "return";
    } | null>(null);
    const [nonStop, setNonStop] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [isFocused, setIsFocused] = useState(false);
    const currency = useCurrencyDetails();
    const handleToggle = () => {
        setIsOpen((prev) => !prev);
    };
    const navigate = useNavigate();
    const activeClass = `text-white shadow-md [background:linear-gradient(93.93deg,#0083FF_0%,#9AC7FF_90.07%)]`;
    const inactiveClass = "text-black";
    const dispatch = useDispatch();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

    const handleTripTypeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        formik.setFieldTouched("from", false);
        formik.setFieldTouched("to", false);
        formik.setFieldTouched("returnDate", false)
        formik.setFieldTouched("returnDate", false)
        if (
            formik.values.multiCitySegments &&
            formik.values.multiCitySegments.length > 0
        ) {
            formik.values.multiCitySegments.forEach((_, index) => {
                const updatedTouched = {};

                Object.keys(formik.values).forEach((key) => {
                    if (formik.values as { [key: string]: any }) {
                        // Check if the field has a value
                        (updatedTouched as { [key: string]: boolean })[key] = true;
                    }
                });

                formik.resetForm({
                    values: formik.values, // Retain current form values
                    touched: updatedTouched, // Dynamically set touched based on values
                });
            });
        }
        formik.setFieldValue("tripType", event.target.value);
    };


    const decryptQueryString = (encodedQuery: string) => {
        const decoded = forge.util.decode64(encodedQuery);
        return decoded;
    }


    const decodeQueryStringAfterFirstQuestionMark = (url: string) => {
        const firstQIndex = url.indexOf("?");
        if (firstQIndex === -1) return url;
        const baseUrl = url.slice(0, firstQIndex);
        const encodedPart = url.slice(firstQIndex + 1);
        try {
            const decodedQueryString = decryptQueryString(encodedPart);
            return baseUrl + "?" + decodedQueryString;
        } catch (e) {
            console.error("Decoding failed:", e);
            return url;
        }
    };

    const decodedUrl = decodeQueryStringAfterFirstQuestionMark(
        window.location.href
    );
    // Extract the flightRefKey from the decoded URL
    const flightRefKey =
        decodedUrl.split("flightrefkey=")[1]?.split("/")[0] || null;
    const themeIndex = decodedUrl?.indexOf("theme");
    const fromThemeQuery = decodedUrl?.slice(themeIndex);

    const reEncodedThemeQuery = fromThemeQuery
        ? handleEncrypt(fromThemeQuery)
        : "";

    const handleNonStopChange = () => {
        // Toggle between true and false when clicking again
        setNonStop((prev) => !prev);
    };

    const validationSchema = () =>
        Yup.object({
            returnDate: isRoundTrip
                ? Yup.string().required(t("val_return_date_required"))
                : Yup.string(),
            cabinClass: Yup.string().required(t("val_cabin_required")),
            multiCitySegments: Yup.array()
                .of(
                    Yup.object({
                        from: Yup.string()
                            .required(t("val_origin_required")) // Required field
                            .matches(/^[A-Za-z]+$/, t("val_origin_no_chars_nums")) // Allow only alphabets
                            .trim() // Automatically trims leading and trailing spaces
                            .test(
                                "no-spaces-around",
                                t("val_origin_no_spaces"),
                                (value) => value === value?.trim()
                            ),
                        to: Yup.string()
                            .required(t("val_destination_required")) // Required
                            .matches(/^[A-Za-z]+$/, t("val_destination_no_chars_nums")) // Only alphabets
                            .test(
                                "no-spaces-around",
                                t("val_destination_no_spaces"), // No leading or trailing spaces
                                (value) => value === value?.trim()
                            )
                            .test(
                                "different-from",
                                t("val_compare_org_dest"), // Ensure "to" is different from "from"
                                function (value) {
                                    return value !== this.parent.from;
                                }
                            ),
                        departureDate: Yup.string().required(
                            t("val_departure_date_required")
                        ),
                    })
                )
                .min(1, "At least one multi-city segment is required")
                .max(6, "You can add up to 6 multi-city segments"),
        });

    let destinationInfo: MultiCitySegment[] = [];


    const formik = useFormik<FormValues>({
        initialValues: {
            tripType: searchData?.tripType || "oneway",
            returnDate: typeof searchData?.returnDate === 'string' ? searchData.returnDate : "",
            cabinClass:
                searchData?.filters?.cabinPreference?.length > 0
                    ? searchData?.filters?.cabinPreference[0]
                    : "",
            airlines:
                searchData?.filters?.airlines?.length > 0
                    ? searchData?.filters?.airlines[0]
                    : "",
            pax: {
                adult: searchData?.pax?.adult ? searchData?.pax?.adult : 1,
                child: searchData?.pax?.child || 0,
                infant: searchData?.pax?.infant || 0,
            },
            multiCitySegments: [
                {
                    from: searchData?.destinationInfo[0]?.from || "",
                    originCityName: searchData?.destinationInfo[0]?.originCityName || "",
                    to: searchData?.destinationInfo[0]?.to || "",
                    destinationCityName: searchData?.destinationInfo[0]?.destinationCityName || "",
                    departureDate: searchData?.destinationInfo[0]?.departureDate || "",
                    originData: null,
                    destinationData: searchData?.destinationInfo[0]?.destinationData || null,
                },

            ],

        },

        validationSchema,
        /**
         * Handles the form submission by logging the form values to the console.
         * @param {FormValues} values - The form values.
         */
        onSubmit: async (values) => {
            destinationInfo = values.multiCitySegments;
            try {
                // Dispatch action to save destination info and other necessary data
                dispatch(updateDestinationInfo(destinationInfo)); // Update destination info in store
                dispatch(
                    setSearchData({
                        currency: currency?.IsoCode3,
                        language: "EN",
                        pax: {
                            adult: values?.pax.adult,
                            child: values?.pax.child,
                            infant: values?.pax.infant,
                        },
                        returnDate: values?.returnDate,
                        filters: {
                            cabinPreference: [values?.cabinClass],
                            stopOver: nonStop ? [0] : [0, 1, 2, 3, 4, 5],
                            airlines: [values?.airlines],
                            discountCodes: [
                                {
                                    tmcId: "",
                                    organizationId: "",
                                    supplierCode: "",
                                },
                            ],
                            recommendedFlights: [],
                        },
                        destinationInfo: destinationInfo, // Save updated destination info
                        tripType: values?.tripType,
                    })
                );
                if (localStorage.getItem("templateValue")) {
                    navigate(`${ROUTES.SRP}?${handleEncrypt(`theme=${localStorage.getItem("templateValue")}${buildOrderedQueryStringFromPayload(values)}`)}`);
                } else {
                    navigate(`${ROUTES.SRP}?${handleEncrypt(`theme=0${buildOrderedQueryStringFromPayload(values)}`)}`);
                }
            } catch (error) {
                console.error(error); // Handle any errors
            }
        },
    });

    useEffect(() => {
        formik.validateForm();
    }, [i18n.language]);

    const memoizedCabinClassData = useMemo(
        () => formattedCabinClassData,
        [formattedCabinClassData]
    );

    useEffect(() => {
        if (memoizedCabinClassData?.length > 0) {
            const firstValue = memoizedCabinClassData?.[0]?.value?.toString() ?? "";
            if (firstValue !== formik.values.cabinClass) {
                formik.setFieldValue("cabinClass", firstValue); // Update Formik's value
            }
        }
    }, [cabinClassData]);

    const handleInputChange = async (value: string, index: number, field: string) => {
        setLoader(true);
        if (value?.length === 3) {
            try {
                const response = await trigger({
                    text: value
                }).unwrap();
                const data = formatAirportDropdownData(response?.Response?.Airport) || [];
                if (field === 'from') {
                    formik.setFieldValue(`multiCitySegments[${index}].originData`, data);
                } else {
                    formik.setFieldValue(`multiCitySegments[${index}].destinationData`, data);
                }
            } catch (error) {
                console.error("Error fetching airports:", error);
            }
        }
        setLoader(false)
    };

    let paxCount = formik.values.pax.adult + formik.values.pax.child + formik.values.pax.infant;

    useEffect(() => {
        fetchCabinClass({
            Context: {
                UserAgent: "string",
                TrackingId: "string",
                TransactionId: "string",
                IpAddress: "string",
                CountryCode: "string",
            },
            Request: {
                Language: "en",
            },
        });
        fetchPax({
            Context: {
                UserAgent: "string",
                TrackingId: "string",
                TransactionId: "string",
                IpAddress: "string",
                CountryCode: "string",
            },
            Request: {
                Language: "en",
            },
        });
    }, []);

    const formattedAirportOriginData =
        formatAirportDropdownData(airportOrigindata?.AutoCompleteGraph?.Response.Airport) || [];

    const formattedAirportDestinationData =
        formatAirportDropdownData(airportOrigindata?.AutoCompleteGraph?.Response.Airport) || [];

    // Airline API
    useEffect(() => {
        // if (from?.length === 3) {
        fetchAirline({
            Context: {
                UserAgent: "string",
                TrackingId: "string",
                TransactionId: "string",
                IpAddress: "string",
                CountryCode: "string",
            },
            Request: {
                SearchText: "",
                Language: "en",
            },
        });
        // }
    }, [airline, fetchAirline]);
    const formattedAirlineData = formatDropdownData(airlineData?.Response) || [];

    /**
     * Handles changes to individual multi-city segments.
     * Updates the `multiCitySegments` state with the new value and syncs it with Formik.
     * Triggers validation for the updated segment.
     * @param {number} index - The index of the segment to update.
     * @param {SegmentField} field - The field in the segment to update (e.g. "from", "to", "departureDate").
     * @param {string | null} value - The new value for the field, or null to clear it.
     */
    const handleSegmentChange = (
        index: number,
        field: SegmentField,
        value: string | null,
        data: any,
        cityName: string,
    ) => {
        // Create a copy of the segments array
        const updatedSegments = [...formik.values.multiCitySegments];

        // Update the specific segment field and relevant data
        updatedSegments[index] = {
            ...updatedSegments[index],
            [field]: value ?? "",
            ...(field === "from" && { originData: data }),
            ...(field === "from" && { originCityName: cityName }),
            ...(field === "to" && { destinationData: data }),
            ...(field === "to" && { destinationCityName: cityName }),
        };
        // Update Formik's field value
        formik.setFieldValue("multiCitySegments", updatedSegments);
        formik.validateForm();
    };

    /**
     * Handles the swap of the from and to fields for a specific multi-city segment.
     * This function is called when the swap button for a segment is clicked.
     * It swaps the values of the from and to fields for the segment in the `multiCitySegments` state.
     * @param {number} index - The index of the segment to swap.
     */
    const handleMultiCitySwap = (index: number) => {
        // Ensure `multiCitySegments` is a valid array
        const updatedSegments = Array.isArray(formik.values.multiCitySegments)
            ? [...formik.values.multiCitySegments]
            : [];

        if (updatedSegments[index]) {
            // Swap 'from' and 'to' values
            const tempFrom = updatedSegments[index].from;
            const tempTo = updatedSegments[index].to;
            const tempOriginData = updatedSegments[index].originData;
            const tempDestinationData = updatedSegments[index].destinationData;
            updatedSegments[index].from = tempTo;
            updatedSegments[index].to = tempFrom;
            updatedSegments[index].originData = tempDestinationData;
            updatedSegments[index].destinationData = tempOriginData;
            // Update the entire array in Formik
            formik.setFieldValue("multiCitySegments", updatedSegments);

            // Trigger validation after updating
            formik.validateForm();
        }
    };

    const addSegment = async () => {
        const errors = await formik.validateForm(); // Validate the entire form

        if (Object.keys(errors).length === 0) {
            // Proceed only if there are no validation errors
            if (formik.values.multiCitySegments.length < 6) {
                const newSegment = { from: formik.values.multiCitySegments[formik.values.multiCitySegments.length - 1].to, to: '', departureDate: '', originData: formik.values.multiCitySegments[formik.values.multiCitySegments.length - 1].destinationData, destinationData: null };
                const updatedSegments = [...formik.values.multiCitySegments, newSegment];
                formik.setFieldValue('multiCitySegments', updatedSegments);
            }
        } else {
            // Mark all fields as touched to show error messages
            formik.setTouched({
                ...formik.touched,
                multiCitySegments: formik.values.multiCitySegments.map((_, index) => ({
                    from: true,
                    to: true,
                    departureDate: true,
                    originData: true,
                    destinationData: true,
                })),
            });
        }
    };

    const removeSegment = (index: number) => {
        const updatedSegments = [...formik.values.multiCitySegments];
        updatedSegments.splice(index, 1);
        Object.keys(formik.touched).forEach((fieldName) => {
            formik.setFieldTouched(fieldName, false);
        });
        // Sync with Formik
        formik.setFieldValue("multiCitySegments", updatedSegments);
    };

    useEffect(() => {
        if (formik.values.tripType === 'oneway') {
            formik.setFieldValue('returnDate', '');
        }
        formik.setFieldValue('airlines', '');
        formik.setFieldValue('cabinClass', formattedCabinClassData?.[0]?.value)
        if (formik.values.tripType === 'oneway' || formik.values.tripType === 'roundtrip') {
            // Ensure multiCitySegments is either reset or converted to a single segment array
            if (
                Array.isArray(formik.values.multiCitySegments) &&
                formik.values.multiCitySegments.length > 0
            ) {
                formik.setFieldValue("multiCitySegments", [
                    {
                        from:
                            formik.values?.multiCitySegments?.[0]?.from ||
                            (searchData?.destinationInfo?.length > 0 &&
                                searchData?.destinationInfo?.[0]?.from) ||
                            "",
                        to:
                            formik.values?.multiCitySegments[0]?.to ||
                            (searchData?.destinationInfo?.length > 0 &&
                                searchData?.destinationInfo[0].to) ||
                            "",
                        departureDate:
                            formik.values?.multiCitySegments?.[0]?.departureDate ||
                            (searchData?.destinationInfo?.length > 0 &&
                                searchData?.destinationInfo?.[0]?.departureDate) ||
                            "",
                        originData:
                            formik.values?.multiCitySegments[0]?.originData ||
                            (searchData?.destinationInfo?.length > 0 &&
                                searchData?.destinationInfo[0].originData) ||
                            null,
                        destinationData:
                            formik.values?.multiCitySegments[0]?.destinationData ||
                            (searchData?.destinationInfo?.length > 0 &&
                                searchData?.destinationInfo[0].destinationData) ||
                            null,
                    },
                ]);
            } else {
                formik.setFieldValue("multiCitySegments", null); // Reset to null if no valid data exists
            }
        } else if (formik.values.tripType === "multicity") {
            // Initialize or update multiCitySegments for multicity trips
            if (!Array.isArray(formik.values.multiCitySegments)) {
                formik.setFieldValue("multiCitySegments", []);
            } else if (formik.values.multiCitySegments.length < 2) {
                const defaultSegments =
                    (searchData?.destinationInfo.length > 2 &&
                        searchData?.destinationInfo?.map((info) => ({
                            from: info?.from || "",
                            to: info?.to || "",
                            departureDate: info?.departureDate || "",
                            originData: info?.originData || null,
                            destinationData: info?.destinationData || null,
                        }))) ||
                    Array(2)
                        .fill(null)
                        .map((_, index) => ({
                            from:
                                index === 0
                                    ? formik.values.multiCitySegments[0]?.from ||
                                    (searchData?.destinationInfo?.length > 0 &&
                                        searchData.destinationInfo[0].from) ||
                                    ""
                                    : index === 1 ? formik.values.multiCitySegments[0]?.to || (searchData?.destinationInfo?.length > 1 && searchData.destinationInfo[1].to) || "" : "",
                            to:
                                index === 0
                                    ? formik.values.multiCitySegments[0]?.to ||
                                    (searchData?.destinationInfo?.length > 0 &&
                                        searchData.destinationInfo[0].to) ||
                                    ""
                                    : "",
                            departureDate:
                                index === 0
                                    ? formik.values.multiCitySegments[0]?.departureDate ||
                                    (searchData?.destinationInfo?.length > 0 &&
                                        searchData.destinationInfo[0].to) ||
                                    ""
                                    : "",
                            originData:
                                index === 0
                                    ? formik.values.multiCitySegments[0]?.originData ||
                                    (searchData?.destinationInfo?.length > 0 &&
                                        searchData.destinationInfo[0].originData) ||
                                    null
                                    : index === 1 ? formik.values.multiCitySegments[0]?.destinationData || (searchData?.destinationInfo?.length > 1 && searchData.destinationInfo[0].destinationData) || null : null,
                            destinationData:
                                index === 0
                                    ? formik.values.multiCitySegments[0]?.destinationData ||
                                    (searchData?.destinationInfo?.length > 0 &&
                                        searchData.destinationInfo[0].destinationData) ||
                                    null
                                    : null,
                        }));

                formik.setFieldValue("multiCitySegments", defaultSegments);
            } else {
                // Ensure the existing segments are synced with Formik
                formik.setFieldValue("multiCitySegments", searchData?.destinationInfo);
            }
        }
        if (formik.values.tripType === "roundtrip") {
            setIsRoundTrip(true);
        } else {
            setIsRoundTrip(false);
            formik.setFieldTouched("returnDate", false);
        }
    }, [formik.values.tripType]);

    //cal
    const calendarRef = useRef<HTMLDivElement | null>(null);

    const handleOutsideClick = (event: MouseEvent) => {
        if (
            calendarRef.current &&
            !calendarRef.current.contains(event.target as Node)
        ) {
            setCalendarVisibility(null); // Close the calendar
            if (formik.values.tripType === 'roundtrip' && !formik.values.returnDate) {
                formik.setFieldValue('tripType', 'oneway')
            }
        }
    };

    useEffect(() => {
        if (calendarVisibility) {
            document.addEventListener("mousedown", handleOutsideClick);
        } else {
            document.removeEventListener("mousedown", handleOutsideClick);
        }

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
        };
    }, [calendarVisibility]);

    // react day picker
    const handleDateChange = (
        index: number,
        date: Date,
        type: "departure" | "return"
    ) => {
        const formattedDate = moment(date).format("DD/MM/YY");

        if (type === "departure") {
            // Update departure date in Formik
            formik.setFieldValue(
                `multiCitySegments[${index}].departureDate`,
                formattedDate
            );

            // Clear any errors related to departureDate
            formik.setFieldTouched(
                `multiCitySegments[${index}].departureDate`,
                false
            );
            formik.setFieldError(
                `multiCitySegments[${index}].departureDate`,
                undefined
            );

            // Automatically reset return date if it’s earlier than the selected departure date
            if (
                formik.values.returnDate &&
                moment(formik.values.returnDate, "DD/MM/YY").isBefore(date)
            ) {
                formik.setFieldValue("returnDate", "");
            }
        } else if (type === "return") {
            // Update return date in Formik
            formik.setFieldValue("returnDate", formattedDate);

            // Clear any errors related to returnDate
            formik.setFieldTouched("returnDate", false);
            formik.setFieldError("returnDate", undefined);
        }

        if (!isMobile) {
            // Hide the calendar
            setCalendarVisibility(null);
        }
    };
    // Open the return calendar with default view set to the next day after departure date
    const toggleCalendarVisibility = (
        index: number,
        type: "departure" | "return" | null
    ) => {
        if (type === "return") {
            const departureDate =
                formik.values.multiCitySegments?.[index]?.departureDate;

            if (departureDate) {
                const nextDay = moment(departureDate, "DD/MM/YY")
                    .add(1, "day")
                    .toDate();
                setCurrentViewDate(nextDay);
            }
        }

        setCalendarVisibility((prev) =>
            prev?.index === index && prev?.type === type ? null : { index, type: type as "departure" | "return" }
        );
    };

    const [currentMonth, setCurrentMonth] = useState(new Date());

    const isRoundtripRangeSet =
        formik.values.multiCitySegments?.[0]?.departureDate &&
        formik.values.returnDate;

    // Logic to navigate to the previous month departure date
    const handlePrevMonth = () => {
        setCurrentMonth((prevMonth) => {
            const newMonth = new Date(prevMonth);
            newMonth.setMonth(newMonth.getMonth() - 1);
            return newMonth;
        });
    };

    const handleNextMonth = () => {
        setCurrentMonth((prevMonth) => {
            const newMonth = new Date(prevMonth);
            newMonth.setMonth(newMonth.getMonth() + 1);
            return newMonth;
        });
    };

    const doneSelectDate = (index: number) => {
        //departure close
        if (
            formik.values.multiCitySegments?.[0]?.departureDate ||
            formik.values.returnDate
        ) {
            toggleCalendarVisibility(index, null); // Close calendar only when both dates are selected
        }
    };

    // Modify the formatWeekdayName function to return a string
    const formatWeekdayName = (date: Date, options: any) => {
        return format(new Date(date), "EEE", { locale: options?.locale });
    };

    return (
        <div className="w-full p-5 sm:p-3 p-1 relative">
            <form onSubmit={formik.handleSubmit}>
                <Box display="flex" flexWrap="nowrap" gap={1} mb={2} pb={0}>
                    <FormControl component="fieldset" sx={{ mt: 2, ml: 1 }}>
                        <RadioGroup
                            row
                            aria-label="trip-type-label"
                            name="trip-type"
                            value={formik.values.tripType}
                            onChange={handleTripTypeChange}
                            data-testid={`TripType-change`}

                            sx={{
                                display: "flex",
                                flexWrap: "nowrap",
                                height: "26px",
                                marginLeft: 2
                            }}
                        >
                            <FormControlLabel
                                value="oneway"
                                className={`ml-2 p-2 rounded-[5px] ${formik.values.tripType === "oneway"
                                    ? activeClass
                                    : inactiveClass
                                    }`}
                                control={
                                    <Radio
                                        sx={{
                                            display: "none",
                                        }}
                                    />
                                }
                                label={
                                    <span style={{ whiteSpace: "nowrap", fontSize: isMobile ? "12px" : "16px", fontWeight: 400 }}>{t("one_way")}</span>
                                }
                            />
                            <FormControlLabel
                                className={`ml-2 p-2 rounded-[5px] ${formik.values.tripType === "roundtrip"
                                    ? activeClass
                                    : inactiveClass
                                    }`}
                                value="roundtrip"
                                control={
                                    <Radio
                                        sx={{
                                            display: "none",
                                        }}
                                    />
                                }
                                label={
                                    <span style={{ whiteSpace: "nowrap", fontSize: isMobile ? "12px" : "16px", fontWeight: 400 }}>
                                        {t("round_trip")}
                                    </span>
                                }
                            />
                            <FormControlLabel
                                className={`ml-2 p-2 rounded-[5px] ${formik.values.tripType === "multicity"
                                    ? activeClass
                                    : inactiveClass
                                    }`}
                                value="multicity"
                                control={
                                    <Radio
                                        sx={{
                                            display: "none",
                                        }}
                                    />
                                }
                                label={
                                    <span style={{ fontSize: isMobile ? "12px" : "16px", fontWeight: 400 }}>
                                        {t("multi_city")}
                                    </span>
                                }
                            />
                        </RadioGroup>
                    </FormControl>
                </Box>
                <Box>
                    {formik.values.multiCitySegments?.map((segment, index) => {

                        return (

                            <Box
                                key={index}
                                position="relative"
                                display="flex"
                                flexDirection={{ xs: "column", sm: "row" }}
                                alignItems="center"
                                gap={isMobile ? 1 : 0.5}
                                mb="8px"
                                width="100%"
                            >
                                {isMobile && (
                                    <Box
                                        sx={{
                                            display: "flex",
                                            justifyContent: "flex-end", // Ensures the IconButton is aligned to the right
                                            width: "100%", // Takes up the full width of the container
                                        }}
                                    >
                                        {formik.values.multiCitySegments.length > 2 &&
                                            index === formik.values.multiCitySegments.length - 1 && (
                                                <IconButton
                                                    onClick={() => removeSegment(index)}
                                                    aria-label="remove segment"
                                                >
                                                    <CloseIcon
                                                        sx={{
                                                            backgroundColor:
                                                                theme.palette.customColors?.blue[10],
                                                            color: theme.palette.customColors?.white[0],
                                                        }}
                                                    />
                                                </IconButton>
                                            )}
                                    </Box>
                                )}
                                <Box
                                    display="flex"
                                    flexDirection={{ xs: "column", sm: "row" }}
                                    alignItems="center"
                                    width="100%"
                                    position="relative"
                                    gap={isMobile ? 1 : 0.5}
                                >
                                    <CustomAutocomplete
                                        key={`from-${index}`}
                                        tripType={formik.values.tripType}
                                        onFocusChange={setIsFocused}
                                        options={!loader ? (!swapped ? (Array.isArray(segment?.originData) && segment?.originData?.length > 0 ? segment.originData : formattedAirportOriginData) : (Array.isArray(segment?.destinationData) && segment?.destinationData?.length > 0 ? segment.destinationData : formattedAirportDestinationData)) as Option[] : [] as Option[]}
                                        value={
                                            (!swapped
                                                ? Array.isArray(segment?.originData) && segment?.originData?.length > 0
                                                    ? segment.originData
                                                    : formattedAirportOriginData
                                                : Array.isArray(segment?.destinationData) && segment?.destinationData?.length > 0
                                                    ? segment.destinationData
                                                    : formattedAirportDestinationData
                                            ).find(
                                                (item) => item?.value === segment?.from
                                            ) || null as Option
                                        }
                                        placeholder={t("add_city")}
                                        label={t("From")}
                                        name={`multiCitySegments${index}from`}
                                        onChange={(newValue) => {
                                            handleSegmentChange(
                                                index,
                                                "from",
                                                newValue ? String(newValue.value) : "",
                                                !swapped
                                                    ? Array.isArray(segment?.originData) && segment?.originData?.length > 0
                                                        ? segment.originData
                                                        : formattedAirportOriginData
                                                    : Array.isArray(segment?.destinationData) && segment?.destinationData?.length > 0
                                                        ? segment.destinationData
                                                        : formattedAirportDestinationData,
                                                newValue ? String(newValue.cityName).split(",")[0].trim() : ""
                                            );
                                            if (index === 0) {
                                                formik.setFieldValue(
                                                    "from",
                                                    newValue ? newValue.value : ""
                                                );
                                            }
                                            !swapped ? setFrom("") : setTo("");
                                            formik.setFieldTouched(
                                                `multiCitySegments[${index}].from`,
                                                false
                                            );
                                        }}
                                        onChangeCapture={(e: React.ChangeEvent<HTMLInputElement>) => {
                                            handleInputChange(e.target.value, index, "from")
                                            !swapped ? setFrom(e.target.value) : setTo(e.target.value)

                                            // if (!swapped) {
                                            //     segment.originData = formattedAirportOriginData;
                                            // } else {
                                            //     segment.destinationData = formattedAirportDestinationData;
                                            // }
                                        }}
                                        onBlur={formik.handleBlur}
                                        error={
                                            formik.touched.multiCitySegments?.[index]?.from &&
                                            (
                                                formik.errors.multiCitySegments?.[
                                                index
                                                ] as FormikErrors<MultiCitySegment>
                                            )?.from
                                        }
                                        touched={formik.touched.multiCitySegments?.[index]?.from}
                                        disableDropdownArrow={true}
                                        sx={{
                                            width: "100%",
                                            // minWidth: {xs:"100%",sm:"230px"},
                                            padding: "1px",
                                            paddingTop: "5px",
                                            borderRadius: { xs: "15px", sm: "15px 0 0 15px" },
                                        }}
                                    />
                                    <Box
                                        sx={{
                                            position: "absolute",
                                            top: { xs: "40%", sm: "34%" },
                                            left: { xs: "calc(50% + 75px)", sm: "47%" },
                                            transform: { xs: "rotate(90deg)", sm: "rotate(0deg)" },
                                            zIndex: 9,
                                            boxShadow: "0 0 6px rgba(0, 0, 0, 0.1)",
                                            borderRadius: 1,
                                            width: "15px",
                                            height: "15px",
                                            visibility: isFocused ? 'hidden' : 'visible'
                                        }}
                                    >
                                        <IconButton
                                            onClick={() => handleMultiCitySwap(index)}
                                            data-testid={`swap-${index}-locations`}

                                            aria-label="swap locations"
                                            size="small"
                                            sx={{
                                                color: theme.palette.customColors?.blue[9],
                                                backgroundColor: theme.palette.customColors?.white[0],
                                                "&:hover": {
                                                    backgroundColor: theme.palette.customColors?.white[0],
                                                },
                                            }}
                                        >
                                            <SwapHorizIcon sx={{ fontSize: "18px" }} />
                                        </IconButton>
                                    </Box>
                                    <Box
                                        sx={{
                                            position: "absolute",
                                            top: { xs: "40%", sm: "34%" },
                                            left: { xs: "calc(50% + 75px)", sm: "47%" },
                                            transform: { xs: "rotate(90deg)", sm: "rotate(0deg)" },
                                            zIndex: 9,
                                            boxShadow: "0 0 6px rgba(0, 0, 0, 0.1)",
                                            borderRadius: 1,
                                            width: "15px",
                                            height: "15px",
                                            visibility: isFocused ? 'hidden' : 'visible'
                                        }}
                                    >
                                        <IconButton
                                            onClick={() => handleMultiCitySwap(index)}
                                            aria-label="swap locations"
                                            size="small"
                                            sx={{
                                                color: theme.palette.customColors?.blue[9],
                                                backgroundColor: theme.palette.customColors?.white[0],
                                                "&:hover": {
                                                    backgroundColor: theme.palette.customColors?.white[0],
                                                },
                                            }}
                                        >
                                            <SwapHorizIcon sx={{ fontSize: "18px" }} />
                                        </IconButton>
                                    </Box>
                                    <CustomAutocomplete
                                        key={`to-${index}`}
                                        tripType={formik.values.tripType}
                                        onFocusChange={setIsFocused}
                                        options={!loader ? (!swapped ? (Array.isArray(segment?.destinationData) && segment?.destinationData?.length > 0 ? segment.destinationData : formattedAirportDestinationData) : (Array.isArray(segment?.originData) && segment?.originData?.length > 0 ? segment.originData : formattedAirportOriginData)) as Option[] : [] as Option[]}
                                        value={
                                            (!swapped
                                                ? Array.isArray(segment?.destinationData) && segment?.destinationData?.length > 0
                                                    ? segment.destinationData
                                                    : formattedAirportDestinationData
                                                : Array.isArray(segment?.originData) && segment?.originData?.length > 0
                                                    ? segment.originData
                                                    : formattedAirportOriginData
                                            ).find(
                                                (item: { value: string }) => item?.value === segment?.to
                                            ) || null
                                        }
                                        placeholder={t("add_city")}
                                        label={t("to")}
                                        name={`multiCitySegments${index}to`}
                                        data-testid={`multiCitySegments-${index}-to`}

                                        onChange={(newValue) => {
                                            handleSegmentChange(
                                                index,
                                                "to",
                                                newValue ? String(newValue.value) : "",
                                                !swapped
                                                    ? Array.isArray(segment?.destinationData) && segment?.destinationData?.length > 0
                                                        ? segment.destinationData
                                                        : formattedAirportDestinationData
                                                    : Array.isArray(segment?.originData) && segment?.originData?.length > 0
                                                        ? segment.originData
                                                        : formattedAirportOriginData,
                                                newValue ? String(newValue.cityName).split(",")[0].trim() : ""
                                            );
                                            if (index === 0) {
                                                formik.setFieldValue(
                                                    "to",
                                                    newValue ? newValue.value : ""
                                                );
                                            }
                                            !swapped ? setTo("") : setFrom("");
                                            formik.setFieldTouched(
                                                `multiCitySegments[${index}].to`,
                                                false
                                            );
                                        }}
                                        onChangeCapture={(e: React.ChangeEvent<HTMLInputElement>) => {
                                            handleInputChange(e.target.value, index, "to")
                                            !swapped ? setTo(e.target.value) : setFrom(e.target.value)
                                            // if (!swapped) {
                                            //     segment.destinationData = formattedAirportDestinationData;
                                            // } else {
                                            //     segment.originData = formattedAirportOriginData;
                                            // }
                                        }}
                                        onBlur={formik.handleBlur}
                                        error={
                                            formik.touched.multiCitySegments?.[index]?.to &&
                                            (
                                                formik.errors.multiCitySegments?.[
                                                index
                                                ] as FormikErrors<MultiCitySegment>
                                            )?.to
                                        }
                                        touched={formik.touched.multiCitySegments?.[index]?.to}
                                        disableDropdownArrow={true}
                                        sx={{
                                            // minWidth: "230px",
                                            paddingLeft: "5px",
                                            padding: "1px",
                                            paddingTop: "5px",
                                            borderRadius: { xs: "15px", sm: "0" },
                                            width: "100%",
                                        }}
                                    />
                                </Box>
                                <DepartureDateCalendar formik={formik} index={index} toggleCalendarVisibility={toggleCalendarVisibility} isMobile={isMobile} calendarVisibility={calendarVisibility} calendarRef={calendarRef} handlePrevMonth={handlePrevMonth} formatWeekdayName={formatWeekdayName} handleNextMonth={handleNextMonth} currentMonth={currentMonth} setCurrentMonth={setCurrentMonth} isRoundtripRangeSet={isRoundtripRangeSet} segment={segment} setCalendarVisibility={setCalendarVisibility} doneSelectDate={doneSelectDate} />
                                {(formik.values.tripType === "roundtrip" ||
                                    formik.values.tripType === "oneway") && (
                                        <ArrivalDateCalendar formik={formik} isMobile={isMobile} toggleCalendarVisibility={toggleCalendarVisibility} index={index} calendarVisibility={calendarVisibility} calendarRef={calendarRef} handlePrevMonth={handlePrevMonth} handleNextMonth={handleNextMonth} currentMonth={currentMonth} doneSelectDate={doneSelectDate} handleDateChange={handleDateChange} formatWeekdayName={formatWeekdayName} setCurrentMonth={setCurrentMonth} setCalendarVisibility={setCalendarVisibility}
                                        />
                                    )}
                                <Box
                                    className="container"
                                    sx={{
                                        display: "flex",
                                        width: { xs: "100%", sm: "50%" }, // Ensure the container spans the full width
                                    }}
                                >
                                    {index === 0 ? (
                                        <Box
                                            className={`rounded-sm text-center bg-[${theme.palette.background.paper}] shadow-md`}
                                            sx={{
                                                backgroundColor: "#fff",
                                                height: { xs: "65px", sm: "80px" },
                                                // borderTopRightRadius: '15px',
                                                // borderBottomRightRadius: '15px',
                                                flex: 1, // Take full width of the container
                                                overflow: "hidden",
                                                borderRadius: { xs: "15px", sm: "0px 15px 15px 0px" },
                                            }}
                                        >
                                            <Button
                                                onClick={() => setOpenModal(true)}
                                                sx={{
                                                    display: "flex",
                                                    flexDirection: "column",
                                                    alignItems: "flex-start",
                                                    textTransform: "none",
                                                    padding: 1,
                                                    width: "100%",
                                                }}
                                            >
                                                <Typography
                                                    sx={{
                                                        color: "#6B7280",
                                                        whiteSpace: "nowrap",
                                                        fontSize: "10px",
                                                        marginBottom: { xs: 0, sm: 1 },
                                                        marginLeft: "10px",
                                                    }}
                                                >
                                                    {t("traveller_class")}
                                                </Typography>
                                                <Typography
                                                    sx={{
                                                        whiteSpace: "nowrap",
                                                        color: theme.palette.text.primary,
                                                        fontWeight: 600,
                                                        fontSize: { xs: "14px", sm: "18px" },
                                                        marginLeft: "10px",
                                                    }}
                                                >
                                                    {paxCount}
                                                    <span
                                                        className="ml-1"
                                                        style={{
                                                            color: theme.palette.text.secondary,
                                                            fontSize: isMobile ? "12px" : "14px",
                                                            fontWeight: "normal",

                                                        }}
                                                    >
                                                        {t("traveller")}
                                                    </span>
                                                </Typography>
                                                <Typography
                                                    sx={{ whiteSpace: "nowrap", marginLeft: "10px" }}
                                                    variant="caption"
                                                    color="text.secondary"


                                                >
                                                    {
                                                        // Find the selected cabin class label
                                                        formattedCabinClassData?.find(
                                                            (cabinClass) =>
                                                                String(cabinClass.value) ===
                                                                formik.values.cabinClass
                                                        )?.label
                                                    }
                                                </Typography>
                                            </Button>
                                        </Box>
                                    ) : (
                                        <>
                                            {!isMobile && (
                                                <Box
                                                    className={`rounded-sm`}
                                                    sx={{
                                                        backgroundColor:
                                                            formik.values.tripType === "multicity" &&
                                                                index === formik.values.multiCitySegments.length - 1
                                                                ? index === 5
                                                                    ? "transparent"
                                                                    : "#fff"
                                                                : "transparent",
                                                        height: "80px",
                                                        borderTopRightRadius: "15px",
                                                        borderBottomRightRadius: "15px",
                                                        flex: 1,
                                                        display: "flex",
                                                        flexDirection: "column",
                                                        alignItems: "flex-start",
                                                        justifyContent: "center",
                                                        gap: 1,
                                                    }}
                                                >
                                                    {/* Condition to display "Remove Route" button in the second-to-last segment */}
                                                    {formik.values.multiCitySegments.length > 2 &&
                                                        index === formik.values.multiCitySegments.length - 2 &&
                                                        formik.values.multiCitySegments.length < 6 && (
                                                            <Button
                                                                onClick={() => removeSegment(index)}
                                                                aria-label="remove segment"
                                                                sx={{ textTransform: "none" }}
                                                                startIcon={
                                                                    <CloseIcon
                                                                        sx={{
                                                                            backgroundColor: theme.palette.customColors?.blue[10],
                                                                            color: theme.palette.customColors?.white[0],
                                                                        }}
                                                                    />
                                                                }
                                                            >
                                                                <Typography
                                                                    sx={{
                                                                        color: theme.palette.customColors?.blue[10],
                                                                    }}
                                                                >
                                                                    {t("remove_route")}
                                                                </Typography>
                                                            </Button>
                                                        )}

                                                    {/* Condition to display "Remove Route" button in the 6th segment when the maximum limit is reached */}
                                                    {formik.values.multiCitySegments.length === 6 &&
                                                        index === 5 && (
                                                            <Button
                                                                onClick={() => removeSegment(index)}
                                                                aria-label="remove segment"
                                                                sx={{ textTransform: "none" }}
                                                                startIcon={
                                                                    <CloseIcon
                                                                        sx={{
                                                                            backgroundColor: theme.palette.customColors?.blue[10],
                                                                            color: theme.palette.customColors?.white[0],
                                                                        }}
                                                                    />
                                                                }
                                                            >
                                                                <Typography
                                                                    sx={{
                                                                        color: theme.palette.customColors?.blue[10],
                                                                    }}
                                                                >
                                                                    {t("remove_route")}
                                                                </Typography>
                                                            </Button>
                                                        )}

                                                    {/* Condition to display "Add Another Route" button in the last segment */}
                                                    {formik.values.multiCitySegments.length < 6 &&
                                                        formik.values.tripType === "multicity" &&
                                                        formik.values.multiCitySegments.length > 1 &&
                                                        index === formik.values.multiCitySegments.length - 1 && (
                                                            <Button
                                                                startIcon={<AddIcon />}
                                                                onClick={addSegment}
                                                                sx={{
                                                                    flex: "0 0 auto",
                                                                    backgroundColor: "#fff", // Set the background color to black
                                                                    color: theme.palette.customColors?.blue[10], // Optional: Set text color to white for better contrast
                                                                    "&:hover": {
                                                                        backgroundColor: "#fff", // Optional: Set hover color
                                                                    },
                                                                    textTransform: "none",
                                                                }}
                                                            >
                                                                {t("add_route")}
                                                            </Button>
                                                        )}
                                                </Box>
                                            )}
                                        </>
                                    )}
                                </Box>
                                {index < formik.values.multiCitySegments.length - 1 && (
                                    <Divider
                                        sx={{
                                            backgroundColor: "#5a6271",
                                            width: "100%",
                                            height: 1,
                                            marginY: 1,
                                            display: { xs: "block", sm: "none" },
                                        }}
                                    />
                                )}
                                {isMobile && (
                                    <Box
                                        sx={{
                                            display: "flex",
                                            justifyContent:
                                                formik.values.tripType === "multicity"
                                                    ? "space-between"
                                                    : "flex-start",
                                            width: "100%",
                                            marginLeft: "5px",
                                        }}
                                    >
                                        {index === formik.values.multiCitySegments.length - 1 && (
                                            <Box sx={{ width: "100%" }}>
                                                <Box
                                                    sx={{
                                                        display: "flex",
                                                        justifyContent: "space-between",
                                                    }}
                                                >
                                                     <Box
                                                    sx={{
                                                        display: "flex",
                                                        flexDirection: "row",
                                                        alignItems: "center",
                                                    }}
                                                    onClick={handleToggle}
                                                >
                                                    <Typography
                                                        sx={{
                                                            color: "#0087fa",
                                                            textDecoration: "underline",
                                                            marginTop:
                                                                formik.values.tripType === "multicity"
                                                                    ? "4px"
                                                                    : "",
                                                        }}
                                                    >
                                                         {isOpen ? t("less_filters") : t("more_filters")} 
                                                    </Typography>
                                                    <IconButton
                                                        sx={{
                                                            padding: 0,
                                                            margin: 0,
                                                            minWidth: 0,
                                                        }}
                                                    >
                                                        {isOpen ? (
                                                            <KeyboardArrowUpIcon sx={{ color: "#0087fa" }} />
                                                        ) : (
                                                            <KeyboardArrowDownIcon
                                                                sx={{ color: "#0087fa" }}
                                                            />
                                                        )}
                                                    </IconButton>
                                                </Box> 

                                                    {formik.values.multiCitySegments.length < 6 &&
                                                        formik.values.tripType === "multicity" &&
                                                        formik.values.multiCitySegments.length > 1 &&
                                                        index ===
                                                        formik.values.multiCitySegments.length - 1 && (
                                                            <Button
                                                                startIcon={<AddIcon />}
                                                                onClick={addSegment}
                                                                sx={{
                                                                    backgroundColor: "transparent",
                                                                    color: theme.palette.customColors?.blue[10],
                                                                    "&:hover": {
                                                                        backgroundColor: "transparent",
                                                                    },
                                                                    textTransform: "none",
                                                                }}
                                                            >
                                                                {t("add_route")}
                                                            </Button>
                                                        )}
                                                </Box>
                                                {/* {isOpen && ( */}
                                                <Box
                                                    sx={{
                                                        display: isOpen ? "block" : "none", // Always render, but hide when not open
                                                        transition: "opacity 0.3s ease-in-out", // Smooth show/hide effect
                                                        opacity: isOpen ? 1 : 0,
                                                        pointerEvents: isOpen ? "auto" : "none", // Prevent interactions when hidden
                                                    }}
                                                >
                                                    <Box
                                                        sx={{
                                                            display: "flex",
                                                            flexDirection: "column", // Ensure content is stacked vertically
                                                            alignItems: "flex-start",
                                                            paddingTop: 2,
                                                        }}
                                                    >
                                                        <Autocomplete
                                                            options={formattedAirlineData || []}
                                                            value={
                                                                formattedAirlineData.find((option) => option.value === formik.values.airlines) || null
                                                            }
                                                            onChange={(_, newValue) => {
                                                                if (newValue) {
                                                                    const selectedOption = formattedAirlineData.find((option) => option.value === newValue.value);
                                                                    if (selectedOption) {
                                                                        formik.setFieldValue('airlines', selectedOption.value);
                                                                    }
                                                                }
                                                            }}
                                                            onBlur={formik.handleBlur}
                                                            clearOnBlur={false}
                                                            onChangeCapture={(e: React.ChangeEvent<HTMLInputElement>) => {
                                                                formik.setFieldValue('airlines', e.target.value);
                                                            }}
                                                            renderInput={(params) => (
                                                                <TextField
                                                                    {...params}
                                                                    variant="outlined"
                                                                    placeholder={t('enter_airline')}
                                                                    onInput={(e) => {
                                                                        const input = e.target as HTMLInputElement;
                                                                        input.value = input.value.replace(
                                                                            /[^a-zA-Z]/g,
                                                                            ""
                                                                        ); // Allow only alphabets, no spaces
                                                                    }}
                                                                    error={
                                                                        formik.touched.airlines &&
                                                                        Boolean(formik.errors.airlines)
                                                                    }
                                                                    helperText={
                                                                        formik.touched.airlines &&
                                                                        formik.errors.airlines
                                                                    }
                                                                    sx={{
                                                                        width: "100%",
                                                                        "& .MuiOutlinedInput-root": {
                                                                            height: "30px",
                                                                            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                                                                                borderColor: "#0087fa",
                                                                            },
                                                                            "&.MuiInputBase-root": {
                                                                                padding: 0,
                                                                            },
                                                                        },
                                                                        "& .MuiInputAdornment-root": {
                                                                            position: "absolute",
                                                                            right: 0,
                                                                            top: 0,
                                                                            height: "100%",
                                                                            display: "flex",
                                                                            alignItems: "center",
                                                                        },
                                                                    }}
                                                                    InputProps={{
                                                                        ...params.InputProps,
                                                                        endAdornment: (
                                                                            <InputAdornment position="end" sx={{ padding: 0, margin: 0 }}>
                                                                                <KeyboardArrowDownIcon sx={{ color: '#0087fa', fontSize: '1.2rem', marginRight: 0 }} />
                                                                            </InputAdornment>
                                                                        ),
                                                                    }}
                                                                />
                                                            )}
                                                            sx={{
                                                                backgroundColor:
                                                                    theme.palette.customColors?.white[0],
                                                                width: "100%",
                                                            }}
                                                        />
                                                        <FormControl component="fieldset" sx={{ ml: 0.2 }}>
                                                            <FormControlLabel
                                                                control={
                                                                    <Checkbox
                                                                        checked={nonStop}
                                                                        onChange={handleNonStopChange}
                                                                        sx={{
                                                                            color: "#0087fa",
                                                                            "&.Mui-checked": {
                                                                                color: "#0087fa",
                                                                            },
                                                                            "& .MuiSvgIcon-root": {
                                                                                fontSize: 25,
                                                                            },
                                                                        }}
                                                                    />
                                                                }
                                                                label={
                                                                    <Typography
                                                                        variant="body1"
                                                                        sx={{ marginTop: 0.15 }}
                                                                    >
                                                                        {t("direct_flights_only")}
                                                                    </Typography>
                                                                }
                                                            />
                                                        </FormControl>
                                                    </Box>
                                                </Box>
                                            </Box>
                                        )}
                                    </Box>
                                )}
                            </Box>
                        )
                    }

                    )}
                </Box>
                <TravellerModal
                    open={openModal}
                    onClose={() => setOpenModal(false)}
                    formik={formik}
                    formattedCabinClassData={formattedCabinClassData}
                    t={t}
                    isCabinClassModalRequire={true}
                />
                {!isMobile && <>
                    {/* <Box sx={{ display: 'flex', flexDirection: 'row', paddingLeft: 2 ,cursor: 'pointer'}}>

                        {isOpen ? <Typography sx={{ color: "#0087fa", textDecoration: "underline" }}>{t('less_filters')}</Typography> : <Typography sx={{ color: "#0087fa", textDecoration: "underline" }}>{t('more_filters')}</Typography>}

                        <IconButton
                            onClick={handleToggle}
                            sx={{
                                padding: 0,
                                margin: 0,
                                minWidth: 0,
                               
                            }}>
                            {isOpen ? <KeyboardArrowUpIcon sx={{ color: "#0087fa" }} /> : <KeyboardArrowDownIcon sx={{ color: "#0087fa" }} />}
                        </IconButton>
                    </Box> */}
                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: 'row',
                            paddingLeft: 2,
                            alignItems: 'center',
                            cursor: 'pointer',
                            width: 'fit-content'
                        }}
                        onClick={handleToggle} // Click on text or arrow triggers toggle
                    >
                        <Typography sx={{ color: "#0087fa", textDecoration: "underline" }}>
                            {t(isOpen ? 'less_filters' : 'more_filters')}
                        </Typography>

                        <IconButton
                            sx={{
                                padding: 0,
                                margin: 0,
                                minWidth: 0
                            }}
                        >
                            {isOpen ? <KeyboardArrowUpIcon sx={{ color: "#0087fa" }} /> : <KeyboardArrowDownIcon sx={{ color: "#0087fa" }} />}
                        </IconButton>
                    </Box>

                    {/* {isOpen && ( */}
                    <Box sx={{
                        display: isOpen ? "block" : "none", // Always render, but hide when not open
                        transition: "opacity 0.3s ease-in-out", // Smooth show/hide effect
                        opacity: isOpen ? 1 : 0,
                        pointerEvents: isOpen ? "auto" : "none", // Prevent interactions when hidden
                    }}>
                        <Box sx={{ display: "flex", flexDirection: "row", alignItems: "center", ml: 1, paddingTop: 1 }}>
                            <Autocomplete
                                options={formattedAirlineData || []}
                                value={
                                    formattedAirlineData.find((option) => option.value === formik.values.airlines) || null
                                }
                                onChange={(_, newValue) => {
                                    if (newValue) {
                                        const selectedOption = formattedAirlineData.find((option) => option.value === newValue.value);
                                        if (selectedOption) {
                                            formik.setFieldValue('airlines', selectedOption.value);
                                        }
                                    }
                                }}
                                onBlur={formik.handleBlur}
                                clearOnBlur={false}
                                onChangeCapture={(e: React.ChangeEvent<HTMLInputElement>) => {
                                    formik.setFieldValue('airlines', e.target.value);
                                }}
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        variant="outlined"
                                        placeholder={t('enter_airline')}
                                        onInput={(e) => {
                                            const input = e.target as HTMLInputElement;
                                            input.value = input.value.replace(/[^a-zA-Z]/g, ''); // Allow only alphabets, no spaces
                                        }}
                                        error={formik.touched.airlines && Boolean(formik.errors.airlines)}
                                        helperText={formik.touched.airlines && formik.errors.airlines}
                                        sx={{
                                            width: "100%",
                                            "& .MuiOutlinedInput-root": {
                                                height: "30px",
                                                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                                                    borderColor: "#0087fa",
                                                },
                                                "&.MuiInputBase-root": {
                                                    padding: 0,
                                                },
                                            },
                                            "& .MuiInputAdornment-root": {
                                                position: "absolute",
                                                right: 0,
                                                top: 0,
                                                height: "100%",
                                                display: "flex",
                                                alignItems: "center",
                                            },
                                        }}
                                        InputProps={{
                                            ...params.InputProps,
                                            endAdornment: (
                                                <InputAdornment position="end" sx={{ padding: 0, margin: 0 }}>
                                                    <KeyboardArrowDownIcon sx={{ color: '#0087fa', fontSize: '1.2rem', marginRight: 0, cursor: 'pointer' }} />
                                                </InputAdornment>
                                            ),
                                        }}
                                    />
                                )}
                                sx={{
                                    backgroundColor: theme.palette.customColors?.white[0],
                                    width: "200px",
                                    height: "30px"
                                }}
                            />
                            <FormControl component="fieldset" sx={{ ml: 2 }}>
                                <FormControlLabel
                                    control={
                                        <Checkbox
                                            checked={nonStop}
                                            onChange={handleNonStopChange}
                                            sx={{
                                                color: '#0087fa',
                                                '&.Mui-checked': {
                                                    color: '#0087fa',
                                                },
                                                '& .MuiSvgIcon-root': {
                                                    fontSize: 25,
                                                },
                                            }}
                                        />
                                    }
                                    label={
                                        <Typography
                                            variant="body1"
                                            sx={{ marginTop: 0.15 }}
                                        >
                                            {t('direct_flights_only')}
                                        </Typography>
                                    }
                                />
                            </FormControl>
                        </Box>
                    </Box>
                    {/* )} */}
                </>}
                <Box
                    display="flex"
                    mt={2}
                    ml={isMobile ? 0 : -3}
                    gap={2}
                    width="100%"
                    justifyContent="center"
                >
                    <Button
                        type="submit"
                        size="large"
                        variant="contained"
                        sx={{
                            color: "white",
                            width: { xs: '157px', md: '200px' },
                            height: '40px',
                            position: "absolute",
                            bottom: "-36px",
                            borderRadius: "10px",
                            textTransform: "none",
                            backgroundColor: theme.palette.customColors?.blue[10],
                        }}
                    >
                        {t("search_flight")}
                    </Button>
                </Box>
            </form>
        </div>
    );
};
export default FlightSearch;