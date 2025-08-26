import React, { useState } from "react";
import {
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Button,
    Box,
    ToggleButton,
    ToggleButtonGroup,
    Divider,
    useTheme,
    IconButton,
} from "@mui/material";
import CloseIcon from '@mui/icons-material/Close';

interface CabinClassProps {
    open: boolean;
    onClose: () => void;
    formik: any; // Replace `any` with your specific Formik type if available
    formattedCabinClassData: { value: string; label: string }[];
    t: (key: string) => string;
}

const CabinClassModal: React.FC<CabinClassProps> = ({ open, onClose, formik, formattedCabinClassData, t }) => {
    const theme = useTheme();
    const [cabinClass, setCabinClass] = useState(formik.values.cabinClass);
    const submitHandler = () => {
        formik.setFieldValue("cabinClass", cabinClass);
        onClose();
    }
    const closeHandler = () => {

      setCabinClass(formik.values.cabinClass);
        onClose();
    }
    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                {t("cabin_class")}
                <IconButton
                    aria-label="close"
                    onClick={closeHandler}
                    sx={{ position: "absolute", right: 8, top: 8 }}
                >
                    <CloseIcon />
                </IconButton>
            </DialogTitle>
            <Divider />
            <DialogContent>
                <Box sx={{  width: "100%" }}>
                    <ToggleButtonGroup
                        value={cabinClass || formattedCabinClassData?.[0]?.value || ""}
                        exclusive
                        onChange={(event, newValue) => {
                            if (newValue !== null) {
                                setCabinClass(newValue);
                            }
                        }}
                        aria-label="Cabin Class"
                        sx={{
                            display: "flex",
                            justifyContent: "flex-start",
                            flexWrap: "wrap",
                            marginTop: "8px",
                            gap: "8px",
                            "& .MuiToggleButton-root": {
                                border: "1px solid #ccc",
                                borderRadius: "8px",
                                textTransform: "none",
                                padding: "8px 8px",
                                minWidth: "100px",
                                "&.Mui-selected": {
                                    backgroundColor: "#DCEDFF",
                                    color: "#0087FA",
                                    border: "1px solid #0087FA",
                                },
                            },
                        }}
                    >
                        {formattedCabinClassData?.map((cabinClass) => (
                            <ToggleButton value={String(cabinClass.value)} key={cabinClass.value}>
                                {cabinClass.label.replace(/([A-Z])/g, ' $1').trim()}
                            </ToggleButton>
                        ))}
                    </ToggleButtonGroup>
                </Box>
                <Divider />

            </DialogContent>
            <DialogActions>
                <Button onClick={closeHandler} sx={{ textTransform: 'none', color: theme.palette.customColors?.blue[10] }}>{t("cancel")}</Button>
                <Button
                    onClick={() => {
                        submitHandler();
                    }}
                    variant="contained"
                    color="primary"
                    sx={{ textTransform: 'none', backgroundColor: theme.palette.customColors?.blue[10] }}
                >
                    {t("done")}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default CabinClassModal;
