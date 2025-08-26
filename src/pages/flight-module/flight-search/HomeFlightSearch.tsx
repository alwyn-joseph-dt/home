
import { KeyboardArrowDown } from "@mui/icons-material";
import AddIcon from "@mui/icons-material/Add";
import ClearIcon from '@mui/icons-material/Clear';
import CloseIcon from "@mui/icons-material/Close";
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import PersonAddAltIcon from '@mui/icons-material/PersonAddAlt';
import { Autocomplete, Box, Button, Checkbox, FormControl, FormControlLabel, IconButton, InputAdornment, Radio, RadioGroup, TextField, Tooltip, Typography, useMediaQuery, } from "@mui/material";
import { styled, useTheme } from "@mui/material/styles";
import { format } from "date-fns";
import { FormikErrors, useFormik } from "formik";
import i18n from "i18next";
import moment from "moment";
import forge from "node-forge";
import React, { useEffect, useMemo, useRef, useState } from "react";
import "react-calendar/dist/Calendar.css";
import { DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import * as Yup from "yup";
import SwapIcon from '../../../assets/images/SwapIcon.svg';
import HomeCustomAutoComplete from "../../../components/core-module/autocomplete-suggestion/HomeCustomAutoComplete";
import {
    useFetchAirlineMutation,
    useFetchAirportsMutation,
    useFetchCabinClassMutation,
    useFetchPaxMutation
} from "../../../store/musafirFlightLookupApi";
import { useLazyGetAutoCompleteGraphQuery } from "../../../store/slice/AirportAutoCompletegqlSlice";
import {
    setSearchData,
    updateDestinationInfo,
} from "../../../store/slice/FlightSearchSlice";
import { RootState } from "../../../store/store";
import { ROUTES } from "../../../utility/constant";
import { buildOrderedQueryStringFromPayload, formatDropdownData, handleEncrypt, Setting, User } from "../../../utility/helper";
import { formatAirportDropdownData } from "../../../utility/helperAirport";
import { useCurrencyDetails } from "../../../utility/hooks/useCurrencyDetails";
import useSearch from "../../../utility/hooks/useSearch";
import {
    FormValues,
    MultiCitySegment,
    Option,
    SegmentField
} from "../../../utility/types/flights/flight-search/FlightSearch";
import "./CustomCalendar.css";
import HomeDepartureDateCalendar from "./HomeDepartureDateCalendar";
import HomeArrivalDateCalendar from "./HomeArrivalDateCalendar";
import MobileDepartureCalendar from "./MobileDepartureCalendar";
import MobileArrivalCalendar from "./MobileArrivalCalendar";

/**
 * A form component for searching flights
 *
 * @param {boolean} [isEmployee=false] - Whether the user is an employee or not
 * @returns {React.ReactElement} A React component
 */
const HomeFlightSearch = () => {
    const theme = useTheme();
    const isRTL = localStorage.getItem("isRtl") === "true";
    const isInspectStatus = localStorage.getItem("inspectStatus") === "true";
    const { t } = useTranslation();
    const searchData = useSelector(
        (state: RootState) => state?.flightSearchSlice
    );
    const [fetchCabinClass, { data: cabinClassData }] =
        useFetchCabinClassMutation();
    const formattedCabinClassData =
        formatDropdownData(cabinClassData?.Response) || [];
    const [fetchAirline, { data: airlineData }] = useFetchAirlineMutation();
    const [isOpen, setIsOpen] = useState(false);
    const [fetchAirports] = useFetchAirportsMutation();
    const [trigger, { data: airportOrigindata, error, isLoading }] = useLazyGetAutoCompleteGraphQuery();
    const [fetchPax, { data: paxData }] = useFetchPaxMutation();
    const [from, setFrom] = useState("");
    const [to, setTo] = useState("");
    const [airline, setAirline] = useState("");
    const [isRoundTrip, setIsRoundTrip] = useState(false);
    const [swapped, setSwapped] = useState(false);
    const [currentViewDate, setCurrentViewDate] = useState(new Date());
    const [openModal, setOpenModal] = useState(false);
    const [loader, setLoader] = useState(false)
    const [isFocused, setIsFocused] = useState(false);
    const [selectedClass, setSelectedClass] = useState<Setting | null>({ label: "Any", value: "Any" });
    const [calendarVisibility, setCalendarVisibility] = useState<{
        index: number;
        type: "departure" | "return";
    } | null>(null);
    const [nonStop, setNonStop] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [searchText, setSearchText] = useState("");

    const navigate = useNavigate();
    const activeClass = `text-[${theme.palette.customColors?.blue[10]}] `;
    const inactiveClass = `text-[${theme.palette.customColors?.black[1]}] `;
    const dispatch = useDispatch();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
    const { setShowMap, setCoordinates } = useSearch();
    const [selectedIndex, setSelectedIndex] = useState(0);
    const HFSRef = useRef<HTMLDivElement | null>(null);
    const [open, setOpen] = useState(false);
    const [openTraveller, setOpenTraveller] = useState(false);
    const [openAirline, setOpenAirline] = useState(false);
    const [roundTripStatus, setRoundTripStatus] = React.useState(false);
    const currency = useCurrencyDetails();
    const CustomTextField = styled(TextField)({
        "& .MuiOutlinedInput-root": {
            backgroundColor: theme.palette.customColors?.white[0],
            borderRadius: "6px",
            border: `1px solid ${theme.palette.customColors?.brightGray[1]}`,
            fontSize: "12px",
            fontWeight: 600,
            lineHeight: "15px",
            paddingTop: "2rem",
            height: "100%",
            color: theme.palette.customColors?.black[1], // Default text color
            "&::placeholder": {
                color: theme.palette.customColors?.brightGray[0], // Gray placeholder
                opacity: 1, // Ensure the placeholder color is visible
            },            // color: theme.palette.customColors?.black[1],
            fontFamily: "Poppins",
            "& fieldset": {
                border: "none",
            },
        },

        "& .MuiOutlinedInput-input": {
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            width: "100%",

        },
        "& .MuiInputAdornment-root svg": {
            color: theme.palette.customColors?.black[1],
        },
    });
    const [users, setUsers] = useState<User[]>([

    ]);
    const [allUsers, setAllUsers] = useState<User[]>([
        { name: "Naina Singh", email: "nainasing@gmail.com" },
        { name: "Naveen Singh", email: "naveensingh@gmail.com" },
        { name: "Yajnadutta", email: "yajnaduttab@gmail.com" }
    ])
    const handleRemove = (user: User, indextoRemove: number) => {
        setUsers(users.filter((_, index) => index !== indextoRemove));
        setAllUsers((prevUsers) => [...prevUsers, user]);


    }
    const handleTraveler = (traveler: User) => {
        setUsers((prevUsers) => [...prevUsers, traveler]);
        setAllUsers(allUsers.filter((user) => user.email != traveler.email));


    }

    const handleNonStopChange = () => {
        setNonStop((prev) => !prev);
    };

    const scrollToBottom = () => {
        if (isOpen) {
            HFSRef.current?.scrollTo({
                top: document.documentElement.scrollHeight,
                behavior: "smooth"
            });
        }
    }

    useEffect(() => {
        scrollToBottom();
    }, [isOpen]);

    const handleToggle = () => {
        setIsOpen((prev) => !prev);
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

    const themeIndex = decodedUrl?.indexOf("theme");
    const fromThemeQuery = decodedUrl?.slice(themeIndex);

    const reEncodedThemeQuery = fromThemeQuery
        ? handleEncrypt(fromThemeQuery)
        : "";

    const handleTripTypeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        formik.setFieldTouched("from", false);
        formik.setFieldTouched("to", false);
        formik.setFieldTouched("returnDate", false)
        formik.setFieldTouched("returnDate", false)
        if (
            formik?.values?.multiCitySegments &&
            formik?.values?.multiCitySegments?.length > 0
        ) {
            formik?.values?.multiCitySegments.forEach((_, index) => {
                const updatedTouched = {};

                Object.keys(formik?.values).forEach((key) => {
                    if (formik?.values as { [key: string]: any }) {
                        (updatedTouched as { [key: string]: boolean })[key] = true;
                    }
                });

                formik.resetForm({
                    values: formik?.values,
                    touched: updatedTouched,
                });
            });
        }
        formik.setFieldValue("tripType", event.target.value);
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
                            .required(t("val_origin_required"))
                            .matches(/^[A-Za-z]+$/, t("val_origin_no_chars_nums"))
                            .trim()
                            .test(
                                "no-spaces-around",
                                t("val_origin_no_spaces"),
                                (value) => value === value?.trim()
                            ),
                        to: Yup.string()
                            .required(t("val_destination_required"))
                            .matches(/^[A-Za-z]+$/, t("val_destination_no_chars_nums"))
                            .test(
                                "no-spaces-around",
                                t("val_destination_no_spaces"),
                                (value) => value === value?.trim()
                            )
                            .test(
                                "different-from",
                                t("val_compare_org_dest"),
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
            returnDate: typeof searchData?.returnDate === 'string' ? searchData?.returnDate : "",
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
                    returnDate: searchData?.destinationInfo[0]?.returnDate || "",
                    originData: null,
                    destinationData:
                        searchData?.destinationInfo[0]?.destinationData || null,
                },

            ],

        },

        validationSchema,
        /**
         * Handles the form submission by logging the form values to the console.
         * @param {FormValues} values - The form values?.
         */
        onSubmit: async (values) => {
            destinationInfo = values?.multiCitySegments;
            try {
                dispatch(updateDestinationInfo(destinationInfo));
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
                        destinationInfo: destinationInfo,
                        tripType: values?.tripType,
                    })
                );
                if (localStorage.getItem("templateValue")) {
                    navigate(`${ROUTES.SRP}?${handleEncrypt(`theme=${localStorage.getItem("templateValue")}${buildOrderedQueryStringFromPayload(values)}`)}`);
                } else {
                    navigate(`${ROUTES.SRP}?${handleEncrypt(`theme=0${buildOrderedQueryStringFromPayload(values)}`)}`);
                }
            } catch (error) {
                console.error(error);
            }
        },
    });

    const handleChangeAirline = async (value: string) => {

        try {
            if (value?.length < 3) {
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
            }
            if (value?.length === 3) {
                fetchAirline({
                    Context: {
                        UserAgent: "string",
                        TrackingId: "string",
                        TransactionId: "string",
                        IpAddress: "string",
                        CountryCode: "string",
                    },
                    Request: {
                        SearchText: value,
                        Language: "en",
                    },
                });
            }
        }
        catch (error) {
            console.error("Error fetching airports:", error);
        }
    }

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
            if (firstValue !== formik?.values?.cabinClass) {
                formik.setFieldValue("cabinClass", firstValue);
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

    let paxCount = formik?.values?.pax.adult + formik?.values?.pax.child + formik?.values?.pax.infant;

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

    useEffect(() => {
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
        const updatedSegments = [...formik?.values?.multiCitySegments];

        updatedSegments[index] = {
            ...updatedSegments[index],
            [field]: value ?? "",
            ...(field === "from" && { originData: data }),
            ...(field === "from" && { originCityName: cityName }),
            ...(field === "to" && { destinationData: data }),
            ...(field === "to" && { destinationCityName: cityName }),
        };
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
        const updatedSegments = Array.isArray(formik?.values?.multiCitySegments)
            ? [...formik?.values?.multiCitySegments]
            : [];

        if (updatedSegments[index]) {
            const tempFrom = updatedSegments[index].from;
            const tempTo = updatedSegments[index].to;
            const tempOriginData = updatedSegments[index].originData;
            const tempDestinationData = updatedSegments[index].destinationData;
            const originCityName = updatedSegments[index].originCityName;
            const destinationCityName = updatedSegments[index].destinationCityName
            updatedSegments[index].from = tempTo;
            updatedSegments[index].to = tempFrom;
            updatedSegments[index].originData = tempDestinationData;
            updatedSegments[index].destinationData = tempOriginData;
            updatedSegments[index].originCityName = destinationCityName;
            updatedSegments[index].destinationCityName = originCityName;
            formik.setFieldValue("multiCitySegments", updatedSegments);
            formik.validateForm();
        }
    };

    const addSegment = async () => {
        const errors = await formik.validateForm();

        if (Object.keys(errors)?.length === 0) {
            if (formik?.values?.multiCitySegments?.length < 6) {
                const newSegment = { from: formik?.values?.multiCitySegments[formik?.values?.multiCitySegments?.length - 1].to, to: '', departureDate: '', originData: formik?.values?.multiCitySegments[formik?.values?.multiCitySegments?.length - 1].destinationData, destinationData: null };
                const updatedSegments = [...formik?.values?.multiCitySegments, newSegment];
                formik.setFieldValue('multiCitySegments', updatedSegments);
            }
        } else {
            formik.setTouched({
                ...formik.touched,
                multiCitySegments: formik?.values?.multiCitySegments.map((_, index) => ({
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
        const updatedSegments = [...formik?.values?.multiCitySegments];
        updatedSegments.splice(index, 1);
        Object.keys(formik.touched).forEach((fieldName) => {
            formik.setFieldTouched(fieldName, false);
        });
        formik.setFieldValue("multiCitySegments", updatedSegments);
    };

    useEffect(() => {
        if (formik?.values?.tripType === 'oneway') {
            formik.setFieldValue('returnDate', '');
        }
        formik.setFieldValue('airlines', '');
        formik.setFieldValue('cabinClass', formattedCabinClassData?.[0]?.value)
        if (formik?.values?.tripType === 'oneway' || formik?.values?.tripType === 'roundtrip') {
            if (
                Array.isArray(formik?.values?.multiCitySegments) &&
                formik?.values?.multiCitySegments?.length > 0
            ) {
                formik.setFieldValue("multiCitySegments", [
                    {
                        from:
                            formik?.values?.multiCitySegments?.[0]?.from ||
                            (searchData?.destinationInfo?.length > 0 &&
                                searchData?.destinationInfo?.[0]?.from) ||
                            "",
                        to:
                            formik?.values?.multiCitySegments[0]?.to ||
                            (searchData?.destinationInfo?.length > 0 &&
                                searchData?.destinationInfo[0].to) ||
                            "",
                        departureDate:
                            formik?.values?.multiCitySegments?.[0]?.departureDate ||
                            (searchData?.destinationInfo?.length > 0 &&
                                searchData?.destinationInfo?.[0]?.departureDate) ||
                            "",
                        originData:
                            formik?.values?.multiCitySegments[0]?.originData ||
                            (searchData?.destinationInfo?.length > 0 &&
                                searchData?.destinationInfo[0].originData) ||
                            null,
                        destinationData:
                            formik?.values?.multiCitySegments[0]?.destinationData ||
                            (searchData?.destinationInfo?.length > 0 &&
                                searchData?.destinationInfo[0].destinationData) ||
                            null,
                    },
                ]);
            } else {
                formik.setFieldValue("multiCitySegments", null);
            }
        } else if (formik?.values?.tripType === "multicity") {
            if (!Array.isArray(formik?.values?.multiCitySegments)) {
                formik.setFieldValue("multiCitySegments", []);
            } else if (formik?.values?.multiCitySegments?.length < 2) {
                const defaultSegments =
                    (searchData?.destinationInfo?.length > 2 &&
                        searchData?.destinationInfo?.map((info) => ({
                            from: info.from || "",
                            to: info.to || "",
                            departureDate: "",
                            originData: info.originData || null,
                            destinationData: info.destinationData || null,
                        }))) ||
                    Array(2)
                        .fill(null)
                        .map((_, index) => ({
                            from:
                                index === 0
                                    ? formik?.values?.multiCitySegments[0]?.from ||
                                    (searchData?.destinationInfo?.length > 0 &&
                                        searchData?.destinationInfo[0].from) ||
                                    ""
                                    : index === 1 ? formik?.values?.multiCitySegments[0]?.to || (searchData?.destinationInfo?.length > 1 && searchData?.destinationInfo[1].to) || "" : "",
                            to:
                                index === 0
                                    ? formik?.values?.multiCitySegments[0]?.to ||
                                    (searchData?.destinationInfo?.length > 0 &&
                                        searchData?.destinationInfo[0].to) ||
                                    ""
                                    : "",
                            departureDate:
                                index === 0
                                    ? formik?.values?.multiCitySegments[0]?.departureDate ||
                                    (searchData?.destinationInfo?.length > 0 &&
                                        searchData?.destinationInfo[0].to) ||
                                    ""
                                    : "",
                            originData:
                                index === 0
                                    ? formik?.values?.multiCitySegments[0]?.originData ||
                                    (searchData?.destinationInfo?.length > 0 &&
                                        searchData?.destinationInfo[0].originData) ||
                                    null
                                    : index === 1 ? formik?.values?.multiCitySegments[0]?.destinationData || (searchData?.destinationInfo?.length > 1 && searchData?.destinationInfo[0].destinationData) || null : null,
                            destinationData:
                                index === 0
                                    ? formik?.values?.multiCitySegments[0]?.destinationData ||
                                    (searchData?.destinationInfo?.length > 0 &&
                                        searchData?.destinationInfo[0].destinationData) ||
                                    null
                                    : null,
                        }));

                formik.setFieldValue("multiCitySegments", defaultSegments);
            } else {
                formik.setFieldValue("multiCitySegments", searchData?.destinationInfo);
            }
        }
        if (formik?.values?.tripType === "roundtrip") {
            setIsRoundTrip(true);
        } else {
            setIsRoundTrip(false);
            formik.setFieldTouched("returnDate", false);
        }
    }, [formik?.values?.tripType]);

    const calendarRef = useRef<HTMLDivElement | null>(null);

    const handleOutsideClick = (event: MouseEvent) => {
        if (
            calendarRef.current &&
            !calendarRef.current.contains(event.target as Node)
        ) {
            setCalendarVisibility(null);
            if (formik?.values?.tripType === 'roundtrip' && !formik?.values?.returnDate) {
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
                formik?.values?.returnDate &&
                moment(formik?.values?.returnDate, "DD/MM/YY").isBefore(date)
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
                formik?.values?.multiCitySegments?.[index]?.departureDate;

            if (departureDate) {
                const nextDay = moment(departureDate, "DD/MM/YY")
                    .add(1, "day")
                    .toDate();
                setCurrentViewDate(nextDay);
            }
        }
        setSelectedIndex(index)
        setCalendarVisibility((prev) =>
            prev?.index === index && prev?.type === type ? null : { index, type: type as "departure" | "return" }
        );
    };

    const [currentMonth, setCurrentMonth] = useState(new Date());

    const isRoundtripRangeSet =
        formik?.values?.multiCitySegments?.[0]?.departureDate &&
        formik?.values?.returnDate;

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
        if (
            formik?.values?.multiCitySegments?.[0]?.departureDate ||
            formik?.values?.returnDate
        ) {
            toggleCalendarVisibility(index, null);
        }
    };

    // Modify the formatWeekdayName function to return a string
    const formatWeekdayName = (date: Date, options: any) => {
        return format(new Date(date), "EEE", { locale: options?.locale });
    };
    const getInitials = (name: string) => {
        return name
            .split(" ")
            .map(word => word.charAt(0))
            .join("")
            .toUpperCase();
    };
    const getAirportCityNames = (multiSegments: any[]): string[] => {
        if (!multiSegments?.length) return [];
        const result: { from: string; to: string }[] = [];

        for (let i = 0; i < multiSegments?.length; i++) {
            const segment = multiSegments[i];
            const { from, to, originData, destinationData, originCityName, destinationCityName } = segment;

            if (from && to) {
                const fromCityObj = originData?.find(item => item.value === from);
                const fromCityName = originCityName
                    ? originCityName
                    : fromCityObj
                        ? String(fromCityObj.cityName)?.split(",")[0]?.trim()
                        : from;

                const toCityObj = destinationData?.find(item => item.value === to);
                const toCityName = destinationCityName
                    ? destinationCityName
                    : toCityObj
                        ? String(toCityObj.cityName)?.split(",")[0]?.trim()
                        : to;

                result.push({
                    from: `from-${fromCityName} (${from})`,
                    to: `to-${toCityName} (${to})`
                });
            }
        }
        const uniqueResult = removeConsecutiveDuplicates(result)
        return uniqueResult;
    };
    const removeConsecutiveDuplicates = (arr: any[]): any[] => {
        if (!Array.isArray(arr)) return [];

        return arr?.filter((item, index) => index === 0 || item !== arr[index - 1]);

    }

    useEffect(() => {
        if (
            formik?.values?.multiCitySegments?.[0]?.from !== "" ||
            formik?.values?.multiCitySegments?.[0]?.to !== ""
        ) {
            setShowMap(true);
            const airportCodes: string[] = formik?.values?.tripType === "multicity"
                ? formik?.values?.multiCitySegments
                    ?.flatMap((segment: any, index: number) =>
                        index != 0 ? (segment?.from && segment?.to ? [`from-${segment.from}`, `to-${segment.to}`] : []) : ([segment?.from && `from-${segment.from}`, segment?.to && `to-${segment.to}`])
                    ) || [] : formik?.values?.multiCitySegments
                        ?.flatMap((segment: any) => [segment?.from && `from-${segment.from}`, segment?.to && `to-${segment.to}`])
                        ?.filter(Boolean) || [];
            setCoordinates(airportCodes);
            const event = new CustomEvent("flightMapUpdate", {
                detail: {
                    showMap: true,
                    coordinates: airportCodes
                }
            });
            document.dispatchEvent(event);
        }
    }, [formik?.values?.multiCitySegments]);
    return (
        <>
            <Box ref={HFSRef} className=" sm:p-2  relative mt-[-30px]  " sx={{
                marginLeft: "-10px",
                paddingX: "20px", backgroundColor: theme?.palette?.customColors?.white[0], overflowY: "auto", overflowX: "hidden",
                width: isMobile ? "100%" : "350px",
                "&::-webkit-scrollbar": {
                    width: "5px",
                    borderRadius: "2.5px",
                    backgroundColor: theme.palette.customColors?.white[0],

                },
                "&::-webkit-scrollbar-thumb": {
                    backgroundColor: theme.palette.customColors?.brightGray[3],
                    borderRadius: "2.5px",

                },
            }}>
                <form onSubmit={formik.handleSubmit}>
                    <Box display="flex" flexWrap="nowrap" gap={1} pb={0} sx={{ marginLeft: "0.5rem", marginBottom: "1rem", marginTop: "1rem" }} >
                        <FormControl component="fieldset" sx={{ ml: 1 }}>
                            <RadioGroup
                                row
                                aria-label="trip-type-label"
                                name="trip-type"
                                value={formik?.values?.tripType}
                                onChange={handleTripTypeChange}
                                data-testid={`TripType-change`}

                                sx={{
                                    display: "flex",
                                    flexWrap: "nowrap",


                                }}
                            >
                                <FormControlLabel
                                    value="oneway"
                                    className={` ${formik?.values?.tripType === "oneway"
                                        ? activeClass
                                        : inactiveClass
                                        }
                                    `}
                                    control={
                                        <Radio
                                            sx={{
                                                display: "none",
                                            }}
                                        />
                                    }
                                    label={
                                        <span style={{ whiteSpace: "nowrap", fontSize: "10px", fontWeight: formik?.values?.tripType === "oneway" ? "600" : "500", }}>{t("one_way_home")}</span>
                                    }
                                />
                                <FormControlLabel
                                    className={` ${formik?.values?.tripType === "roundtrip"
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
                                        <span className="ml-4" style={{ whiteSpace: "nowrap", fontSize: "10px", fontWeight: formik?.values?.tripType === "roundtrip" ? "600" : "500", }}>{t("round_trip_home")}</span>


                                    }
                                />
                                <FormControlLabel
                                    className={`  ${formik?.values?.tripType === "multicity"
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
                                        <span className="ml-4" style={{ whiteSpace: "nowrap", fontSize: "10px", fontWeight: formik?.values?.tripType === "multicity" ? "600" : "500", }}>{t("multi_city")}</span>
                                    }
                                />
                            </RadioGroup>
                        </FormControl>
                    </Box>
                    <Box className="flex flex-col " sx={{
                        height: isMobile ? "" : "max-content",
                        minHeight: isMobile ? "" : "370px",
                        maxHeight: isMobile ? "" : "410px",
                    }} >
                        {formik?.values?.tripType === "multicity" && (
                            <Box className="flex flex-row w-[100%] justify-around items-start" sx={{ gap: 1 }} >
                                <Typography color={theme.palette.customColors?.brightGray[0]} fontSize="10px" fontWeight="400" sx={{ width: "100%", marginLeft: "10px", }}>{t('From')}</Typography>
                                <Typography color={theme.palette.customColors?.brightGray[0]} fontSize="10px" fontWeight="400" sx={{ marginLeft: isMobile ? "-10px" : "40px", width: "100%", }}>{t('to')}</Typography>
                                <Typography color={theme.palette.customColors?.brightGray[0]} fontSize="10px" fontWeight="400" sx={{ width: "100%", marginLeft: isMobile ? "-10px" : "40px", marginRight: isMobile ? "-1rem" : "20px", }}>{t('date')}</Typography>
                            </Box>
                        )}

                        {formik?.values?.multiCitySegments?.map((segment, index) => {

                            return (

                                <Box key={index} className=" relative flex " gap={1} sx={{
                                    width: formik?.values?.tripType == "multicity" ? (isMobile ? "100%" : "320px") : "auto",
                                    justifyContent: formik?.values?.tripType == "multicity" ? (isMobile ? "center" : "") : ""
                                }} >
                                    <Box
                                        display="flex"
                                        flexDirection="column"
                                        width={isMobile ? "100%" : "auto"}
                                        gap={1}

                                    >
                                        {/* multicity */}
                                        <Box sx={{
                                            display: "flex", flexDirection: `${formik?.values?.tripType === "multicity" ? "row" : "column"}`,
                                            height: formik?.values?.tripType === "multicity"
                                                ? "60px"
                                                : "auto",
                                            gap: formik?.values?.tripType != "multicity" ? "0.5rem" : ""
                                        }}>
                                            <HomeCustomAutoComplete
                                                key={`from-${index}`}
                                                tripType={formik?.values?.tripType}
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
                                                    )?.find(
                                                        (item: { value: string }) => item?.value === segment?.from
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
                                                            ? segment?.originData?.length > 0
                                                                ? segment.originData
                                                                : formattedAirportOriginData
                                                            : segment?.destinationData?.length > 0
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
                                                    width: formik?.values?.tripType === "multicity"
                                                        ? (isMobile ? "100px" : "100px") : "100%",
                                                    padding: "1px",
                                                    paddingTop: formik?.values?.tripType === "multicity" ? "" : "5px",
                                                    marginRight: formik?.values?.tripType === "multicity" ? (isMobile ? "0.25rem" : "0.5rem") : "",
                                                    borderRadius: { xs: "15px", sm: "10px" },
                                                }}
                                            />
                                            {/* swapper for multicity */}
                                            {formik?.values?.tripType === "multicity" && (
                                                <Box className="-my-3 z-10 flex justify-center "
                                                    sx={{ marginRight: "-0.1rem", marginLeft: "-0.9rem", visibility: isFocused ? 'hidden' : 'visible' }}
                                                >
                                                    <IconButton
                                                        onClick={() => handleMultiCitySwap(index)}
                                                        aria-label="swap locations"
                                                        size="small"
                                                        sx={{
                                                            color: theme.palette.customColors?.blue[10],
                                                            backgroundColor: "transparent",
                                                            "&:hover": {
                                                                backgroundColor: theme.palette.customColors?.white[0],
                                                            },
                                                            padding: "0px"
                                                        }}
                                                    >
                                                        <Box
                                                            component="img"
                                                            src={SwapIcon}
                                                            sx={{
                                                                height: "30px",
                                                                width: "30px",
                                                                padding: "0.5rem",
                                                                objectFit: "contain", lineHeight: "18px",
                                                                border: `1px solid ${theme.palette.customColors?.brightGray[1]}`,
                                                                borderRadius: "50%",
                                                                backgroundColor: theme?.palette?.customColors?.white[0],
                                                                transform: "rotate(90deg)",
                                                            }}
                                                        /> </IconButton>  </Box>
                                            )}

                                            {/* swapper for one-way round-trip */}
                                            {formik?.values?.tripType != "multicity" && (
                                                <Box
                                                    className="flex justify-end  z-10 "
                                                    data-testid={`swap-${index}-locations`}
                                                    sx={{
                                                        marginY: !isMobile ? "-1.2rem" : "-1rem",
                                                        marginRight: "1rem",
                                                        visibility: isFocused ? 'hidden' : 'visible'
                                                    }}>
                                                    <IconButton
                                                        onClick={() => handleMultiCitySwap(index)}
                                                        aria-label="swap locations"
                                                        size="small"
                                                        sx={{
                                                            color: theme.palette.customColors?.blue[10],
                                                            backgroundColor: theme.palette.customColors?.white[0],
                                                            "&:hover": {
                                                                backgroundColor: theme.palette.customColors?.white[0],
                                                            },
                                                            padding: "0px"
                                                        }}
                                                    >
                                                        <Box
                                                            component="img"
                                                            src={SwapIcon}
                                                            sx={{
                                                                height: isMobile ? "20px" : "30px",
                                                                width: isMobile ? "20px" : "30px",
                                                                objectFit: "contain", lineHeight: "18px",
                                                                padding: isMobile ? "0.1rem" : "0.3rem",
                                                                border: `1px solid ${theme.palette.customColors?.brightGray[1]}`,
                                                                borderRadius: "50%",
                                                                backgroundColor: theme?.palette?.customColors?.white[0],
                                                                clipPath: "polygon(5% 0, 1.5% 100%, 100% 100%, 97% 0)"



                                                            }}
                                                        /> </IconButton> </Box>)}
                                            <HomeCustomAutoComplete
                                                key={`to-${index}`}
                                                tripType={formik?.values?.tripType}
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
                                                onFocusChange={setIsFocused}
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
                                                            ? segment?.destinationData?.length > 0
                                                                ? segment.destinationData
                                                                : formattedAirportDestinationData
                                                            : segment?.originData?.length > 0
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
                                                    paddingLeft: "5px",
                                                    padding: "1px",
                                                    paddingTop: formik?.values?.tripType === "multicity" ? "" : "5px",
                                                    borderRadius: { xs: "15px", sm: "10px" },
                                                    width: formik?.values?.tripType === "multicity"
                                                        ? (isMobile ? "100px" : "100px") : "100%",
                                                    marginRight: formik?.values?.tripType === "multicity" ? (isMobile ? "0.25rem" : "0.5rem") : "",
                                                }}
                                            />
                                            {/* web view calendar */}
                                            <Box className="flex flex-row">
                                                {/* web view for departure date */}
                                                <HomeDepartureDateCalendar selectedIndex={selectedIndex} formik={formik} index={index} toggleCalendarVisibility={toggleCalendarVisibility} isMobile={isMobile} calendarVisibility={calendarVisibility} calendarRef={calendarRef} handlePrevMonth={handlePrevMonth} formatWeekdayName={formatWeekdayName} handleNextMonth={handleNextMonth} currentMonth={currentMonth} setCurrentMonth={setCurrentMonth} isRoundtripRangeSet={isRoundtripRangeSet} segment={segment} setCalendarVisibility={setCalendarVisibility} doneSelectDate={doneSelectDate} removeSegment={removeSegment} handleDateChange={handleDateChange} />



                                                {/* web view for return date */}

                                                {(formik?.values?.tripType === "roundtrip" ||
                                                    formik?.values?.tripType === "oneway") && (
                                                        <HomeArrivalDateCalendar formik={formik} index={index} toggleCalendarVisibility={toggleCalendarVisibility} isMobile={isMobile} />
                                                    )}

                                            </Box>                                    </Box>

                                        {/* cabin , traveller */}
                                        <Box
                                            className="container"
                                            sx={{
                                                display: "flex",

                                                width: { xs: "100%", sm: "100%" },
                                            }}
                                        >
                                            {index === formik?.values?.multiCitySegments?.length - 1 ? (<>



                                                <Box sx={{ width: formik?.values?.tripType === "multicity" ? '97%' : "100%", }}>
                                                    {formik?.values?.multiCitySegments?.length < 6 &&
                                                        formik?.values?.tripType === "multicity" &&
                                                        (
                                                            <Button
                                                                startIcon={<AddIcon />}
                                                                onClick={addSegment}
                                                                sx={{
                                                                    width: isMobile ? "70%" : "100%",
                                                                    marginX: isMobile ? "auto" : "",
                                                                    flex: "0 0 auto",
                                                                    backgroundColor: theme?.palette?.customColors?.white[0],
                                                                    color: theme.palette.customColors?.blue[10],
                                                                    textAlign: "center",
                                                                    border: `0.5px solid ${theme.palette.customColors?.blue[10]}`,
                                                                    "&:hover": {
                                                                        backgroundColor: theme?.palette?.customColors?.white[0],
                                                                    },
                                                                    textTransform: "none",
                                                                    fontSize: "12px",
                                                                    fontWeight: "500",
                                                                    marginBottom: "1rem",
                                                                    justifyContent: 'center',
                                                                    display: "flex",
                                                                    alignItems: "center",
                                                                }}
                                                            >
                                                                {t("add_city")}
                                                            </Button>
                                                        )}
                                                    {/* Autocomplete */}
                                                    <Autocomplete
                                                        open={open}
                                                        onOpen={() => setOpen(true)}
                                                        onClose={(event, reason) => {
                                                            if (!isInspectStatus || reason === 'selectOption' || isMobile) {
                                                                setOpen(false);
                                                            }
                                                        }}
                                                        key={`autocomplete-${index}`}
                                                        sx={{
                                                            display: "flex",
                                                            alignItems: "center",
                                                            float: "right",
                                                            width: "100%",
                                                            height: { lg: "35", md: "60px" },
                                                            borderRadius: "6px",
                                                            marginTop: "-0.5rem",
                                                            "& .MuiOutlinedInput-root.MuiInputBase-sizeSmall .MuiAutocomplete-input": {
                                                                paddingTop: "1rem",
                                                                paddingBottom: "0px",
                                                                paddingLeft: "4px",

                                                            }
                                                        }}
                                                        isOptionEqualToValue={(option, value) => option?.label === value?.value}
                                                        options={formattedCabinClassData}
                                                        value={selectedClass}
                                                        onChange={(event, newValue: Setting) => {
                                                            setSelectedClass(newValue);
                                                            formik.setFieldValue("cabinClass", newValue?.value || "");
                                                        }}
                                                        getOptionLabel={(option) => option.label.replace(/([a-z])([A-Z])/g, '$1 $2')}
                                                        popupIcon={
                                                            <KeyboardArrowDown fontSize="small" sx={{ color: theme.palette.customColors?.blue[10] }} />
                                                        }
                                                        slotProps={{
                                                            paper: {
                                                                sx: {
                                                                    backgroundColor: theme.palette.customColors?.white[0],
                                                                    borderRadius: "8px",
                                                                    boxShadow: "0px 20px 10px rgba(0, 0, 0, 0.1)",
                                                                },
                                                            },
                                                        }}
                                                        renderInput={(params) => (
                                                            <TextField
                                                                {...params}
                                                                sx={{
                                                                    height: "100%",
                                                                    "& .MuiOutlinedInput-root": {
                                                                        backgroundColor: theme.palette.customColors?.white[0],
                                                                        borderRadius: "6px",
                                                                        border: `1px solid ${theme.palette.customColors?.brightGray[1]}`,
                                                                        fontSize: "12px",
                                                                        fontWeight: 600,
                                                                        lineHeight: "15px",
                                                                        paddingTop: "2rem",
                                                                        height: "100%",
                                                                        color: theme.palette.customColors?.black[1],
                                                                        "&::placeholder": {
                                                                            color: theme.palette.customColors?.brightGray[0],
                                                                            opacity: 1,
                                                                        },
                                                                        fontFamily: "Poppins",
                                                                        "& fieldset": {
                                                                            border: "none",
                                                                        },
                                                                    },

                                                                    "& .MuiOutlinedInput-input": {
                                                                        whiteSpace: "nowrap",
                                                                        overflow: "hidden",
                                                                        textOverflow: "ellipsis",
                                                                        width: "100%",

                                                                    },
                                                                    "& .MuiInputAdornment-root svg": {
                                                                        color: theme.palette.customColors?.black[1],
                                                                    },
                                                                }}
                                                                placeholder={t('add_class')}
                                                                size="small"
                                                                slotProps={{
                                                                    input: {
                                                                        ...params.InputProps,
                                                                        startAdornment:
                                                                            <InputAdornment position="start">
                                                                                <Box className="mb-[4px]">
                                                                                    <Typography fontSize="10px" fontWeight="400" sx={{ position: "absolute", top: "7px", left: "1rem", color: theme.palette.customColors?.black[1] }}>
                                                                                        {t('class')}
                                                                                    </Typography></Box>
                                                                            </InputAdornment>
                                                                    },
                                                                }}
                                                            />
                                                        )}
                                                    />

                                                    <Box width="100%" >
                                                        <hr
                                                            style={{
                                                                border: `1px solid ${theme.palette.customColors?.brightGray[1]}`,
                                                                margin: "60px 0 8px 0",
                                                                width: "100%",
                                                                marginLeft: "auto",
                                                                marginRight: "auto",
                                                                marginTop: formik?.values?.tripType == "multicity" ? "80px" : "60px"

                                                            }}
                                                        /></Box>
                                                    <div className="flex flex-row flex-wrap gap-1 mt-[0.7rem] w-full cursor-pointer ">
                                                        {users?.length > 0 && users.map((user: User, index) => {
                                                            return (
                                                                <Box
                                                                    className=" flex w-[48%] h-auto flex-row max-w-[200px]"
                                                                    sx={{
                                                                        backgroundColor: theme.palette.customColors?.white[0],
                                                                        border: `1px solid ${theme.palette.customColors?.brightGray[1]}`,
                                                                        borderRadius: "10px"
                                                                    }}
                                                                >
                                                                    <Typography fontSize="10px" fontWeight="500" fontFamily="Poppins" sx={{ backgroundColor: theme.palette.customColors?.lightBlue[2], borderRadius: "4px", margin: "0.5rem 0rem 0.5rem 0.5rem", padding: "0.5rem", width: "28px", height: "28px" }} >
                                                                        {getInitials(user.name)}
                                                                    </Typography>
                                                                    <Tooltip title={user.name}>
                                                                        <Box className="flex flex-row" style={{ borderRadius: "4px", margin: "0.3rem 0rem 0.5rem 0rem", padding: "0.5rem" }}>

                                                                            <Typography fontSize="12px" fontWeight="500" fontFamily="Poppins" sx={{
                                                                                whiteSpace: "nowrap",
                                                                                overflow: "hidden",
                                                                                textOverflow: "ellipsis",
                                                                                display: "block",
                                                                                width: "75px"
                                                                            }}>
                                                                                {user.name}</Typography>
                                                                            <ClearIcon className="justify-end" style={{ color: theme.palette.customColors?.lightGray[11], width: "17px", height: "18px", [isRTL ? "marginRight" : "marginLeft"]: "0.1rem" }} onClick={() => handleRemove(user, index)} />
                                                                        </Box></Tooltip>

                                                                </Box>
                                                            )
                                                        })}
                                                        <Autocomplete
                                                            open={openTraveller}
                                                            onOpen={() => setOpenTraveller(true)}
                                                            onClose={(event, reason) => {
                                                                if (!isInspectStatus || reason === 'selectOption' || isMobile) {
                                                                    setOpenTraveller(false);
                                                                }
                                                            }}
                                                            key={`autocomplete-${index}`}
                                                            sx={{
                                                                cursor: "pointer",
                                                                display: "flex",
                                                                alignItems: "center",
                                                                float: "right",
                                                                width: "100%",
                                                                height: { lg: "35", md: "20px" },
                                                                borderRadius: "6px",
                                                                marginTop: formik?.values?.tripType === "multicity"
                                                                    ? (!isMobile ? "1rem" : "0.5rem")
                                                                    : "0.5rem"
                                                            }}
                                                            isOptionEqualToValue={(option, value) =>
                                                                option?.email === value?.email && option?.name === value?.name
                                                            }
                                                            options={allUsers}
                                                            value={null}
                                                            inputValue={""}
                                                            onChange={(event, newValue) => {
                                                                handleTraveler(newValue)

                                                            }}
                                                            getOptionLabel={(option) => `${option.name} (${option.email})`}
                                                            popupIcon={
                                                                false
                                                            }
                                                            slotProps={{
                                                                paper: {
                                                                    sx: {
                                                                        backgroundColor: theme.palette.customColors?.white[0],
                                                                        borderRadius: "8px",
                                                                        boxShadow: "0px 20px 10px rgba(0, 0, 0, 0.1)",
                                                                    },
                                                                },
                                                            }}

                                                            renderInput={(params) => (
                                                                <TextField
                                                                    {...params}
                                                                    sx={{
                                                                        "& .MuiOutlinedInput-root": {
                                                                            backgroundColor: theme.palette.customColors?.white[0],
                                                                            borderRadius: "6px",
                                                                            border: `1px solid ${theme.palette.customColors?.brightGray[1]}`,
                                                                            fontSize: "12px",
                                                                            fontWeight: 400,
                                                                            lineHeight: "15px",
                                                                            paddingTop: "2rem",
                                                                            height: "100%",
                                                                            color: theme.palette.customColors?.black[1],
                                                                            fontFamily: "Poppins",
                                                                            "& fieldset": {
                                                                                border: "none",
                                                                            },
                                                                        },

                                                                        "& .MuiOutlinedInput-input": {
                                                                            whiteSpace: "nowrap",
                                                                            overflow: "hidden",
                                                                            textOverflow: "ellipsis",
                                                                            width: "100%",
                                                                            paddingLeft: '8px',
                                                                            "&::placeholder": {
                                                                                color: theme.palette.customColors?.black[1],
                                                                                opacity: 1,
                                                                            },
                                                                        },
                                                                        "& .MuiInputAdornment-root svg": {
                                                                            color: theme.palette.customColors?.black[1],
                                                                        },
                                                                    }}
                                                                    placeholder={users?.length > 0 ? t('add_more_traveler') : t('add_first_traveler')}
                                                                    size="small"
                                                                    slotProps={{
                                                                        input: {
                                                                            ...params.InputProps,
                                                                            startAdornment:
                                                                                <InputAdornment position="start">
                                                                                    <Box sx={{ backgroundColor: theme.palette.customColors?.brightGray[2], borderRadius: "4px", margin: "0.25rem 0rem 0.25rem 0.25rem", padding: "0.25rem 0rem 0rem 0.25rem", width: "28px", height: "28px", display: "flex" }} >
                                                                                        <PersonAddAltIcon sx={{ cursor: "pointer" }} />
                                                                                    </Box>
                                                                                </InputAdornment>
                                                                        },
                                                                    }}
                                                                />
                                                            )}
                                                            renderOption={(props, option) => (
                                                                <Box
                                                                    component="li"
                                                                    {...props}
                                                                    sx={{
                                                                        backgroundColor: theme.palette.customColors?.white[0],

                                                                        "&:hover": {
                                                                            backgroundColor: theme.palette.customColors?.lightGray[10],
                                                                            cursor: "pointer"
                                                                        },
                                                                    }}
                                                                    className="flex flex-row "
                                                                >
                                                                    <Typography fontSize="10px" fontWeight="500" fontFamily="Poppins" sx={{ backgroundColor: theme.palette.customColors?.lightBlue[2], borderRadius: "4px", margin: "0.5rem 0rem 0.5rem 0.5rem", padding: "0.5rem", width: "28px", height: "28px" }} >
                                                                        {getInitials(option.name)}
                                                                    </Typography>

                                                                    <Typography fontSize="12px" fontWeight="500" fontFamily="Poppins" sx={{ marginLeft: "0.5rem", marginTop: "0.7rem" }}>
                                                                        {option.name} <span style={{ fontWeight: "400", fontSize: "10px", color: theme.palette.customColors?.lightGray[13] }}>{option.email}</span></Typography>
                                                                </Box>
                                                            )}
                                                        />


                                                    </div>


                                                </Box>


                                            </>

                                            ) : (
                                                <>

                                                </>
                                            )}
                                        </Box>
                                        {index === formik?.values?.multiCitySegments?.length - 1 && (<>
                                            {/* more options11, airline */}
                                            <Box sx={{
                                                display: isOpen ? "block" : "none",
                                                transition: "opacity 0.3s ease-in-out",
                                                opacity: isOpen ? 1 : 0,
                                                pointerEvents: isOpen ? "auto" : "none",
                                            }}>
                                                <Box className="container mt-[1rem] flex flex-col"
                                                    sx={{
                                                        width: { xs: "100%", sm: "100%" },
                                                    }}>
                                                    <Autocomplete
                                                        open={openAirline}
                                                        onOpen={() => setOpenAirline(true)}
                                                        onClose={(event, reason) => {
                                                            if (!isInspectStatus || reason === 'selectOption' || isMobile) {
                                                                setOpenAirline(false);
                                                            }
                                                        }}
                                                        options={formattedAirlineData || []}
                                                        value={
                                                            formattedAirlineData.find((option) => option.value === formik?.values?.airlines) || null
                                                        }
                                                        onChangeCapture={(e: React.ChangeEvent<HTMLInputElement>) => {
                                                            handleChangeAirline(e.target.value);
                                                        }}
                                                        onChange={(_, newValue) => {
                                                            if (newValue?.value) {
                                                                const selectedOption = formattedAirlineData.find((option) => option.value === newValue.value);
                                                                if (selectedOption) {
                                                                    formik.setFieldValue('airlines', selectedOption.value);
                                                                }

                                                            }
                                                            else {
                                                                formik.setFieldValue('airlines', '');
                                                            }

                                                        }}
                                                        popupIcon={
                                                            <KeyboardArrowDown fontSize="small" sx={{ color: theme.palette.customColors?.blue[10] }} />
                                                        }
                                                        onBlur={formik.handleBlur}
                                                        clearOnBlur
                                                        renderInput={(params) => (

                                                            <TextField
                                                                {...params}
                                                                variant="outlined"
                                                                placeholder={t('enter_airline')}
                                                                onInput={(e) => {
                                                                    const input = e.target as HTMLInputElement;
                                                                    input.value = input.value;
                                                                }}
                                                                error={formik.touched.airlines && Boolean(formik.errors.airlines)}
                                                                helperText={formik.touched.airlines && formik.errors.airlines}
                                                                sx={{

                                                                    width: formik?.values?.tripType === "multicity" ? "97%" : "100%",
                                                                    height: "100%",
                                                                    "& .MuiOutlinedInput-root": {
                                                                        backgroundColor: theme.palette.customColors?.white[0],
                                                                        borderRadius: "6px",
                                                                        border: `1px solid ${theme.palette.customColors?.brightGray[1]}`,
                                                                        fontSize: "12px",
                                                                        fontWeight: 600,
                                                                        lineHeight: "15px",
                                                                        color: theme.palette.customColors?.black[1],
                                                                        height: "100%",
                                                                        fontFamily: "Poppins",
                                                                        "& fieldset": {
                                                                            border: "none",
                                                                        },
                                                                    },
                                                                    "& .MuiOutlinedInput-input": {
                                                                        whiteSpace: "nowrap",
                                                                        overflow: "hidden",
                                                                        textOverflow: "ellipsis",
                                                                        width: "100%",

                                                                    },
                                                                    "& .MuiInputAdornment-root svg": {
                                                                        color: theme.palette.customColors?.black[1],
                                                                    },
                                                                }}
                                                                slotProps={{
                                                                    input: {
                                                                        ...params.InputProps,
                                                                        startAdornment:
                                                                            <InputAdornment position="start">
                                                                                <Box className="mb-[4px]">
                                                                                    <Typography fontSize="10px" fontWeight="400" sx={{ position: "absolute", top: "2px", left: "1rem" }}>
                                                                                        {t('airline')}
                                                                                    </Typography></Box>
                                                                            </InputAdornment>
                                                                    },
                                                                }}

                                                            />
                                                        )}
                                                        sx={{
                                                            display: "flex",
                                                            alignItems: "center",
                                                            float: "right",
                                                            width: "100%",
                                                            height: { lg: "35", md: "60px" },
                                                            borderRadius: "6px",
                                                            "& .MuiOutlinedInput-root": {
                                                                paddingTop: "0.5rem",
                                                                paddingBottom: "0px",
                                                                paddingLeft: "4px"
                                                            },
                                                            "& .MuiOutlinedInput-root.MuiAutocomplete-input": {
                                                                paddingTop: "1rem",
                                                                paddingBottom: "0px",
                                                                paddingLeft: "4px",
                                                            }
                                                        }}
                                                    />
                                                    <FormControl component="fieldset" sx={{ m: "0.5rem" }}>
                                                        <FormControlLabel
                                                            control={
                                                                <Checkbox
                                                                    checked={nonStop}
                                                                    onChange={handleNonStopChange}
                                                                    sx={{
                                                                        color: theme?.palette?.customColors?.blue[10],
                                                                        '&.Mui-checked': {
                                                                            color: theme?.palette?.customColors?.blue[10],
                                                                        },
                                                                        '& .MuiSvgIcon-root': {
                                                                            fontSize: 17,
                                                                        },
                                                                        '&.MuiCheckbox-root': {
                                                                            padding: "0.5rem",
                                                                        }
                                                                    }}
                                                                />

                                                            }
                                                            label={
                                                                <Typography
                                                                    variant="body1" fontWeight="400" fontSize="12px" color={theme.palette.customColors?.black[1]}                                                                >
                                                                    {t('direct_flights')}
                                                                </Typography>
                                                            }
                                                        />
                                                    </FormControl>
                                                </Box>
                                            </Box>

                                            <Box
                                                sx={{
                                                    display: 'flex',
                                                    flexDirection: 'row', alignItems: 'center',
                                                    cursor: 'pointer',
                                                    width: 'fit-content',
                                                    marginTop: isOpen ? "0px" : "10px",
                                                    marginBottom: "10px"
                                                }}
                                                onClick={handleToggle}
                                            >
                                                <Typography fontSize="12px" fontWeight="500" sx={{ color: theme.palette.customColors?.blue[10], textDecoration: "underline" }}>
                                                    {t(isOpen ? 'less_options' : 'more_options')}
                                                </Typography>
                                            </Box>
                                        </>)}
                                    </Box>


                                </Box>


                            )
                        }

                        )}
                        {/* search flight */}
                        <Box
                            display="flex"
                            width="100%"
                            justifyContent="center"
                        >
                            <Button
                                type="submit"
                                size="large"
                                variant="contained"
                                sx={{
                                    color: "white", width: "100%",
                                    marginBottom: '10px',
                                    borderRadius: "10px",
                                    textTransform: "none", marginTop: "8px",
                                    backgroundColor: theme.palette.customColors?.blue[10],
                                }}
                            >
                                {t("search_flight")}
                            </Button>
                        </Box>

                    </Box>

                </form>
            </Box>
            {/* calendar visible mobile view for departure */}
            {isMobile &&
                calendarVisibility?.type === "departure" &&
                calendarVisibility.index === selectedIndex && (
                    <MobileDepartureCalendar selectedIndex={selectedIndex} formik={formik} toggleCalendarVisibility={toggleCalendarVisibility} isMobile={isMobile} formatWeekdayName={formatWeekdayName} isRoundtripRangeSet={isRoundtripRangeSet} setCalendarVisibility={setCalendarVisibility} doneSelectDate={doneSelectDate} />
                )}
            {/* calendar visible mobile view for return */}
            {isMobile &&
                calendarVisibility?.type === "return" &&
                calendarVisibility.index === selectedIndex && (
                    <MobileArrivalCalendar selectedIndex={selectedIndex} formik={formik} toggleCalendarVisibility={toggleCalendarVisibility} isMobile={isMobile} formatWeekdayName={formatWeekdayName} isRoundtripRangeSet={isRoundtripRangeSet} setCalendarVisibility={setCalendarVisibility} doneSelectDate={doneSelectDate} handleDateChange={handleDateChange} />
                )}

        </>
    );
};

export default HomeFlightSearch;
