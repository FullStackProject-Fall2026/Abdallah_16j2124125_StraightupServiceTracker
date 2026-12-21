import * as yup from 'yup';

const thisYear=new Date().getFullYear();
const endOfToday=()=>{const d=new Date(); d.setHours(23,59,59,999); return d;};
// Empty inputs give "", treat that as "not filled in"
const emptyToNull=(value,original)=>original===""?null:value;

export const VehicleValidation=yup.object().shape({
    make: yup.string().trim().required("Make is required.."),
    model: yup.string().trim().required("Model is required.."),
    year: yup.number().required("Year is required..").min(1950).max(thisYear+1),
    plate: yup.string().trim().required("Plate number is required.."),
    mileage: yup.number().transform(emptyToNull).nullable().typeError("Mileage must be a number..").required("Mileage is required..").min(0, "Mileage can't be negative.."),
    purchaseDate: yup.date().transform(emptyToNull).nullable().max(endOfToday(), "Purchase date can't be in the future.."),
    fuelType: yup.string().oneOf(["Petrol","Diesel","Hybrid","Electric"]).required(),
    scheduleEnabled: yup.boolean(),
    photoUrl: yup.string().trim().url("Enter a valid link (https://...)..")
});
