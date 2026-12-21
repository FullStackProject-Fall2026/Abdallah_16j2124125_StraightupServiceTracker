import * as yup from 'yup';

export const PaymentValidation = yup.object().shape({
    cardName: yup.string()
        .trim()
        .required("Cardholder name is required.."),

    cardNumber: yup.string()
        .required("Card number is required..")
        .matches(/^[0-9]{16}$/, "Card number must be 16 digits.."),

    expiryDate: yup.string()
        .required("Expiry date is required..")
        .matches(/^(0[1-9]|1[0-2])\/[0-9]{2}$/, "Use MM/YY format..")
        .test("not-expired", "Card has expired..", (value) => {
            if (!value || !/^(0[1-9]|1[0-2])\/[0-9]{2}$/.test(value)) {
                return false;
            }

            const [month, year] = value.split('/').map(Number);
            const now = new Date();

            const expiry = new Date(2000 + year, month, 0);
            expiry.setHours(23, 59, 59, 999);

            return expiry >= now;
        }),

    cvv: yup.string()
        .required("CVV is required..")
        .matches(/^[0-9]{3,4}$/, "CVV must be 3 or 4 digits.."),

    amount: yup.number()
        .transform((value, original) => original === "" ? null : value)
        .typeError("Amount must be a number..")
        .required("Amount is required..")
        .positive("Amount must be greater than zero..")
});