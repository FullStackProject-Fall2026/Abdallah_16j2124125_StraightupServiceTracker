import * as yup from 'yup';

const endOfToday=()=>{const d=new Date(); d.setHours(23,59,59,999); return d;};
// Empty inputs give "", treat that as "not filled in"
const emptyToNull=(value,original)=>original===""?null:value;

export const ServiceValidation=yup.object().shape({
    vehicleId: yup.string().required("Choose a vehicle.."),
    serviceType: yup.string().required("Choose a service type.."),
    otherType: yup.string().when("serviceType",{
        is:"Other",
        then:(s)=>s.trim().required("Enter the service name.."),
    }),
    date: yup.date().transform(emptyToNull).typeError("Service date is required..").required("Service date is required..")
        .max(endOfToday(), "Service date can't be in the future.."),
    mileage: yup.number().transform(emptyToNull).nullable().typeError("Mileage must be a number..").required("Mileage is required..").min(0, "Mileage can't be negative.."),
    cost: yup.number().transform(emptyToNull).typeError("Cost must be a number..").min(0, "Cost can't be negative..").nullable(),
    doneAt: yup.string().oneOf(["Workshop","Dealer","Self"]).required(),
    remind: yup.boolean(),
    nextDate: yup.date().transform(emptyToNull).nullable().when("remind",{
        is:true,
        then:(s)=>s.typeError("Choose the next service date..").required("Choose the next service date..")
            .min(yup.ref("date"), "Next service must be after the service date.."),
    }),
    notes: yup.string().max(500, "Notes must be under 500 characters..")
});
